// Pure client-safe TypeScript computation engines for ATLAS DEVELOPER HUB

export interface JsonDiffEntry {
  path: string;
  kind: 'added' | 'removed' | 'changed';
  left?: string;
  right?: string;
}

export function generateJsonSchemaFromSample(input: string): {
  ok: boolean;
  schema?: string;
  error?: string;
} {
  try {
    const parsed = JSON.parse(input);
    const infer = (val: unknown): Record<string, unknown> => {
      if (val === null) return { type: 'null' };
      if (Array.isArray(val)) {
        if (val.length === 0) return { type: 'array', items: {} };
        return { type: 'array', items: infer(val[0]) };
      }
      if (typeof val === 'object') {
        const obj = val as Record<string, unknown>;
        const properties: Record<string, unknown> = {};
        const required: string[] = [];
        for (const [k, v] of Object.entries(obj)) {
          properties[k] = infer(v);
          if (v !== null && v !== undefined) required.push(k);
        }
        return {
          type: 'object',
          properties,
          required,
          additionalProperties: true,
        };
      }
      if (typeof val === 'number') {
        return { type: Number.isInteger(val) ? 'integer' : 'number' };
      }
      if (typeof val === 'boolean') return { type: 'boolean' };
      if (typeof val === 'string') {
        if (/^\d{4}-\d{2}-\d{2}/.test(val)) return { type: 'string', format: 'date-time' };
        if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val)) return { type: 'string', format: 'email' };
        if (/^https?:\/\//i.test(val)) return { type: 'string', format: 'uri' };
        return { type: 'string' };
      }
      return {};
    };
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      ...infer(parsed),
    };
    return { ok: true, schema: JSON.stringify(schema, null, 2) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'صيغة JSON غير صالحة.',
    };
  }
}

export function validateJsonAgainstSchema(
  jsonText: string,
  schemaText: string
): { valid: boolean; errors: string[] } {
  let data: unknown;
  let schema: Record<string, unknown>;
  try {
    data = JSON.parse(jsonText);
  } catch (e) {
    return { valid: false, errors: [`خطأ في JSON: ${(e as Error).message}`] };
  }
  try {
    schema = JSON.parse(schemaText) as Record<string, unknown>;
  } catch (e) {
    return { valid: false, errors: [`خطأ في JSON Schema: ${(e as Error).message}`] };
  }

  const errors: string[] = [];
  const check = (val: unknown, node: Record<string, unknown>, path: string) => {
    if (!node || typeof node !== 'object') return;
    const expectedType = node.type;
    if (typeof expectedType === 'string') {
      const actualType =
        val === null
          ? 'null'
          : Array.isArray(val)
            ? 'array'
            : typeof val === 'number' && expectedType === 'integer'
              ? Number.isInteger(val)
                ? 'integer'
                : 'number'
              : typeof val;
      if (actualType !== expectedType) {
        errors.push(`${path}: متوقع نوع ${expectedType} ولكن القيمة من نوع ${actualType}`);
        return;
      }
    }
    if (expectedType === 'object' && val && typeof val === 'object' && !Array.isArray(val)) {
      const obj = val as Record<string, unknown>;
      if (Array.isArray(node.required)) {
        for (const reqKey of node.required) {
          if (typeof reqKey === 'string' && !(reqKey in obj)) {
            errors.push(`${path}.${reqKey}: حقل إلزامي مفقود`);
          }
        }
      }
      if (node.properties && typeof node.properties === 'object') {
        const props = node.properties as Record<string, Record<string, unknown>>;
        for (const [k, propSchema] of Object.entries(props)) {
          if (k in obj) check(obj[k], propSchema, `${path}.${k}`);
        }
      }
    }
    if (expectedType === 'array' && Array.isArray(val) && node.items && typeof node.items === 'object') {
      val.slice(0, 25).forEach((item, idx) => {
        check(item, node.items as Record<string, unknown>, `${path}[${idx}]`);
      });
    }
  };

  check(data, schema, '$');
  return { valid: errors.length === 0, errors };
}

export function computeJsonStructuralDiff(
  leftText: string,
  rightText: string
): { ok: boolean; entries: JsonDiffEntry[]; error?: string } {
  try {
    const left = JSON.parse(leftText);
    const right = JSON.parse(rightText);
    const entries: JsonDiffEntry[] = [];

    const walk = (a: unknown, b: unknown, path: string) => {
      if (Object.is(a, b)) return;
      if (
        typeof a === 'object' &&
        a !== null &&
        typeof b === 'object' &&
        b !== null &&
        Array.isArray(a) === Array.isArray(b)
      ) {
        if (Array.isArray(a) && Array.isArray(b)) {
          const maxLen = Math.max(a.length, b.length);
          for (let i = 0; i < maxLen; i += 1) {
            if (i >= a.length) {
              entries.push({ path: `${path}[${i}]`, kind: 'added', right: JSON.stringify(b[i]) });
            } else if (i >= b.length) {
              entries.push({ path: `${path}[${i}]`, kind: 'removed', left: JSON.stringify(a[i]) });
            } else {
              walk(a[i], b[i], `${path}[${i}]`);
            }
          }
        } else {
          const ao = a as Record<string, unknown>;
          const bo = b as Record<string, unknown>;
          const keys = new Set([...Object.keys(ao), ...Object.keys(bo)]);
          for (const k of keys) {
            const nextPath = `${path}.${k}`;
            if (!(k in ao)) {
              entries.push({ path: nextPath, kind: 'added', right: JSON.stringify(bo[k]) });
            } else if (!(k in bo)) {
              entries.push({ path: nextPath, kind: 'removed', left: JSON.stringify(ao[k]) });
            } else {
              walk(ao[k], bo[k], nextPath);
            }
          }
        }
        return;
      }
      entries.push({
        path,
        kind: 'changed',
        left: JSON.stringify(a),
        right: JSON.stringify(b),
      });
    };

    walk(left, right, '$');
    return { ok: true, entries };
  } catch (err) {
    return { ok: false, entries: [], error: (err as Error).message };
  }
}

export function generateFakeDataset(
  kind: 'users' | 'products' | 'orders' | 'events',
  count: number
): Array<Record<string, unknown>> {
  const safeCount = Math.min(Math.max(1, Math.floor(count)), 100);
  const firstNames = ['ثابت', 'سارة', 'عمر', 'ريم', 'خالد', 'ليلى', 'يوسف', 'مريم'];
  const lastNames = ['الشيباني', 'الحربي', 'المهند', 'العلي', 'القحطاني', 'السالم'];
  const cities = ['الرياض', 'جدة', 'القاهرة', 'عمان', 'دبي', 'مسقط'];
  const roles = ['Frontend Engineer', 'Backend Architect', 'Security Analyst', 'DevOps Lead'];

  return Array.from({ length: safeCount }, (_, i) => {
    const id = i + 1;
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 3) % lastNames.length];
    if (kind === 'users') {
      return {
        id,
        fullName: `${fn} ${ln}`,
        email: `dev${id}@example.org`,
        role: roles[i % roles.length],
        city: cities[i % cities.length],
        active: i % 5 !== 0,
      };
    }
    if (kind === 'products') {
      return {
        sku: `ATLAS-${1000 + id}`,
        title: `وحدة معالجة رقم ${id}`,
        priceSAR: Number((49.5 + (i % 9) * 25).toFixed(2)),
        inStock: (i * 7) % 45,
        category: i % 2 === 0 ? 'Hardware' : 'Software',
      };
    }
    if (kind === 'orders') {
      return {
        orderId: `ORD-2026-${100 + id}`,
        customer: `${fn} ${ln}`,
        totalSAR: Number((120 + i * 37.5).toFixed(2)),
        status: ['paid', 'pending', 'shipped'][i % 3],
        createdAt: new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10),
      };
    }
    return {
      eventId: `evt_${10000 + id}`,
      type: ['auth.login', 'api.request', 'build.success', 'cache.hit'][i % 4],
      latencyMs: 12 + ((i * 19) % 180),
      status: i % 10 === 0 ? 500 : 200,
    };
  });
}

export function convertNumberBases(
  input: string,
  fromBase: 2 | 8 | 10 | 16
): { ok: boolean; bin?: string; oct?: string; dec?: string; hex?: string; error?: string } {
  const clean = input.trim().replace(/^0x/i, '').replace(/^0b/i, '').replace(/^0o/i, '');
  if (!clean) return { ok: false, error: 'أدخل رقماً للتحويل.' };
  const validators: Record<number, RegExp> = {
    2: /^-?[01]+$/,
    8: /^-?[0-7]+$/,
    10: /^-?\d+$/,
    16: /^-?[0-9a-f]+$/i,
  };
  if (!validators[fromBase].test(clean)) {
    return { ok: false, error: `المدخل لا يطابق النظام العددي ${fromBase}.` };
  }
  const num = Number.parseInt(clean, fromBase);
  if (!Number.isSafeInteger(num)) {
    return { ok: false, error: 'الرقم أكبر من الحد الآمن لـ JavaScript (53-bit).' };
  }
  return {
    ok: true,
    bin: num.toString(2),
    oct: num.toString(8),
    dec: num.toString(10),
    hex: num.toString(16).toUpperCase(),
  };
}

export function textToSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function extractUrlsAndEmails(text: string): {
  urls: string[];
  emails: string[];
  ipv4s: string[];
} {
  const urls = Array.from(new Set(text.match(/https?:\/\/[^\s"'<>)]+/gi) || []));
  const emails = Array.from(
    new Set(text.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [])
  );
  const ipv4s = Array.from(new Set(text.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || []));
  return { urls, emails, ipv4s };
}

export function convertUnicodeEscapes(
  input: string,
  direction: 'escape' | 'unescape'
): string {
  if (direction === 'escape') {
    return Array.from(input)
      .map((ch) => {
        const code = ch.codePointAt(0) ?? 0;
        if (code >= 32 && code <= 126) return ch;
        if (code <= 0xffff) return `\\u${code.toString(16).padStart(4, '0')}`;
        return `\\u{${code.toString(16)}}`;
      })
      .join('');
  }
  return input
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, hex) =>
      String.fromCodePoint(Number.parseInt(hex, 16))
    )
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
      String.fromCharCode(Number.parseInt(hex, 16))
    );
}

export function analyzeCodeMetrics(code: string) {
  const lines = code.split(/\r?\n/);
  const nonEmptyLines = lines.filter((l) => l.trim().length > 0).length;
  const commentLines = lines.filter((l) => {
    const t = l.trim();
    return t.startsWith('//') || t.startsWith('/*') || t.startsWith('*') || t.startsWith('#');
  }).length;
  const branchMatches =
    code.match(/\b(if|else if|for|while|switch|case|catch)\b|\?\s*[^:]+\s*:/g) || [];
  const fnMatches =
    code.match(/\b(function\s+\w+|async\s+\w+\s*\(|=>\s*\{)/g) || [];
  const importMatches = code.match(/^\s*import\s+.+$/gm) || [];
  const todos = code.match(/\b(TODO|FIXME|HACK|NOTE)\b.*/gi) || [];

  const cyclomaticApprox = 1 + branchMatches.length;
  return {
    totalLines: lines.length,
    nonEmptyLines,
    commentLines,
    functionsCount: fnMatches.length,
    importsCount: importMatches.length,
    cyclomaticApprox,
    todos,
  };
}

export function organizeCodeImports(code: string): string {
  const lines = code.split(/\r?\n/);
  const imports: string[] = [];
  const rest: string[] = [];
  for (const line of lines) {
    if (/^\s*import\s+/.test(line)) {
      imports.push(line.trim());
    } else {
      rest.push(line);
    }
  }
  const uniqueSorted = Array.from(new Set(imports)).sort((a, b) => a.localeCompare(b));
  return [...uniqueSorted, ...(uniqueSorted.length ? [''] : []), ...rest].join('\n').trim();
}

export function convertJsToTsHeuristic(jsCode: string): string {
  return jsCode
    .replace(/function\s+(\w+)\s*\(([^)]*)\)/g, (_, name, params: string) => {
      const typed = params
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => (p.includes(':') ? p : `${p}: unknown`))
        .join(', ');
      return `function ${name}(${typed}): unknown`;
    })
    .replace(/\bconst\s+(\w+)\s*=\s*\(([^)]*)\)\s*=>/g, (_, name, params: string) => {
      const typed = params
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => (p.includes(':') ? p : `${p}: unknown`))
        .join(', ');
      return `const ${name} = (${typed}): unknown =>`;
    });
}

export function parseCurlCommand(curlCmd: string): {
  ok: boolean;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  jsFetch: string;
  pythonRequests: string;
  error?: string;
} {
  const cleaned = curlCmd.replace(/\\\r?\n/g, ' ').trim();
  if (!cleaned) {
    return {
      ok: false,
      method: 'GET',
      url: '',
      headers: {},
      body: '',
      jsFetch: '',
      pythonRequests: '',
      error: 'أدخل أمر cURL للتحليل.',
    };
  }

  const tokens = cleaned.match(/'[^']*'|"[^"]*"|\S+/g) || [];
  const stripQuotes = (s: string) =>
    (s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))
      ? s.slice(1, -1)
      : s;

  let method = 'GET';
  let url = '';
  const headers: Record<string, string> = {};
  let body = '';

  for (let i = 0; i < tokens.length; i += 1) {
    const t = stripQuotes(tokens[i]);
    if (t === 'curl') continue;
    if ((t === '-X' || t === '--request') && tokens[i + 1]) {
      method = stripQuotes(tokens[i + 1]).toUpperCase();
      i += 1;
    } else if ((t === '-H' || t === '--header') && tokens[i + 1]) {
      const rawH = stripQuotes(tokens[i + 1]);
      const colonIdx = rawH.indexOf(':');
      if (colonIdx > 0) {
        headers[rawH.slice(0, colonIdx).trim()] = rawH.slice(colonIdx + 1).trim();
      }
      i += 1;
    } else if ((t === '-d' || t === '--data' || t === '--data-raw') && tokens[i + 1]) {
      body = stripQuotes(tokens[i + 1]);
      if (method === 'GET') method = 'POST';
      i += 1;
    } else if (/^https?:\/\//i.test(t) && !url) {
      url = t;
    }
  }

  if (!url) {
    return {
      ok: false,
      method,
      url: '',
      headers,
      body,
      jsFetch: '',
      pythonRequests: '',
      error: 'لم يتم العثور على رابط HTTP/HTTPS داخل أمر cURL.',
    };
  }

  const jsFetch = `const res = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)},\n  headers: ${JSON.stringify(headers, null, 2)}${body ? `,\n  body: ${JSON.stringify(body)}` : ''}\n});\nconst data = await res.json();`;
  const pythonRequests = `import requests\n\nres = requests.request(\n    ${JSON.stringify(method)},\n    ${JSON.stringify(url)},\n    headers=${JSON.stringify(headers, null, 4)}${body ? `,\n    data=${JSON.stringify(body)}` : ''}\n)\nprint(res.status_code, res.text)`;

  return { ok: true, method, url, headers, body, jsFetch, pythonRequests };
}

export function validateOpenApiSpec(raw: string): {
  ok: boolean;
  title?: string;
  version?: string;
  endpoints: Array<{ path: string; method: string; summary: string }>;
  warnings: string[];
  error?: string;
} {
  try {
    const spec = JSON.parse(raw) as Record<string, unknown>;
    const warnings: string[] = [];
    if (!spec.openapi && !spec.swagger) {
      warnings.push('حقل openapi أو swagger مفقود.');
    }
    const info = (spec.info || {}) as Record<string, unknown>;
    if (!info.title) warnings.push('حقل info.title مفقود.');
    if (!info.version) warnings.push('حقل info.version مفقود.');

    const paths = (spec.paths || {}) as Record<string, Record<string, unknown>>;
    const endpoints: Array<{ path: string; method: string; summary: string }> = [];
    for (const [p, methods] of Object.entries(paths)) {
      if (!methods || typeof methods !== 'object') continue;
      for (const [m, op] of Object.entries(methods)) {
        if (!['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(m.toLowerCase())) {
          continue;
        }
        const opObj = (op || {}) as Record<string, unknown>;
        endpoints.push({
          path: p,
          method: m.toUpperCase(),
          summary: typeof opObj.summary === 'string' ? opObj.summary : 'بدون وصف',
        });
      }
    }
    if (endpoints.length === 0) warnings.push('لا توجد مسارات endpoints معرفة داخل paths.');

    return {
      ok: true,
      title: typeof info.title === 'string' ? info.title : 'غير محدد',
      version: typeof info.version === 'string' ? info.version : '-',
      endpoints,
      warnings,
    };
  } catch (err) {
    return { ok: false, endpoints: [], warnings: [], error: (err as Error).message };
  }
}

export function calculateIpv4Subnet(cidrInput: string): {
  ok: boolean;
  ip?: string;
  prefix?: number;
  mask?: string;
  network?: string;
  broadcast?: string;
  firstHost?: string;
  lastHost?: string;
  usableHosts?: number;
  ipClass?: string;
  isPrivate?: boolean;
  error?: string;
} {
  const match = cidrInput.trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!match) {
    return { ok: false, error: 'أدخل العنوان بصيغة CIDR مثل 192.168.1.10/24' };
  }
  const octets = match[1].split('.').map(Number);
  const prefix = Number(match[2]);
  if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) {
    return { ok: false, error: 'قيم الأرقام أو القناع خارج النطاق المسموح (0-32).' };
  }

  const ipInt =
    (((octets[0] << 24) >>> 0) +
      ((octets[1] << 16) >>> 0) +
      ((octets[2] << 8) >>> 0) +
      octets[3]) >>>
    0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const toIp = (n: number) =>
    [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

  const totalAddresses = Math.pow(2, 32 - prefix);
  const usableHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.max(0, totalAddresses - 2);
  const firstHost = prefix >= 31 ? toIp(netInt) : toIp((netInt + 1) >>> 0);
  const lastHost = prefix >= 31 ? toIp(bcastInt) : toIp((bcastInt - 1) >>> 0);
  const firstOctet = octets[0];
  const ipClass =
    firstOctet < 128 ? 'A' : firstOctet < 192 ? 'B' : firstOctet < 224 ? 'C' : 'D/E';
  const isPrivate =
    firstOctet === 10 ||
    (firstOctet === 172 && octets[1] >= 16 && octets[1] <= 31) ||
    (firstOctet === 192 && octets[1] === 168);

  return {
    ok: true,
    ip: match[1],
    prefix,
    mask: toIp(maskInt),
    network: toIp(netInt),
    broadcast: toIp(bcastInt),
    firstHost,
    lastHost,
    usableHosts,
    ipClass,
    isPrivate,
  };
}

export function parseUserAgent(ua: string) {
  const s = ua.trim();
  const browser =
    /Edg\/([\d.]+)/.exec(s)?.[0] ||
    /Chrome\/([\d.]+)/.exec(s)?.[0] ||
    /Firefox\/([\d.]+)/.exec(s)?.[0] ||
    (/Safari\/[\d.]+/.test(s) && !/Chrome/.test(s) ? 'Safari' : 'Unknown');
  const os = /Windows NT 10\.0/.test(s)
    ? 'Windows 10/11'
    : /Android ([\d.]+)/.exec(s)?.[0] ||
      /iPhone OS ([\d_]+)/.exec(s)?.[0] ||
      (/Mac OS X/.test(s) ? 'macOS' : /Linux/.test(s) ? 'Linux' : 'Unknown');
  const device = /Mobile|Android|iPhone/i.test(s) ? 'Mobile / هاتف' : 'Desktop / سطح مكتب';
  return { browser, os, device };
}

export interface SqlTable {
  name: string;
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
}

export function executeLocalSqlStatements(
  sqlText: string,
  initialTables: Record<string, SqlTable>
): {
  tables: Record<string, SqlTable>;
  results: Array<{ statement: string; columns: string[]; rows: Array<Record<string, unknown>>; info: string }>;
  error?: string;
} {
  const tables: Record<string, SqlTable> = JSON.parse(JSON.stringify(initialTables));
  const statements = sqlText
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  const results: Array<{
    statement: string;
    columns: string[];
    rows: Array<Record<string, unknown>>;
    info: string;
  }> = [];

  for (const stmt of statements) {
    const upper = stmt.toUpperCase();
    if (upper.startsWith('CREATE TABLE')) {
      const m = stmt.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][\w]*)\s*\(([^)]+)\)/i);
      if (!m) return { tables, results, error: `صيغة CREATE TABLE غير صالحة: ${stmt}` };
      const tbl = m[1].toLowerCase();
      const cols = m[2].split(',').map((c) => c.trim().split(/\s+/)[0]);
      tables[tbl] = { name: tbl, columns: cols, rows: [] };
      results.push({ statement: stmt, columns: cols, rows: [], info: `تم إنشاء الجدول ${tbl}` });
      continue;
    }

    if (upper.startsWith('INSERT INTO')) {
      const m = stmt.match(
        /INSERT\s+INTO\s+([a-zA-Z_][\w]*)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i
      );
      if (!m) return { tables, results, error: `صيغة INSERT غير صالحة: ${stmt}` };
      const tbl = m[1].toLowerCase();
      const target = tables[tbl];
      if (!target) return { tables, results, error: `الجدول ${tbl} غير موجود.` };
      const cols = m[2].split(',').map((c) => c.trim());
      const vals = m[3].split(',').map((v) => {
        const trimmed = v.trim();
        if (/^['"].*['"]$/.test(trimmed)) return trimmed.slice(1, -1);
        if (trimmed.toUpperCase() === 'NULL') return null;
        const num = Number(trimmed);
        return Number.isNaN(num) ? trimmed : num;
      });
      const row: Record<string, string | number | null> = {};
      cols.forEach((c, idx) => {
        row[c] = vals[idx] ?? null;
      });
      target.rows.push(row);
      results.push({ statement: stmt, columns: target.columns, rows: [row], info: `تم إدراج صف في ${tbl}` });
      continue;
    }

    if (upper.startsWith('SELECT')) {
      const m = stmt.match(
        /SELECT\s+(.+?)\s+FROM\s+([a-zA-Z_][\w]*)(?:\s+WHERE\s+([a-zA-Z_][\w]*)\s*(=|!=|>|<|>=|<=)\s*([^\s]+))?(?:\s+ORDER\s+BY\s+([a-zA-Z_][\w]*)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i
      );
      if (!m) {
        return {
          tables,
          results,
          error: `استعلام SELECT غير مدعوم في المحرك المحلي البسيط: ${stmt}`,
        };
      }
      const [, selectColsRaw, tblRaw, whereCol, whereOp, whereValRaw, orderCol, orderDir, limitRaw] = m;
      const tbl = tables[tblRaw.toLowerCase()];
      if (!tbl) return { tables, results, error: `الجدول ${tblRaw} غير موجود.` };

      let rows = [...tbl.rows];
      if (whereCol && whereOp && whereValRaw !== undefined) {
        const cleanVal = /^['"].*['"]$/.test(whereValRaw)
          ? whereValRaw.slice(1, -1)
          : Number.isNaN(Number(whereValRaw))
            ? whereValRaw
            : Number(whereValRaw);
        rows = rows.filter((r) => {
          const v = r[whereCol];
          if (whereOp === '=') return String(v) === String(cleanVal);
          if (whereOp === '!=') return String(v) !== String(cleanVal);
          if (whereOp === '>') return Number(v) > Number(cleanVal);
          if (whereOp === '<') return Number(v) < Number(cleanVal);
          if (whereOp === '>=') return Number(v) >= Number(cleanVal);
          if (whereOp === '<=') return Number(v) <= Number(cleanVal);
          return true;
        });
      }
      if (orderCol) {
        const desc = (orderDir || '').toUpperCase() === 'DESC';
        rows.sort((a, b) => {
          const av = a[orderCol] ?? '';
          const bv = b[orderCol] ?? '';
          return desc ? String(bv).localeCompare(String(av)) : String(av).localeCompare(String(bv));
        });
      }
      if (limitRaw) {
        rows = rows.slice(0, Number(limitRaw));
      }
      const cols =
        selectColsRaw.trim() === '*'
          ? tbl.columns
          : selectColsRaw.split(',').map((c) => c.trim());
      const projected = rows.map((r) => {
        const out: Record<string, unknown> = {};
        for (const c of cols) out[c] = r[c];
        return out;
      });
      results.push({
        statement: stmt,
        columns: cols,
        rows: projected,
        info: `${projected.length} صف`,
      });
      continue;
    }

    if (upper.startsWith('DELETE FROM')) {
      const m = stmt.match(/DELETE\s+FROM\s+([a-zA-Z_][\w]*)(?:\s+WHERE\s+([a-zA-Z_][\w]*)\s*=\s*([^\s]+))?/i);
      if (!m) return { tables, results, error: `صيغة DELETE غير صالحة: ${stmt}` };
      const tbl = tables[m[1].toLowerCase()];
      if (!tbl) return { tables, results, error: `الجدول ${m[1]} غير موجود.` };
      const before = tbl.rows.length;
      if (m[2] && m[3]) {
        const cleanVal = /^['"].*['"]$/.test(m[3]) ? m[3].slice(1, -1) : m[3];
        tbl.rows = tbl.rows.filter((r) => String(r[m[2]]) !== String(cleanVal));
      } else {
        tbl.rows = [];
      }
      results.push({
        statement: stmt,
        columns: [],
        rows: [],
        info: `تم حذف ${before - tbl.rows.length} صف`,
      });
      continue;
    }

    if (upper.startsWith('EXPLAIN')) {
      results.push({
        statement: stmt,
        columns: ['plan_step', 'detail'],
        rows: [
          { plan_step: 'Scan', detail: 'In-memory table scan over local browser dataset' },
          { plan_step: 'Note', detail: 'تقدير تنفيذي تعليمي مبسط للبيئة المحلية فقط' },
        ],
        info: 'خطة تنفيذ تقديرية',
      });
      continue;
    }

    return { tables, results, error: `الأمر غير مدعوم حالياً: ${stmt}` };
  }

  return { tables, results };
}

export function csvToSqlInserts(csv: string, tableName: string): string {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return '';
  const headers = lines[0].split(',').map((h) => h.trim().replace(/[^a-zA-Z0-9_]/g, '_') || 'col');
  const safeTable = tableName.trim().replace(/[^a-zA-Z0-9_]/g, '_') || 'items';
  const create = `CREATE TABLE ${safeTable} (${headers.map((h) => `${h} TEXT`).join(', ')});`;
  const inserts = lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => {
      const t = v.trim();
      if (/^-?\d+(\.\d+)?$/.test(t)) return t;
      return `'${t.replace(/'/g, "''")}'`;
    });
    return `INSERT INTO ${safeTable} (${headers.join(', ')}) VALUES (${vals.join(', ')});`;
  });
  return [create, ...inserts].join('\n');
}

export function calculateAndroidDensities(value: number, fromUnit: 'dp' | 'px' | 'sp', baseDensity: number) {
  const pxVal = fromUnit === 'px' ? value : value * (baseDensity / 160);
  const dpVal = fromUnit === 'px' ? value / (baseDensity / 160) : value;
  const buckets = [
    { name: 'mdpi (1x)', dpi: 160, mult: 1 },
    { name: 'hdpi (1.5x)', dpi: 240, mult: 1.5 },
    { name: 'xhdpi (2x)', dpi: 320, mult: 2 },
    { name: 'xxhdpi (3x)', dpi: 480, mult: 3 },
    { name: 'xxxhdpi (4x)', dpi: 640, mult: 4 },
  ];
  return {
    dp: Number(dpVal.toFixed(2)),
    pxAtBase: Number(pxVal.toFixed(2)),
    buckets: buckets.map((b) => ({
      ...b,
      px: Number((dpVal * b.mult).toFixed(1)),
    })),
  };
}

export function validateEnvContent(envText: string): Array<{
  line: number;
  key: string;
  issue: string;
  severity: 'warn' | 'error' | 'ok';
}> {
  const lines = envText.split(/\r?\n/);
  const seen = new Set<string>();
  const findings: Array<{ line: number; key: string; issue: string; severity: 'warn' | 'error' | 'ok' }> = [];

  lines.forEach((raw, idx) => {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eq = trimmed.indexOf('=');
    if (eq === -1) {
      findings.push({
        line: idx + 1,
        key: trimmed,
        issue: 'سطر غير صالح: ينقصه علامة (=).',
        severity: 'error',
      });
      return;
    }
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!/^[A-Z0-9_]+$/.test(key)) {
      findings.push({
        line: idx + 1,
        key,
        issue: 'يفضل كتابة أسماء المتغيرات بأحرف كبيرة وشرطة سفلية فقط.',
        severity: 'warn',
      });
    } else if (seen.has(key)) {
      findings.push({
        line: idx + 1,
        key,
        issue: 'متغير مكرر في الملف.',
        severity: 'error',
      });
    } else if (!val || val === '""' || val === "''") {
      findings.push({
        line: idx + 1,
        key,
        issue: 'قيمة المتغير فارغة.',
        severity: 'warn',
      });
    } else if (key.startsWith('NEXT_PUBLIC_') && /(SECRET|KEY|TOKEN|PASSWORD)/i.test(key)) {
      findings.push({
        line: idx + 1,
        key,
        issue: 'خطر أمني: لا تعرض مفاتيح أو أسراراً عبر NEXT_PUBLIC_ للمتصفح.',
        severity: 'error',
      });
    } else {
      findings.push({
        line: idx + 1,
        key,
        issue: 'صيغة سليمة.',
        severity: 'ok',
      });
    }
    seen.add(key);
  });

  return findings;
}

export function auditHtmlSemantics(html: string): Array<{ check: string; passed: boolean; detail: string }> {
  const hasH1 = /<h1[\s>]/i.test(html);
  const hasMain = /<main[\s>]/i.test(html);
  const hasLang = /<html[^>]+lang=/i.test(html);
  const hasTitle = /<title>[\s\S]+?<\/title>/i.test(html);
  const hasMetaDesc = /<meta[^>]+name=["']description["']/i.test(html);
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const imgsMissingAlt = imgs.filter((tag) => !/\balt\s*=\s*["'][^"']*["']/i.test(tag)).length;

  return [
    { check: 'وجود عنوان رئيسي <h1>', passed: hasH1, detail: hasH1 ? 'موجود' : 'أضف وسم <h1> واحد في الصفحة.' },
    { check: 'استخدام معلم <main>', passed: hasMain, detail: hasMain ? 'موجود' : 'استخدم <main> للمحتوى الرئيسي لتحسين Accessibility.' },
    { check: 'سمة اللغة lang في <html>', passed: hasLang, detail: hasLang ? 'موجود' : 'أضف lang="ar" أو lang="en" لوسم <html>.' },
    { check: 'وسم <title> للبحث', passed: hasTitle, detail: hasTitle ? 'موجود' : 'أضف عنوان <title> واضح.' },
    { check: 'وصف <meta name="description">', passed: hasMetaDesc, detail: hasMetaDesc ? 'موجود' : 'أضف وصف meta لتحسين SEO.' },
    {
      check: 'نص بديل alt لجميع الصور',
      passed: imgsMissingAlt === 0,
      detail: imgsMissingAlt === 0 ? `تم فحص ${imgs.length} صورة بنجاح` : `توجد ${imgsMissingAlt} صورة بدون سمة alt.`,
    },
  ];
}
