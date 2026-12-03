import { dump as dumpYaml } from 'js-yaml';

// 1. JSON Formatter / Validator
export function formatJson(
  input: string,
  mode: 'pretty' | 'minify' | 'sort'
): { ok: boolean; output: string; error?: string; stats?: { keys: number; depth: number; bytes: number } } {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'يرجى إدخال نص JSON أولاً.' };
  }
  try {
    const parsed = JSON.parse(input) as unknown;
    const sortDeep = (val: unknown): unknown => {
      if (Array.isArray(val)) return val.map(sortDeep);
      if (val && typeof val === 'object') {
        const sorted: Record<string, unknown> = {};
        Object.keys(val as Record<string, unknown>)
          .sort()
          .forEach((k) => {
            sorted[k] = sortDeep((val as Record<string, unknown>)[k]);
          });
        return sorted;
      }
      return val;
    };

    const target = mode === 'sort' ? sortDeep(parsed) : parsed;
    const output =
      mode === 'minify' ? JSON.stringify(target) : JSON.stringify(target, null, 2);

    let keys = 0;
    const measureDepth = (val: unknown): number => {
      if (Array.isArray(val)) {
        return val.length ? 1 + Math.max(...val.map(measureDepth)) : 1;
      }
      if (val && typeof val === 'object') {
        const obj = val as Record<string, unknown>;
        const k = Object.keys(obj);
        keys += k.length;
        return k.length ? 1 + Math.max(...k.map((key) => measureDepth(obj[key]))) : 1;
      }
      return 0;
    };

    const depth = measureDepth(target);
    return {
      ok: true,
      output,
      stats: { keys, depth, bytes: new TextEncoder().encode(output).length },
    };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'صيغة JSON غير صالحة.',
    };
  }
}

// 2. JSON to YAML / XML
function escapeXmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeXmlTag(tag: string): string {
  const cleaned = tag.replace(/[^a-zA-Z0-9_-]/g, '_');
  if (!cleaned || /^[0-9-]/.test(cleaned)) return `item_${cleaned}`;
  return cleaned;
}

function valueToXml(val: unknown, tagName: string, indent = 0): string {
  const pad = '  '.repeat(indent);
  const tag = sanitizeXmlTag(tagName);
  if (val === null || val === undefined) {
    return `${pad}<${tag} />`;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return `${pad}<${tag} />`;
    return val.map((item) => valueToXml(item, tag, indent)).join('\n');
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return `${pad}<${tag} />`;
    const children = entries.map(([k, v]) => valueToXml(v, k, indent + 1)).join('\n');
    return `${pad}<${tag}>\n${children}\n${pad}</${tag}>`;
  }
  return `${pad}<${tag}>${escapeXmlText(String(val))}</${tag}>`;
}

export function convertJsonToYamlOrXml(
  input: string,
  target: 'yaml' | 'xml',
  rootName = 'root'
): { ok: boolean; output: string; error?: string } {
  try {
    const parsed = JSON.parse(input) as unknown;
    if (target === 'yaml') {
      const output = dumpYaml(parsed, { indent: 2, lineWidth: -1, noRefs: true });
      return { ok: true, output };
    }
    const xmlBody = valueToXml(parsed, rootName || 'root', 0);
    return {
      ok: true,
      output: `<?xml version="1.0" encoding="UTF-8"?>\n${xmlBody}`,
    };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'تأكد من صحة كود JSON المدخل.',
    };
  }
}

// 3. JSON to TypeScript
function toPascalCase(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return 'RootObject';
  const joined = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
  return /^[0-9]/.test(joined) ? `Type${joined}` : joined;
}

export function convertJsonToTypeScript(
  input: string,
  rootName = 'RootPayload'
): { ok: boolean; output: string; error?: string } {
  try {
    const parsed = JSON.parse(input) as unknown;
    const interfaces = new Map<string, string>();
    const safeRoot = toPascalCase(rootName || 'RootPayload');

    const inferType = (val: unknown, suggestedName: string): string => {
      if (val === null) return 'null';
      if (typeof val === 'string') return 'string';
      if (typeof val === 'number') return 'number';
      if (typeof val === 'boolean') return 'boolean';
      if (Array.isArray(val)) {
        if (val.length === 0) return 'unknown[]';
        const elementTypes = Array.from(
          new Set(val.map((item) => inferType(item, `${suggestedName}Item`)))
        );
        const union = elementTypes.length === 1 ? elementTypes[0] : `(${elementTypes.join(' | ')})`;
        return `${union}[]`;
      }
      if (typeof val === 'object') {
        const ifaceName = toPascalCase(suggestedName);
        const entries = Object.entries(val as Record<string, unknown>);
        const lines = entries.map(([key, v]) => {
          const validId = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
          const childType = inferType(v, `${ifaceName}_${key}`);
          return `  ${validId}: ${childType};`;
        });
        interfaces.set(ifaceName, `export interface ${ifaceName} {\n${lines.join('\n')}\n}`);
        return ifaceName;
      }
      return 'unknown';
    };

    const rootType = inferType(parsed, safeRoot);
    if (!interfaces.has(safeRoot) && !Array.isArray(parsed) && typeof parsed !== 'object') {
      return { ok: true, output: `export type ${safeRoot} = ${rootType};` };
    }
    if (Array.isArray(parsed)) {
      const blocks = Array.from(interfaces.values());
      blocks.push(`export type ${safeRoot} = ${rootType};`);
      return { ok: true, output: blocks.join('\n\n') };
    }
    return { ok: true, output: Array.from(interfaces.values()).join('\n\n') };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'صيغة JSON غير صالحة.',
    };
  }
}

// 4 & 5. Base64 & URL
export function encodeBase64Utf8(text: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const encoded = btoa(binary);
  return urlSafe ? encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : encoded;
}

export function decodeBase64Utf8(b64: string): { ok: boolean; output: string; error?: string } {
  try {
    const normalized = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (normalized.length % 4)) % 4;
    const binary = atob(normalized + '='.repeat(padLen));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return { ok: true, output: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch {
    return { ok: false, output: '', error: 'نص Base64 غير صالح أو تالف.' };
  }
}

// 10. Diff Engine (LCS)
export interface DiffRow {
  type: 'same' | 'added' | 'removed';
  text: string;
  leftLine?: number;
  rightLine?: number;
}

export function computeLineDiff(
  leftText: string,
  rightText: string,
  ignoreWhitespace = false
): DiffRow[] {
  const a = leftText.split('\n');
  const b = rightText.split('\n');
  const norm = (s: string) => (ignoreWhitespace ? s.trim().replace(/\s+/g, ' ') : s);
  const m = a.length;
  const n = b.length;

  if (m * n > 90000) {
    const out: DiffRow[] = [];
    const maxLen = Math.max(m, n);
    for (let i = 0; i < maxLen; i += 1) {
      if (a[i] !== undefined && b[i] !== undefined && norm(a[i]) === norm(b[i])) {
        out.push({ type: 'same', text: b[i], leftLine: i + 1, rightLine: i + 1 });
      } else {
        if (a[i] !== undefined) out.push({ type: 'removed', text: a[i], leftLine: i + 1 });
        if (b[i] !== undefined) out.push({ type: 'added', text: b[i], rightLine: i + 1 });
      }
    }
    return out;
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (norm(a[i]) === norm(b[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const result: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (norm(a[i]) === norm(b[j])) {
      result.push({ type: 'same', text: b[j], leftLine: i + 1, rightLine: j + 1 });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'removed', text: a[i], leftLine: i + 1 });
      i += 1;
    } else {
      result.push({ type: 'added', text: b[j], rightLine: j + 1 });
      j += 1;
    }
  }
  while (i < m) {
    result.push({ type: 'removed', text: a[i], leftLine: i + 1 });
    i += 1;
  }
  while (j < n) {
    result.push({ type: 'added', text: b[j], rightLine: j + 1 });
    j += 1;
  }
  return result;
}

// 11. HTML Formatter & Minifier
const VOID_HTML_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

export function formatHtmlCode(input: string, mode: 'pretty' | 'minify'): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (mode === 'minify') {
    return trimmed
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  const tokens = trimmed
    .replace(/>\s+</g, '><')
    .split(/(<[^>]+>)/g)
    .map((t) => t.trim())
    .filter(Boolean);

  let indent = 0;
  const lines: string[] = [];

  for (const token of tokens) {
    if (token.startsWith('</')) {
      indent = Math.max(0, indent - 1);
      lines.push(`${'  '.repeat(indent)}${token}`);
    } else if (token.startsWith('<!') || token.startsWith('<?')) {
      lines.push(`${'  '.repeat(indent)}${token}`);
    } else if (token.startsWith('<')) {
      const tagMatch = /^<([a-zA-Z0-9-]+)/.exec(token);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
      const selfClosing = token.endsWith('/>') || VOID_HTML_TAGS.has(tagName);
      lines.push(`${'  '.repeat(indent)}${token}`);
      if (!selfClosing) indent += 1;
    } else {
      lines.push(`${'  '.repeat(indent)}${token}`);
    }
  }

  return lines.join('\n');
}

// 12. CSS Formatter / Minifier
export function formatCssCode(
  input: string,
  mode: 'pretty' | 'minify'
): { ok: boolean; output: string; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, output: '', error: 'يرجى إدخال كود CSS.' };

  let openBraces = 0;
  for (const ch of trimmed) {
    if (ch === '{') openBraces += 1;
    else if (ch === '}') openBraces -= 1;
    if (openBraces < 0) {
      return { ok: false, output: '', error: 'يوجد قوس إغلاق } زائد دون فتح مقابل.' };
    }
  }
  if (openBraces !== 0) {
    return { ok: false, output: '', error: 'الأقواس { } غير متوازنة في كود CSS.' };
  }

  if (mode === 'minify') {
    const out = trimmed
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,>+~])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
    return { ok: true, output: out };
  }

  const cleaned = trimmed.replace(/\s+/g, ' ');
  let indent = 0;
  let out = '';
  let inString: string | null = null;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (inString) {
      out += ch;
      if (ch === inString && cleaned[i - 1] !== '\\') inString = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = ch;
      out += ch;
    } else if (ch === '{') {
      out = out.trimEnd() + ' {\n' + '  '.repeat(++indent);
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1);
      out = out.trimEnd() + '\n' + '  '.repeat(indent) + '}\n' + (indent === 0 ? '\n' : '  '.repeat(indent));
    } else if (ch === ';') {
      out = out.trimEnd() + ';\n' + '  '.repeat(indent);
    } else {
      out += ch;
    }
  }

  return {
    ok: true,
    output: out
      .split('\n')
      .map((l) => l.replace(/\s+$/, ''))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
  };
}

// 13. JavaScript Formatter / Minifier (string & comment aware)
export function formatJsCode(
  input: string,
  mode: 'pretty' | 'minify'
): { ok: boolean; output: string; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, output: '', error: 'يرجى إدخال كود JavaScript.' };

  // Validate balanced braces/parens outside strings and comments
  let braceBalance = 0;
  let parenBalance = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    const next = trimmed[i + 1];
    const prev = trimmed[i - 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inSingle) {
      if (ch === "'" && prev !== '\\') inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '"' && prev !== '\\') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '`' && prev !== '\\') inTemplate = false;
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i += 1;
      continue;
    }
    if (ch === "'") inSingle = true;
    else if (ch === '"') inDouble = true;
    else if (ch === '`') inTemplate = true;
    else if (ch === '{') braceBalance += 1;
    else if (ch === '}') braceBalance -= 1;
    else if (ch === '(') parenBalance += 1;
    else if (ch === ')') parenBalance -= 1;

    if (braceBalance < 0 || parenBalance < 0) {
      return { ok: false, output: '', error: 'أقواس { } أو ( ) غير متطابقة في الكود.' };
    }
  }

  if (braceBalance !== 0 || parenBalance !== 0) {
    return { ok: false, output: '', error: 'الأقواس { } أو ( ) غير مغلقة بشكل صحيح.' };
  }

  if (mode === 'minify') {
    let out = '';
    let state: 'code' | 'single' | 'double' | 'template' | 'line' | 'block' = 'code';
    for (let i = 0; i < trimmed.length; i += 1) {
      const ch = trimmed[i];
      const next = trimmed[i + 1];
      const prev = trimmed[i - 1];

      if (state === 'line') {
        if (ch === '\n') {
          state = 'code';
          out += '\n';
        }
        continue;
      }
      if (state === 'block') {
        if (ch === '*' && next === '/') {
          state = 'code';
          i += 1;
        }
        continue;
      }
      if (state === 'single') {
        out += ch;
        if (ch === "'" && prev !== '\\') state = 'code';
        continue;
      }
      if (state === 'double') {
        out += ch;
        if (ch === '"' && prev !== '\\') state = 'code';
        continue;
      }
      if (state === 'template') {
        out += ch;
        if (ch === '`' && prev !== '\\') state = 'code';
        continue;
      }

      if (ch === '/' && next === '/') {
        state = 'line';
        i += 1;
        continue;
      }
      if (ch === '/' && next === '*') {
        state = 'block';
        i += 1;
        continue;
      }
      if (ch === "'") {
        state = 'single';
        out += ch;
      } else if (ch === '"') {
        state = 'double';
        out += ch;
      } else if (ch === '`') {
        state = 'template';
        out += ch;
      } else if (/\s/.test(ch)) {
        const lastOut = out[out.length - 1] || '';
        const nextChar = next || '';
        if (/[a-zA-Z0-9_$]/.test(lastOut) && /[a-zA-Z0-9_$]/.test(nextChar)) {
          out += ' ';
        }
      } else {
        out += ch;
      }
    }
    return { ok: true, output: out.trim() };
  }

  // Pretty format
  let indent = 0;
  let out = '';
  let state: 'code' | 'single' | 'double' | 'template' | 'line' | 'block' = 'code';

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    const next = trimmed[i + 1];
    const prev = trimmed[i - 1];

    if (state === 'line') {
      out += ch;
      if (ch === '\n') {
        state = 'code';
        out += '  '.repeat(indent);
      }
      continue;
    }
    if (state === 'block') {
      out += ch;
      if (ch === '*' && next === '/') {
        out += '/';
        state = 'code';
        i += 1;
      }
      continue;
    }
    if (state === 'single') {
      out += ch;
      if (ch === "'" && prev !== '\\') state = 'code';
      continue;
    }
    if (state === 'double') {
      out += ch;
      if (ch === '"' && prev !== '\\') state = 'code';
      continue;
    }
    if (state === 'template') {
      out += ch;
      if (ch === '`' && prev !== '\\') state = 'code';
      continue;
    }

    if (ch === '/' && next === '/') {
      state = 'line';
      out += '//';
      i += 1;
    } else if (ch === '/' && next === '*') {
      state = 'block';
      out += '/*';
      i += 1;
    } else if (ch === "'") {
      state = 'single';
      out += ch;
    } else if (ch === '"') {
      state = 'double';
      out += ch;
    } else if (ch === '`') {
      state = 'template';
      out += ch;
    } else if (ch === '{') {
      indent += 1;
      out = out.trimEnd() + ' {\n' + '  '.repeat(indent);
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1);
      out = out.trimEnd() + '\n' + '  '.repeat(indent) + '}';
      if (next && next !== ';' && next !== ',' && next !== ')' && next !== '}') {
        out += '\n' + '  '.repeat(indent);
      }
    } else if (ch === ';') {
      out = out.trimEnd() + ';\n' + '  '.repeat(indent);
    } else if (ch === '\n' || ch === '\r') {
      if (!out.endsWith('\n') && !out.endsWith('  '.repeat(indent))) {
        out += ' ';
      }
    } else if (ch === ' ' || ch === '\t') {
      if (!out.endsWith(' ') && !out.endsWith('\n') && !out.endsWith('  ')) {
        out += ' ';
      }
    } else {
      out += ch;
    }
  }

  return {
    ok: true,
    output: out
      .split('\n')
      .map((l) => l.replace(/\s+$/, ''))
      .filter((l, idx, arr) => !(l === '' && arr[idx - 1] === ''))
      .join('\n')
      .trim(),
  };
}

// 18. HEX / RGB / HSL Bidirectional Color Converters
export function parseHexColor(hexInput: string): { r: number; g: number; b: number; hex: string } | null {
  const clean = hexInput.trim().replace(/^#/, '');
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) return null;
  return {
    r: parseInt(expanded.slice(0, 2), 16),
    g: parseInt(expanded.slice(2, 4), 16),
    b: parseInt(expanded.slice(4, 6), 16),
    hex: `#${expanded.toLowerCase()}`,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const gray = Math.round(ln * 255);
    return { r: gray, g: gray, b: gray };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function getContrastRatio(hexA: string, hexB: string): number | null {
  const a = parseHexColor(hexA);
  const b = parseHexColor(hexB);
  if (!a || !b) return null;
  const relLum = ({ r, g, b: bl }: { r: number; g: number; b: number }) => {
    const conv = (v: number) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(bl);
  };
  const l1 = relLum(a);
  const l2 = relLum(b);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

// 24. Cron Expression Helper + Next 5 Runs Calculator
function matchCronField(field: string, value: number, min: number, max: number): boolean {
  const parts = field.split(',');
  for (const part of parts) {
    if (part === '*') return true;
    const stepSplit = part.split('/');
    if (stepSplit.length > 2) return false;
    const step = stepSplit[1] ? Number(stepSplit[1]) : 1;
    if (!Number.isInteger(step) || step <= 0) return false;

    const rangePart = stepSplit[0];
    if (rangePart === '*') {
      if ((value - min) % step === 0) return true;
      continue;
    }
    if (rangePart.includes('-')) {
      const [startStr, endStr] = rangePart.split('-');
      const start = Number(startStr);
      const end = Number(endStr);
      if (
        Number.isInteger(start) &&
        Number.isInteger(end) &&
        start >= min &&
        end <= max &&
        value >= start &&
        value <= end &&
        (value - start) % step === 0
      ) {
        return true;
      }
      continue;
    }
    const exact = Number(rangePart);
    if (Number.isInteger(exact) && exact === value) return true;
  }
  return false;
}

function isValidCronToken(token: string, min: number, max: number): boolean {
  if (!token) return false;
  return token.split(',').every((part) => {
    if (part === '*') return true;
    const [rangePart, stepPart] = part.split('/');
    if (part.split('/').length > 2) return false;
    if (stepPart !== undefined && (!/^\d+$/.test(stepPart) || Number(stepPart) <= 0)) return false;
    if (rangePart === '*') return true;
    if (rangePart.includes('-')) {
      const [a, b] = rangePart.split('-');
      if (!/^\d+$/.test(a) || !/^\d+$/.test(b)) return false;
      const na = Number(a);
      const nb = Number(b);
      return na >= min && nb <= max && na <= nb;
    }
    if (!/^\d+$/.test(rangePart)) return false;
    const n = Number(rangePart);
    return n >= min && n <= max;
  });
}

export function evaluateCronExpression(
  expr: string,
  fromDate = new Date()
): { valid: boolean; summary: string; nextRuns: string[]; error?: string } {
  const fields = expr.trim().split(/\s+/);
  if (fields.length !== 5) {
    return {
      valid: false,
      summary: '',
      nextRuns: [],
      error: 'يجب أن يتكون تعبير Cron من 5 حقول مفصولة بمسافة.',
    };
  }
  const [minF, hourF, domF, monthF, dowF] = fields;
  const checks = [
    isValidCronToken(minF, 0, 59),
    isValidCronToken(hourF, 0, 23),
    isValidCronToken(domF, 1, 31),
    isValidCronToken(monthF, 1, 12),
    isValidCronToken(dowF, 0, 6),
  ];
  if (checks.some((c) => !c)) {
    return {
      valid: false,
      summary: '',
      nextRuns: [],
      error: 'أحد الحقول يحتوي على قيمة خارج النطاق المسموح (دقيقة 0-59، ساعة 0-23، يوم 1-31، شهر 1-12، أسبوع 0-6).',
    };
  }

  const dowNames: Record<string, string> = {
    '0': 'الأحد', '1': 'الاثنين', '2': 'الثلاثاء', '3': 'الأربعاء',
    '4': 'الخميس', '5': 'الجمعة', '6': 'السبت',
  };
  const summary = `التنفيذ: ${minF === '*' ? 'كل دقيقة' : `دقيقة (${minF})`} · ${
    hourF === '*' ? 'كل ساعة' : `ساعة (${hourF})`
  } · ${domF === '*' ? 'كل يوم' : `يوم (${domF})`} · ${
    monthF === '*' ? 'كل شهر' : `شهر (${monthF})`
  } · ${dowF === '*' ? 'كل أيام الأسبوع' : `يوم ${dowNames[dowF] || dowF}`}`;

  // Calculate next 5 occurrences cleanly (bounded scan up to ~35 days / 50,000 mins)
  const nextRuns: string[] = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  for (let i = 0; i < 60000 && nextRuns.length < 5; i += 1) {
    const m = cursor.getMinutes();
    const h = cursor.getHours();
    const dom = cursor.getDate();
    const mon = cursor.getMonth() + 1;
    const dow = cursor.getDay();

    if (
      matchCronField(minF, m, 0, 59) &&
      matchCronField(hourF, h, 0, 23) &&
      matchCronField(domF, dom, 1, 31) &&
      matchCronField(monthF, mon, 1, 12) &&
      matchCronField(dowF, dow, 0, 6)
    ) {
      nextRuns.push(
        cursor.toLocaleString('ar-SA', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
  }

  return { valid: true, summary, nextRuns };
}

// 30. Duplicate Lines Remover
export function cleanDuplicateLines(
  input: string,
  options: { trimLines: boolean; ignoreCase: boolean; removeEmpty: boolean; sortMode: 'none' | 'asc' | 'desc' }
): { output: string; originalCount: number; uniqueCount: number; removedCount: number } {
  const rawLines = input ? input.split(/\r?\n/) : [];
  const seen = new Set<string>();
  const kept: string[] = [];

  for (const raw of rawLines) {
    const line = options.trimLines ? raw.trim() : raw;
    if (options.removeEmpty && line.trim() === '') continue;
    const key = options.ignoreCase ? line.toLowerCase() : line;
    if (!seen.has(key)) {
      seen.add(key);
      kept.push(line);
    }
  }

  if (options.sortMode === 'asc') {
    kept.sort((a, b) => a.localeCompare(b));
  } else if (options.sortMode === 'desc') {
    kept.sort((a, b) => b.localeCompare(a));
  }

  return {
    output: kept.join('\n'),
    originalCount: rawLines.length,
    uniqueCount: kept.length,
    removedCount: Math.max(0, rawLines.length - kept.length),
  };
}

// 31. SQL Formatter
export function formatSqlQuery(input: string, mode: 'pretty' | 'minify' = 'pretty'): string {
  const normalized = input.replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  if (mode === 'minify') return normalized;

  const clauses = [
    'SELECT', 'FROM', 'LEFT OUTER JOIN', 'RIGHT OUTER JOIN', 'FULL OUTER JOIN',
    'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'CROSS JOIN', 'JOIN', 'ON',
    'WHERE', 'AND', 'OR', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET',
    'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'CREATE TABLE',
    'ALTER TABLE', 'UNION ALL', 'UNION',
  ];

  let out = normalized;
  for (const kw of clauses) {
    const re = new RegExp(`\\b${kw}\\b`, 'gi');
    out = out.replace(re, () => `\n${kw}`);
  }

  return out
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (/^(AND|OR|ON)\b/i.test(line)) return `  ${line}`;
      return line;
    })
    .join('\n');
}

// 32. HTML Entity Encoder / Decoder (zero innerHTML usage)
const NAMED_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': '\u00A0',
  '&copy;': '©',
  '&reg;': '®',
  '&trade;': '™',
  '&euro;': '€',
  '&mdash;': '—',
  '&ndash;': '–',
  '&laquo;': '«',
  '&raquo;': '»',
};

export function encodeHtmlEntities(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const cp = parseInt(hex, 16);
      return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = parseInt(dec, 10);
      return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : _;
    })
    .replace(/&[a-zA-Z0-9]+;/g, (entity) => NAMED_ENTITIES[entity] ?? entity);
}

// 33. XML Formatter / Validator (strict validation)
export function formatXmlCode(
  input: string,
  mode: 'pretty' | 'minify'
): { ok: boolean; output: string; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, output: '', error: 'يرجى إدخال كود XML.' };

  // Browser DOMParser validation when available; structural validation fallback in Node
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'application/xml');
    const parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      return {
        ok: false,
        output: '',
        error: parseErr.textContent?.trim() || 'صيغة XML غير صالحة.',
      };
    }
  } else {
    // Lightweight balanced tag check for Node/SSR test runner
    const stack: string[] = [];
    const tagRe = /<\/?([a-zA-Z_][\w:.-]*)([^>]*?)(\/?)>/g;
    const cleanNoDecl = trimmed
      .replace(/<\?[\s\S]*?\?>/g, '')
      .replace(/<!--[\s\S]*?-->/g, '');
    let m: RegExpExecArray | null;
    while ((m = tagRe.exec(cleanNoDecl)) !== null) {
      const isClose = m[0].startsWith('</');
      const isSelf = m[3] === '/';
      const name = m[1];
      if (isClose) {
        const last = stack.pop();
        if (last !== name) {
          return { ok: false, output: '', error: `عدم تطابق الوسم </${name}>.` };
        }
      } else if (!isSelf) {
        stack.push(name);
      }
    }
    if (stack.length > 0) {
      return { ok: false, output: '', error: `الوسم <${stack[stack.length - 1]}> غير مغلق.` };
    }
  }

  if (mode === 'minify') {
    return {
      ok: true,
      output: trimmed
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/>\s+</g, '><')
        .trim(),
    };
  }

  const tokens = trimmed
    .replace(/>\s+</g, '><')
    .split(/(<[^>]+>)/g)
    .map((t) => t.trim())
    .filter(Boolean);

  let indent = 0;
  const lines: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token.startsWith('</')) {
      indent = Math.max(0, indent - 1);
      lines.push(`${'  '.repeat(indent)}${token}`);
    } else if (token.startsWith('<?') || token.startsWith('<!')) {
      lines.push(`${'  '.repeat(indent)}${token}`);
    } else if (token.startsWith('<')) {
      const selfClosing = token.endsWith('/>');
      const next = tokens[i + 1];
      const nextNext = tokens[i + 2];
      if (!selfClosing && next && !next.startsWith('<') && nextNext?.startsWith('</')) {
        lines.push(`${'  '.repeat(indent)}${token}${next}${nextNext}`);
        i += 2;
      } else {
        lines.push(`${'  '.repeat(indent)}${token}`);
        if (!selfClosing) indent += 1;
      }
    } else {
      lines.push(`${'  '.repeat(indent)}${token}`);
    }
  }
  return { ok: true, output: lines.join('\n') };
}

// 34. CSV to JSON (RFC-4180 aware)
export function parseCsvToJson(
  csvText: string,
  delimiter = ',',
  hasHeader = true
): { ok: boolean; output: string; rowCount: number; error?: string } {
  const trimmed = csvText.trim();
  if (!trimmed) {
    return { ok: false, output: '', rowCount: 0, error: 'يرجى إدخال بيانات CSV.' };
  }

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    const next = trimmed[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  rows.push(row);

  if (inQuotes) {
    return { ok: false, output: '', rowCount: 0, error: 'علامات الاقتباس (") غير مغلقة في CSV.' };
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => cell !== ''));
  if (!nonEmpty.length) {
    return { ok: false, output: '', rowCount: 0, error: 'لا توجد صفوف صالحة في CSV.' };
  }

  if (!hasHeader) {
    return {
      ok: true,
      output: JSON.stringify(nonEmpty, null, 2),
      rowCount: nonEmpty.length,
    };
  }

  const headers = nonEmpty[0].map((h, idx) => h || `col_${idx + 1}`);
  const objects = nonEmpty.slice(1).map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = r[idx] ?? '';
    });
    return obj;
  });

  return {
    ok: true,
    output: JSON.stringify(objects, null, 2),
    rowCount: objects.length,
  };
}

// 35. JSON to CSV
export function convertJsonToCsv(
  jsonText: string,
  delimiter = ','
): { ok: boolean; output: string; rowCount: number; error?: string } {
  try {
    const parsed = JSON.parse(jsonText) as unknown;
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    if (arr.length === 0 || typeof arr[0] !== 'object' || arr[0] === null) {
      return { ok: false, output: '', rowCount: 0, error: 'يجب أن يكون الإدخال مصفوفة من الكائنات (Objects).' };
    }

    const headers = Array.from(
      new Set(
        arr.flatMap((item) =>
          item && typeof item === 'object' ? Object.keys(item as Record<string, unknown>) : []
        )
      )
    );

    const escapeCell = (val: unknown) => {
      const str =
        val === null || val === undefined
          ? ''
          : typeof val === 'object'
            ? JSON.stringify(val)
            : String(val);
      if (str.includes(delimiter) || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const lines = [
      headers.map(escapeCell).join(delimiter),
      ...arr.map((row) => {
        const obj = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
        return headers.map((h) => escapeCell(obj[h])).join(delimiter);
      }),
    ];

    return { ok: true, output: lines.join('\n'), rowCount: arr.length };
  } catch (err) {
    return {
      ok: false,
      output: '',
      rowCount: 0,
      error: err instanceof Error ? err.message : 'صيغة JSON غير صالحة.',
    };
  }
}

// 29. Word and Character Counter
export function analyzeTextStats(text: string) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const charsWithSpaces = text.length;
  const charsWithoutSpaces = text.replace(/\s/g, '').length;
  const lines = text ? text.split(/\r?\n/).length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  const sentences = trimmed
    ? trimmed.split(/[.!?؟؛\n]+/).filter((s) => s.trim().length > 1).length
    : 0;
  const readingMinutes = words.length ? Math.max(1, Math.ceil(words.length / 180)) : 0;
  const speakingMinutes = words.length ? Math.max(1, Math.ceil(words.length / 130)) : 0;

  return {
    words: words.length,
    charsWithSpaces,
    charsWithoutSpaces,
    lines,
    paragraphs,
    sentences,
    readingMinutes,
    speakingMinutes,
  };
}
