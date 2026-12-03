import dns from 'node:dns/promises';
import net from 'node:net';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
  'instance-data',
]);

const BLOCKED_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.lan',
  '.home',
  '.corp',
  '.arpa',
  '.localdomain',
];

export function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8 ("this" network)
  if (a === 10) return true; // 10.0.0.0/8 private
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24 IETF protocol
  if (a === 192 && b === 0 && parts[2] === 2) return true; // TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

export function isBlockedIpv6(ip: string): boolean {
  const normalized = ip.toLowerCase().split('%')[0];
  if (normalized === '::' || normalized === '::1') return true;
  if (normalized.startsWith('::ffff:')) {
    const mappedV4 = normalized.slice('::ffff:'.length);
    if (net.isIPv4(mappedV4)) {
      return isBlockedIpv4(mappedV4);
    }
    return true;
  }
  if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) {
    return true; // fe80::/10 link-local
  }
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) {
    return true; // fc00::/7 ULA unique local
  }
  if (normalized.startsWith('ff')) {
    return true; // ff00::/8 multicast
  }
  if (normalized.startsWith('2001:db8:')) {
    return true; // documentation range
  }
  return false;
}

export function isBlockedIpAddress(ip: string): boolean {
  const kind = net.isIP(ip);
  if (kind === 4) return isBlockedIpv4(ip);
  if (kind === 6) return isBlockedIpv6(ip);
  return true;
}

export function validatePublicDomainName(domainInput: string): {
  valid: boolean;
  domain: string;
  error?: string;
} {
  const domain = domainInput.trim().toLowerCase().replace(/\.+$/, '');
  if (!domain || domain.length > 253) {
    return { valid: false, domain: '', error: 'يرجى إدخال اسم نطاق صالح (Domain).' };
  }
  if (net.isIP(domain) !== 0) {
    return {
      valid: false,
      domain: '',
      error: 'أدخل اسم نطاق (مثل example.com) وليس عنوان IP مباشرة.',
    };
  }
  if (
    BLOCKED_HOSTNAMES.has(domain) ||
    BLOCKED_SUFFIXES.some((suffix) => domain === suffix.slice(1) || domain.endsWith(suffix))
  ) {
    return {
      valid: false,
      domain: '',
      error: 'لا يُسمح بفحص النطاقات الداخلية أو المحلية لأسباب أمنية.',
    };
  }
  // Standard FQDN label validation
  const labels = domain.split('.');
  if (
    labels.length < 2 ||
    labels.some(
      (label) =>
        label.length === 0 ||
        label.length > 63 ||
        !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)
    )
  ) {
    return { valid: false, domain: '', error: 'صيغة اسم النطاق غير صحيحة.' };
  }
  return { valid: true, domain };
}

export async function validateSafePublicUrl(urlInput: string): Promise<{
  ok: boolean;
  url?: URL;
  resolvedIps?: string[];
  error?: string;
}> {
  const raw = urlInput.trim();
  if (!raw || raw.length > 2048) {
    return { ok: false, error: 'يرجى إدخال رابط URL صالح.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return { ok: false, error: 'صيغة الرابط غير صالحة. تأكد من البدء بـ https:// أو http://.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'يُسمح فقط ببروتوكول https:// أو http://.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'لا يُسمح بتضمين بيانات اعتماد داخل الرابط.' };
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) {
    return { ok: false, error: 'الرابط لا يحتوي على اسم مضيف صالح.' };
  }

  if (
    BLOCKED_HOSTNAMES.has(host) ||
    BLOCKED_SUFFIXES.some((suffix) => host.endsWith(suffix))
  ) {
    return { ok: false, error: 'الوصول إلى العناوين المحلية أو الداخلية محظور.' };
  }

  if (net.isIP(host) !== 0) {
    if (isBlockedIpAddress(host)) {
      return { ok: false, error: 'عناوين IP الخاصة أو المحلية محظورة لأسباب أمنية.' };
    }
    return { ok: true, url: parsed, resolvedIps: [host] };
  }

  const domainCheck = validatePublicDomainName(host);
  if (!domainCheck.valid) {
    return { ok: false, error: domainCheck.error || 'اسم المضيف غير صالح.' };
  }

  try {
    const records = await dns.lookup(host, { all: true, verbatim: true });
    if (!records.length) {
      return { ok: false, error: 'تعذر حل اسم النطاق عبر DNS.' };
    }
    for (const rec of records) {
      if (isBlockedIpAddress(rec.address)) {
        return {
          ok: false,
          error: 'تم حظر الطلب لأن النطاق يشير إلى عنوان شبكة داخلية أو محجوزة.',
        };
      }
    }
    return {
      ok: true,
      url: parsed,
      resolvedIps: records.map((r) => r.address),
    };
  } catch {
    return { ok: false, error: 'فشل الاستعلام عن النطاق أو تعذر الوصول إليه.' };
  }
}
