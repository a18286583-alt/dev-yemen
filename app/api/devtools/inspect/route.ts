import tls from 'node:tls';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { isTrustedMutationRequest } from '@/lib/server-auth';
import { validateSafePublicUrl } from '@/lib/ssrf-guard';

interface CertificateSummary {
  subjectCN: string;
  issuerO: string;
  validFrom: string;
  validTo: string;
  daysRemaining: number | null;
  protocol: string | null;
  authorized: boolean;
}

function inspectTlsCertificate(hostname: string, port: number): Promise<CertificateSummary | null> {
  return new Promise((resolve) => {
    const socket = tls.connect(
      {
        host: hostname,
        port,
        servername: hostname,
        rejectUnauthorized: false,
        timeout: 5000,
      },
      () => {
        try {
          const cert = socket.getPeerCertificate();
          const protocol = socket.getProtocol();
          const authorized = socket.authorized;
          socket.end();

          if (!cert || !cert.valid_to) {
            resolve(null);
            return;
          }

          const expiresMs = Date.parse(cert.valid_to);
          const daysRemaining = Number.isFinite(expiresMs)
            ? Math.ceil((expiresMs - Date.now()) / 86_400_000)
            : null;

          resolve({
            subjectCN: typeof cert.subject?.CN === 'string' ? cert.subject.CN : hostname,
            issuerO:
              typeof cert.issuer?.O === 'string'
                ? cert.issuer.O
                : typeof cert.issuer?.CN === 'string'
                  ? cert.issuer.CN
                  : 'غير محدد',
            validFrom: cert.valid_from || '',
            validTo: cert.valid_to || '',
            daysRemaining,
            protocol,
            authorized,
          });
        } catch {
          socket.destroy();
          resolve(null);
        }
      }
    );

    socket.on('timeout', () => {
      socket.destroy();
      resolve(null);
    });
    socket.on('error', () => {
      socket.destroy();
      resolve(null);
    });
  });
}

const SECURITY_HEADER_NAMES = [
  'strict-transport-security',
  'content-security-policy',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy',
  'cross-origin-resource-policy',
];

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const clientId = getClientIdentifier(req);
  const rate = checkRateLimit(`inspect:${clientId}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `تجاوزت حد الفحص المؤقت. حاول بعد ${rate.retryAfterSeconds} ثانية.` },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  let body: { url?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة الطلب غير صالحة.' }, { status: 400 });
  }

  const urlInput = typeof body.url === 'string' ? body.url : '';
  const check = await validateSafePublicUrl(urlInput);
  if (!check.ok || !check.url) {
    return NextResponse.json(
      { error: check.error || 'الرابط غير صالح أو محظور.' },
      { status: 400 }
    );
  }

  const target = check.url;
  const startedAt = Date.now();

  try {
    const port = target.port ? Number(target.port) : target.protocol === 'https:' ? 443 : 80;
    const [tlsInfo, headRes] = await Promise.all([
      target.protocol === 'https:' ? inspectTlsCertificate(target.hostname, port) : Promise.resolve(null),
      fetch(target.toString(), {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': 'TechAtlas-SecurityInspector/1.0',
          'Accept-Encoding': 'gzip, deflate, br',
        },
        signal: AbortSignal.timeout(8000),
      }),
    ]);

    const responseMs = Date.now() - startedAt;
    // Consume/cancel body safely without retaining payload
    await headRes.body?.cancel();

    const securityHeaders: Record<string, string | null> = {};
    for (const h of SECURITY_HEADER_NAMES) {
      securityHeaders[h] = headRes.headers.get(h);
    }

    const corsHeaders = {
      allowOrigin: headRes.headers.get('access-control-allow-origin'),
      allowMethods: headRes.headers.get('access-control-allow-methods'),
      allowHeaders: headRes.headers.get('access-control-allow-headers'),
    };

    const presentCount = Object.values(securityHeaders).filter(Boolean).length;

    return NextResponse.json({
      ok: true,
      url: target.toString(),
      status: headRes.status,
      statusText: headRes.statusText,
      responseMs,
      redirectLocation: headRes.headers.get('location'),
      contentEncoding: headRes.headers.get('content-encoding'),
      serverHeader: headRes.headers.get('server'),
      cacheControl: headRes.headers.get('cache-control'),
      tls: tlsInfo,
      securityHeaders,
      securityScore: {
        present: presentCount,
        total: SECURITY_HEADER_NAMES.length,
      },
      corsHeaders,
      disclaimer:
        'تنبيه مهني: فحص الترويسات والشهادة يقدم مؤشرات تقنية أولية من نقطة الاتصال فقط ولا يعد تدقيقاً أمنياً شاملاً أو ضماناً للخلو من الثغرات.',
    });
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    return NextResponse.json(
      {
        error: isTimeout
          ? 'انتهت مهلة الفحص (8 ثوانٍ) قبل استلام رد من الخادم.'
          : 'تعذر فحص الرابط الخارجي.',
      },
      { status: 502 }
    );
  }
}
