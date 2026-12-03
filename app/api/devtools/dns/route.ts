import dns from 'node:dns/promises';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { isTrustedMutationRequest } from '@/lib/server-auth';
import { isBlockedIpAddress, validatePublicDomainName } from '@/lib/ssrf-guard';

const ALLOWED_TYPES = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME', 'SOA'] as const;
type AllowedRecordType = (typeof ALLOWED_TYPES)[number];

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('DNS_TIMEOUT')), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const clientId = getClientIdentifier(req);
  const rate = checkRateLimit(`dns:${clientId}`, 40, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `تجاوزت حد استعلامات DNS المؤقت. حاول بعد ${rate.retryAfterSeconds} ثانية.` },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  let body: { domain?: unknown; recordTypes?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة الطلب غير صالحة.' }, { status: 400 });
  }

  const domainInput = typeof body.domain === 'string' ? body.domain : '';
  const check = validatePublicDomainName(domainInput);
  if (!check.valid) {
    return NextResponse.json({ error: check.error || 'اسم النطاق غير صالح.' }, { status: 400 });
  }

  const requestedTypes = Array.isArray(body.recordTypes)
    ? body.recordTypes.filter(
        (t): t is AllowedRecordType =>
          typeof t === 'string' && (ALLOWED_TYPES as readonly string[]).includes(t)
      )
    : [...ALLOWED_TYPES];

  const typesToQuery: AllowedRecordType[] =
    requestedTypes.length > 0 ? requestedTypes : ['A', 'AAAA', 'MX', 'TXT', 'NS'];

  const startedAt = Date.now();
  const records: Record<string, unknown[]> = {};
  const errors: Record<string, string> = {};

  await Promise.all(
    typesToQuery.map(async (type) => {
      try {
        switch (type) {
          case 'A': {
            const ips = await withTimeout(dns.resolve4(check.domain), 5000);
            records.A = ips.map((ip) =>
              isBlockedIpAddress(ip) ? '[محجوب: عنوان شبكة داخلية]' : ip
            );
            break;
          }
          case 'AAAA': {
            const ips = await withTimeout(dns.resolve6(check.domain), 5000);
            records.AAAA = ips.map((ip) =>
              isBlockedIpAddress(ip) ? '[محجوب: عنوان شبكة داخلية]' : ip
            );
            break;
          }
          case 'MX': {
            const mx = await withTimeout(dns.resolveMx(check.domain), 5000);
            records.MX = mx.sort((a, b) => a.priority - b.priority);
            break;
          }
          case 'TXT': {
            const txt = await withTimeout(dns.resolveTxt(check.domain), 5000);
            records.TXT = txt.map((chunks) => chunks.join(''));
            break;
          }
          case 'NS': {
            records.NS = await withTimeout(dns.resolveNs(check.domain), 5000);
            break;
          }
          case 'CNAME': {
            records.CNAME = await withTimeout(dns.resolveCname(check.domain), 5000);
            break;
          }
          case 'SOA': {
            const soa = await withTimeout(dns.resolveSoa(check.domain), 5000);
            records.SOA = [soa];
            break;
          }
        }
      } catch (err) {
        const code = (err as NodeJS.ErrnoException)?.code || 'NOT_FOUND';
        if (code !== 'ENODATA' && code !== 'ENOTFOUND') {
          errors[type] = code === 'DNS_TIMEOUT' ? 'انتهت مهلة الاستعلام' : 'لا توجد سجلات متاحة';
        }
        records[type] = [];
      }
    })
  );

  return NextResponse.json({
    domain: check.domain,
    durationMs: Date.now() - startedAt,
    records,
    errors,
  });
}
