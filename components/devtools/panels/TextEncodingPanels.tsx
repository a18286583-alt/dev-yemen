'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';
import {
  analyzeTextStats,
  cleanDuplicateLines,
  computeLineDiff,
  decodeBase64Utf8,
  decodeHtmlEntities,
  encodeBase64Utf8,
  encodeHtmlEntities,
} from '@/lib/devtools/engines';
import type { PanelProps } from './DataFormatsPanels';

export default function TextEncodingPanels({ toolId, onToolUsed, onToast }: PanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 8. Base64
  const [b64In, setB64In] = useState('مرحباً بك في أدوات أطلس التقنية!');
  const [b64UrlSafe, setB64UrlSafe] = useState(false);
  const [b64Out, setB64Out] = useState('');
  const [b64Err, setB64Err] = useState<string | null>(null);

  // 9. URL Encode/Decode
  const [urlIn, setUrlIn] = useState('https://techatlas.sa/search?q=أدوات المطور&lang=ar');
  const [urlMode, setUrlMode] = useState<'component' | 'uri'>('component');
  const [urlOut, setUrlOut] = useState('');
  const [urlErr, setUrlErr] = useState<string | null>(null);

  // 10. HTML Entities
  const [entIn, setEntIn] = useState('<div class="card">TechAtlas & "Security" > 100%</div>');
  const [entOut, setEntOut] = useState('');

  // 11. Regex Tester
  const [regexPattern, setRegexPattern] = useState(
    '([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\\.[A-Za-z]{2,})'
  );
  const [regexFlags, setRegexFlags] = useState('gi');
  const [regexText, setRegexText] = useState(
    'راسلنا عبر dev@techatlas.sa أو support@university.edu.sa للتحقق.'
  );

  // 12. Text Diff
  const [diffLeft, setDiffLeft] = useState('const port = 3000;\nconst cache = "stale";\nconst retries = 2;');
  const [diffRight, setDiffRight] = useState(
    'const port = 3000;\nconst cache = "network-first";\nconst retries = 3;\nconst secureCookies = true;'
  );
  const [diffIgnoreWs, setDiffIgnoreWs] = useState(false);

  // 13. Word Counter
  const [countText, setCountText] = useState(
    'تساعد أدوات المطور اليومية في أطلس التقنية على تسريع العمل الهندسي واختبار الأكواد داخل المتصفح مباشرة بدون رفع البيانات.'
  );

  // 14. Duplicate Lines Remover
  const [dupIn, setDupIn] = useState(
    'react\nnext\nReact\ntypescript\n\nnext\ntailwindcss\ntypescript'
  );
  const [dupTrim, setDupTrim] = useState(true);
  const [dupIgnoreCase, setDupIgnoreCase] = useState(true);
  const [dupRemoveEmpty, setDupRemoveEmpty] = useState(true);
  const [dupSort, setDupSort] = useState<'none' | 'asc' | 'desc'>('none');

  const copy = async (text: string, key: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onToast('تم النسخ إلى الحافظة.');
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      onToast('تعذر النسخ التلقائي.');
    }
  };

  // Regex evaluation
  const regexEval = useMemo(() => {
    if (!regexPattern) {
      return {
        error: null,
        matches: [] as Array<{ full: string; groups: string[]; index: number }>,
        segments: [{ text: regexText, isMatch: false }],
      };
    }
    try {
      const safeFlags = regexFlags.includes('g') ? regexFlags : `${regexFlags}g`;
      const re = new RegExp(regexPattern, safeFlags);
      const matches: Array<{ full: string; groups: string[]; index: number }> = [];
      const segments: Array<{ text: string; isMatch: boolean }> = [];
      let lastIndex = 0;
      let safety = 0;
      let m: RegExpExecArray | null;

      while ((m = re.exec(regexText)) !== null && safety < 200) {
        safety += 1;
        if (m[0].length === 0) {
          re.lastIndex += 1;
          continue;
        }
        if (m.index > lastIndex) {
          segments.push({ text: regexText.slice(lastIndex, m.index), isMatch: false });
        }
        segments.push({ text: m[0], isMatch: true });
        matches.push({ full: m[0], groups: m.slice(1).map((g) => g ?? ''), index: m.index });
        lastIndex = m.index + m[0].length;
      }
      if (lastIndex < regexText.length) {
        segments.push({ text: regexText.slice(lastIndex), isMatch: false });
      }
      if (!segments.length) segments.push({ text: regexText, isMatch: false });
      return { error: null, matches, segments };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'تعبير نمطي غير صالح.',
        matches: [],
        segments: [{ text: regexText, isMatch: false }],
      };
    }
  }, [regexPattern, regexFlags, regexText]);

  const diffRows = useMemo(
    () => computeLineDiff(diffLeft, diffRight, diffIgnoreWs),
    [diffLeft, diffRight, diffIgnoreWs]
  );

  const wordStats = useMemo(() => analyzeTextStats(countText), [countText]);
  const dupResult = useMemo(
    () =>
      cleanDuplicateLines(dupIn, {
        trimLines: dupTrim,
        ignoreCase: dupIgnoreCase,
        removeEmpty: dupRemoveEmpty,
        sortMode: dupSort,
      }),
    [dupIn, dupTrim, dupIgnoreCase, dupRemoveEmpty, dupSort]
  );

  if (toolId === 'base64') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={b64UrlSafe}
              onChange={(e) => setB64UrlSafe(e.target.checked)}
              className="accent-[#8c94ff]"
            />
            <span>صيغة URL-Safe (- و _)</span>
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setB64Err(null);
                setB64Out(encodeBase64Utf8(b64In, b64UrlSafe));
                onToolUsed('base64', 'ترميز Base64');
              }}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              ترميز (Encode)
            </button>
            <button
              type="button"
              onClick={() => {
                const res = decodeBase64Utf8(b64In);
                if (res.ok) {
                  setB64Err(null);
                  setB64Out(res.output);
                  onToolUsed('base64', 'فك Base64');
                } else {
                  setB64Out('');
                  setB64Err(res.error || 'خطأ');
                }
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              فك الترميز (Decode)
            </button>
          </div>
        </div>

        {b64Err && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{b64Err}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={8}
            value={b64In}
            onChange={(e) => setB64In(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">الناتج</span>
              {b64Out && (
                <button
                  type="button"
                  onClick={() => void copy(b64Out, 'b64-copy')}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                >
                  {copiedKey === 'b64-copy' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>نسخ</span>
                </button>
              )}
            </div>
            <textarea
              rows={7}
              dir="ltr"
              readOnly
              value={b64Out}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
            />
          </div>
        </div>
      </section>
    );
  }

  if (toolId === 'url-encoder') {
    const runUrl = (dir: 'encode' | 'decode') => {
      try {
        setUrlErr(null);
        const out =
          dir === 'encode'
            ? urlMode === 'component'
              ? encodeURIComponent(urlIn)
              : encodeURI(urlIn)
            : urlMode === 'component'
              ? decodeURIComponent(urlIn)
              : decodeURI(urlIn);
        setUrlOut(out);
        onToolUsed('url-encoder', 'ترميز وفك URL');
      } catch {
        setUrlOut('');
        setUrlErr('تسلسل % في الرابط غير صالح لفك الترميز.');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#141724] p-1 text-xs">
            <button
              type="button"
              onClick={() => setUrlMode('component')}
              className={`rounded-md px-3 py-1.5 font-semibold cursor-pointer ${
                urlMode === 'component'
                  ? 'bg-white dark:bg-[#25293e] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              قيمة معامل (Component)
            </button>
            <button
              type="button"
              onClick={() => setUrlMode('uri')}
              className={`rounded-md px-3 py-1.5 font-semibold cursor-pointer ${
                urlMode === 'uri'
                  ? 'bg-white dark:bg-[#25293e] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              رابط كامل (Full URI)
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => runUrl('encode')}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              ترميز URL
            </button>
            <button
              type="button"
              onClick={() => runUrl('decode')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              فك الترميز
            </button>
          </div>
        </div>

        {urlErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{urlErr}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={7}
            dir="ltr"
            value={urlIn}
            onChange={(e) => setUrlIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">الناتج</span>
              {urlOut && (
                <button
                  type="button"
                  onClick={() => void copy(urlOut, 'url-copy')}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedKey === 'url-copy' ? 'تم النسخ' : 'نسخ'}</span>
                </button>
              )}
            </div>
            <textarea
              rows={6}
              dir="ltr"
              readOnly
              value={urlOut}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
            />
          </div>
        </div>
      </section>
    );
  }

  if (toolId === 'html-entities') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEntOut(encodeHtmlEntities(entIn));
                onToolUsed('html-entities', 'ترميز كيانات HTML');
              }}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              ترميز إلى Entities
            </button>
            <button
              type="button"
              onClick={() => {
                setEntOut(decodeHtmlEntities(entIn));
                onToolUsed('html-entities', 'فك كيانات HTML');
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              فك الكيانات إلى نص
            </button>
          </div>
          {entOut && (
            <button
              type="button"
              onClick={() => void copy(entOut, 'ent-copy')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'ent-copy' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={8}
            dir="ltr"
            value={entIn}
            onChange={(e) => setEntIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <textarea
            rows={8}
            dir="ltr"
            readOnly
            value={entOut}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
          />
        </div>
      </section>
    );
  }

  if (toolId === 'regex-tester') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {[
              { label: 'بريد إلكتروني', p: '([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\\.[A-Za-z]{2,})' },
              { label: 'روابط URL', p: 'https?://[^\\s]+' },
              { label: 'عناوين IPv4', p: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b' },
              { label: 'كلمات عربية', p: '[\\u0600-\\u06FF]+' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setRegexPattern(preset.p)}
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span>
              التطابقات: <strong className="text-indigo-600 dark:text-[#8c94ff]">{regexEval.matches.length}</strong>
            </span>
            <button
              type="button"
              onClick={() => onToolUsed('regex-tester', 'مختبر Regex')}
              className="rounded-lg bg-[#8c94ff] px-3 py-1.5 font-bold text-[#111322] cursor-pointer"
            >
              حفظ النشاط (+XP)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-3">
          <input
            type="text"
            dir="ltr"
            value={regexPattern}
            onChange={(e) => setRegexPattern(e.target.value)}
            placeholder="التعبير النمطي..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <input
            type="text"
            dir="ltr"
            value={regexFlags}
            onChange={(e) => setRegexFlags(e.target.value.replace(/[^gimsuy]/g, ''))}
            placeholder="gim"
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
        </div>

        {regexEval.error && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span dir="ltr" className="font-mono">{regexEval.error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={7}
            value={regexText}
            onChange={(e) => setRegexText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 text-xs leading-relaxed text-slate-900 dark:text-white outline-none"
          />
          <div className="min-h-[154px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
            {regexEval.segments.map((seg, idx) =>
              seg.isMatch ? (
                <mark
                  key={idx}
                  className="rounded bg-indigo-500/25 px-1 py-0.5 text-indigo-800 dark:text-indigo-200 font-semibold"
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={idx}>{seg.text}</span>
              )
            )}
          </div>
        </div>

        {regexEval.matches.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/[0.06]">
            <table className="w-full text-right text-xs tabular-nums">
              <thead className="bg-slate-50 dark:bg-[#151928] text-slate-500">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">التطابق</th>
                  <th className="px-3 py-2">الموضع</th>
                  <th className="px-3 py-2">المجموعات (Groups)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {regexEval.matches.slice(0, 20).map((m, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2">{i + 1}</td>
                    <td dir="ltr" className="px-3 py-2 font-mono text-indigo-600 dark:text-[#8c94ff]">
                      {m.full}
                    </td>
                    <td className="px-3 py-2">{m.index}</td>
                    <td dir="ltr" className="px-3 py-2 font-mono text-slate-500">
                      {m.groups.length ? m.groups.join(' | ') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  if (toolId === 'text-diff') {
    const added = diffRows.filter((r) => r.type === 'added').length;
    const removed = diffRows.filter((r) => r.type === 'removed').length;

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-4 tabular-nums">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">+{added} مضاف</span>
            <span className="text-rose-600 dark:text-rose-400 font-bold">-{removed} محذوف</span>
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={diffIgnoreWs}
                onChange={(e) => setDiffIgnoreWs(e.target.checked)}
                className="accent-[#8c94ff]"
              />
              <span>تجاهل المسافات الزائدة</span>
            </label>
          </div>
          <button
            type="button"
            onClick={() => onToolUsed('text-diff', 'فاحص فروقات النصوص')}
            className="rounded-lg bg-[#8c94ff] px-3.5 py-1.5 font-bold text-[#111322] cursor-pointer"
          >
            تسجيل المقارنة (+XP)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={7}
            dir="ltr"
            value={diffLeft}
            onChange={(e) => setDiffLeft(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
          />
          <textarea
            rows={7}
            dir="ltr"
            value={diffRight}
            onChange={(e) => setDiffRight(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
          />
        </div>

        <div
          dir="ltr"
          className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs space-y-1 max-h-72 overflow-y-auto"
        >
          {diffRows.map((row, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2 rounded px-2 py-0.5 ${
                row.type === 'added'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : row.type === 'removed'
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span className="w-4 shrink-0 font-bold select-none">
                {row.type === 'added' ? '+' : row.type === 'removed' ? '-' : ' '}
              </span>
              <span className="whitespace-pre-wrap break-all">{row.text || ' '}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (toolId === 'word-counter') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 w-full text-center tabular-nums">
            {[
              { label: 'الكلمات', val: wordStats.words },
              { label: 'الأحرف', val: wordStats.charsWithSpaces },
              { label: 'بدون مسافات', val: wordStats.charsWithoutSpaces },
              { label: 'الجمل', val: wordStats.sentences },
              { label: 'الفقرات', val: wordStats.paragraphs },
              { label: 'الأسطر', val: wordStats.lines },
              { label: 'دقائق قراءة', val: wordStats.readingMinutes },
              { label: 'دقائق إلقاء', val: wordStats.speakingMinutes },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-2.5"
              >
                <strong className="block text-base font-bold text-indigo-600 dark:text-[#8c94ff]">
                  {s.val}
                </strong>
                <span className="text-[11px] text-slate-500">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <textarea
          rows={9}
          value={countText}
          onChange={(e) => setCountText(e.target.value)}
          placeholder="اكتب أو ألصق النص هنا لتحليل عدد الكلمات والأحرف..."
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3.5 text-sm leading-relaxed text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
        />

        <button
          type="button"
          onClick={() => onToolUsed('word-counter', 'عدّاد الكلمات والأحرف')}
          className="rounded-lg bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
        >
          تسجيل التحليل (+XP)
        </button>
      </section>
    );
  }

  // duplicate-lines
  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={dupTrim} onChange={(e) => setDupTrim(e.target.checked)} className="accent-[#8c94ff]" />
            <span>إزالة المسافات الجانبية</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={dupIgnoreCase} onChange={(e) => setDupIgnoreCase(e.target.checked)} className="accent-[#8c94ff]" />
            <span>تجاهل حالة الأحرف</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={dupRemoveEmpty} onChange={(e) => setDupRemoveEmpty(e.target.checked)} className="accent-[#8c94ff]" />
            <span>حذف الأسطر الفارغة</span>
          </label>
          <select
            value={dupSort}
            onChange={(e) => setDupSort(e.target.value as 'none' | 'asc' | 'desc')}
            className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 text-slate-900 dark:text-white"
          >
            <option value="none">بدون فرز</option>
            <option value="asc">فرز تصاعدي A-Z</option>
            <option value="desc">فرز تنازلي Z-A</option>
          </select>
        </div>

        <div className="flex items-center gap-3 tabular-nums">
          <span>الأصل: {dupResult.originalCount}</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
            المتبقي: {dupResult.uniqueCount} (حُذف {dupResult.removedCount})
          </span>
          <button
            type="button"
            onClick={() => {
              void copy(dupResult.output, 'dup-copy');
              onToolUsed('duplicate-lines', 'مزيل الأسطر المكررة');
            }}
            className="rounded-lg bg-[#8c94ff] px-3 py-1.5 font-bold text-[#111322] cursor-pointer"
          >
            {copiedKey === 'dup-copy' ? 'تم النسخ' : 'نسخ النتيجة'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          rows={10}
          value={dupIn}
          onChange={(e) => setDupIn(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
        />
        <textarea
          rows={10}
          readOnly
          value={dupResult.output}
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
        />
      </div>
    </section>
  );
}
