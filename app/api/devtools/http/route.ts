import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { isTrustedMutationRequest } from '@/lib/server-auth';
import { validateSafePublicUrl } from '@/lib/ssrf-guard';

const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD']);
const BLOCKED_REQUEST_HEADERS = new Set([
  'host',
  'connection',
  'content-length',
  'transfer-encoding',
  'cookie',
  'x-forwarded-for',
  'x-forwarded-host',
  'x-forwarded-proto',
  'x-real-ip',
  'cf-connecting-ip',
]);

const MAX_RESPONSE_BYTES = 512 * 1024; // 512 KB

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const clientId = getClientIdentifier(req);
  const rate = checkRateLimit(`http:${clientId}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `تجاوزت حد طلبات HTTP المؤقت. حاول بعد ${rate.retryAfterSeconds} ثانية.` },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  let payload: {
    url?: unknown;
    method?: unknown;
    headers?: unknown;
    body?: unknown;
  };

  try {
    payload = (await req.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات المرسلة غير صالحة.' }, { status: 400 });
  }

  const rawUrl = typeof payload.url === 'string' ? payload.url : '';
  const method =
    typeof payload.method === 'string' ? payload.method.trim().toUpperCase() : 'GET';

  if (!ALLOWED_METHODS.has(method)) {
    return NextResponse.json({ error: 'نوع الطلب HTTP غير مدعوم.' }, { status: 400 });
  }

  const urlCheck = await validateSafePublicUrl(rawUrl);
  if (!urlCheck.ok || !urlCheck.url) {
    return NextResponse.json(
      { error: urlCheck.error || 'الرابط غير مسموح به أو غير صالح.' },
      { status: 400 }
    );
  }

  const outboundHeaders = new Headers();
  outboundHeaders.set('User-Agent', 'TechAtlas-HttpTester/1.0');

  if (payload.headers && typeof payload.headers === 'object' && !Array.isArray(payload.headers)) {
    const entries = Object.entries(payload.headers as Record<string, unknown>).slice(0, 25);
    for (const [k, v] of entries) {
      const key = k.trim().toLowerCase();
      if (!key || BLOCKED_REQUEST_HEADERS.has(key)) continue;
      if (!/^[a-z0-9-]+$/i.test(key)) continue;
      if (typeof v === 'string' && v.length <= 2000 && !/[\r\n]/.test(v)) {
        outboundHeaders.set(k.trim(), v);
      }
    }
  }

  const bodyText =
    typeof payload.body === 'string' && method !== 'GET' && method !== 'HEAD'
      ? payload.body.slice(0, 256 * 1024)
      : undefined;

  const startedAt = Date.now();
  try {
    const upstream = await fetch(urlCheck.url.toString(), {
      method,
      headers: outboundHeaders,
      body: bodyText,
      redirect: 'manual', // Prevent SSRF via 30x redirects to internal targets
      signal: AbortSignal.timeout(8000),
    });

    const durationMs = Date.now() - startedAt;
    const responseHeaders: Record<string, string> = {};
    upstream.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'set-cookie') {
        responseHeaders[key] = value;
      }
    });

    let truncated = false;
    let bodyOutput = '';

    if (method !== 'HEAD' && upstream.body) {
      const reader = upstream.body.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          if (total + value.byteLength > MAX_RESPONSE_BYTES) {
            const allowedSlice = value.slice(0, MAX_RESPONSE_BYTES - total);
            if (allowedSlice.byteLength > 0) chunks.push(allowedSlice);
            total = MAX_RESPONSE_BYTES;
            truncated = true;
            await reader.cancel();
            break;
          }
          chunks.push(value);
          total += value.byteLength;
        }
      }

      const merged = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.byteLength;
      }
      bodyOutput = new TextDecoder('utf-8', { fatal: false }).decode(merged);
    }

    return NextResponse.json({
      ok: upstream.ok,
      status: upstream.status,
      statusText: upstream.statusText,
      durationMs,
      redirectedNotice:
        upstream.status >= 300 && upstream.status < 400
          ? 'تم إيقاف التوجيه التلقائي (Redirect) لمنع التحويل لعناوين داخلية؛ راجع ترويسة location.'
          : undefined,
      headers: responseHeaders,
      body: bodyOutput,
      truncated,
      bytes: bodyOutput.length,
    });
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    return NextResponse.json(
      {
        error: isTimeout
          ? 'انتهت مهلة الاتصال (8 ثوانٍ) قبل استلام رد من الخادم الهدف.'
          : 'تعذر إتمام الاتصال بالخادم الخارجي.',
      },
      { status: 502 }
    );
  }
}
