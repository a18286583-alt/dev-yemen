'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertCircle, Copy, Download, Play, RotateCcw } from 'lucide-react';
import { formatCssCode, formatHtmlCode, formatJsCode } from '@/lib/devtools/engines';
import type { PanelProps } from './DataFormatsPanels';

const DEFAULT_HTML = `<section class="card"><h1>أطلس التقنية</h1><p>منصة أدوات المطور العملية</p></section>`;
const DEFAULT_CSS = `.card{background:#1c2030;color:#fff;padding:16px;border-radius:12px}.card h1{color:#8c94ff;margin:0}`;
const DEFAULT_JS = `function greet(name) { const msg = "Hello, " + name; console.log(msg); return msg; } greet("TechAtlas");`;

const DEFAULT_PLAY_HTML = `<div class="box">
  <h2>تجربة حية داخل Sandbox</h2>
  <p id="status">اضغط الزر لاختبار التفاعل الفوري</p>
  <button id="btn">تشغيل</button>
</div>`;
const DEFAULT_PLAY_CSS = `body { font-family: system-ui, sans-serif; padding: 16px; background: #0f172a; color: #f8fafc; }
.box { border: 1px solid #334155; border-radius: 12px; padding: 16px; }
button { background: #8c94ff; color: #111322; border: 0; padding: 8px 16px; border-radius: 8px; font-weight: bold; cursor: pointer; }`;
const DEFAULT_PLAY_JS = `const btn = document.getElementById('btn');
const status = document.getElementById('status');
let count = 0;
btn.addEventListener('click', () => {
  count += 1;
  status.textContent = 'عدد النقرات: ' + count;
  console.log('تم النقر:', count);
});`;

const DEFAULT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140" width="240" height="140">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8c94ff" />
      <stop offset="100%" stop-color="#38bdf8" />
    </linearGradient>
  </defs>
  <rect x="10" y="10" width="220" height="120" rx="18" fill="#171a26" stroke="url(#g)" stroke-width="3" />
  <circle cx="72" cy="70" r="28" fill="url(#g)" opacity="0.9" />
  <text x="115" y="76" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="bold">TechAtlas</text>
</svg>`;

function sanitizeSvgSource(raw: string): { ok: boolean; safeSvg: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, safeSvg: '', error: 'أدخل كود SVG للمعاينة.' };
  if (!/<svg[\s>]/i.test(trimmed)) {
    return { ok: false, safeSvg: '', error: 'الكود لا يحتوي على وسم <svg> صالح.' };
  }
  // Strip script tags, foreignObject, and inline event handlers before previewing
  const stripped = trimmed
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
  return { ok: true, safeSvg: stripped };
}

export default function WebCodePanels({ toolId, onToolUsed, onToast }: PanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 15. HTML Formatter
  const [htmlIn, setHtmlIn] = useState(DEFAULT_HTML);
  const [htmlOut, setHtmlOut] = useState('');

  // 16. CSS Formatter / Minifier
  const [cssIn, setCssIn] = useState(DEFAULT_CSS);
  const [cssOut, setCssOut] = useState('');
  const [cssErr, setCssErr] = useState<string | null>(null);

  // 17. JS Formatter / Minifier
  const [jsIn, setJsIn] = useState(DEFAULT_JS);
  const [jsOut, setJsOut] = useState('');
  const [jsErr, setJsErr] = useState<string | null>(null);

  // 18. Markdown Editor
  const [mdText, setMdText] = useState(
    `# توثيق مشروع أطلس التقنية\n\nمحرر **Markdown** فوري يدعم الجداول والقوائم والأكواد بأمان كامل.\n\n| الميزة | الحالة |\n| --- | --- |\n| الوضع الداكن | متاح |\n| التشغيل المحلي | مفعّل |\n\n\`\`\`ts\nconst ready = true;\n\`\`\``
  );

  // 19. Sandbox Playground
  const [playHtml, setPlayHtml] = useState(DEFAULT_PLAY_HTML);
  const [playCss, setPlayCss] = useState(DEFAULT_PLAY_CSS);
  const [playJs, setPlayJs] = useState(DEFAULT_PLAY_JS);
  const [playTab, setPlayTab] = useState<'html' | 'css' | 'js'>('html');
  const [playVersion, setPlayVersion] = useState(1);
  const [consoleLogs, setConsoleLogs] = useState<Array<{ level: string; text: string }>>([]);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // 20. SVG Viewer / Editor
  const [svgCode, setSvgCode] = useState(DEFAULT_SVG);

  useEffect(() => {
    if (toolId !== 'web-playground') return;
    const onMessage = (event: MessageEvent) => {
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) return;
      const data = event.data as { source?: string; level?: string; text?: string } | null;
      if (data?.source === 'techatlas-playground' && typeof data.text === 'string') {
        setConsoleLogs((prev) => [
          ...prev.slice(-24),
          { level: data.level || 'log', text: data.text! },
        ]);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [toolId]);

  const sandboxSrcDoc = useMemo(() => {
    const safeJs = playJs.replace(/<\/script/gi, '<\\/script');
    const safeCss = playCss.replace(/<\/style/gi, '<\\/style');
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:;" />
<style>${safeCss}</style>
</head>
<body>
${playHtml}
<script>
(function(){
  const send = (level, args) => {
    try {
      const text = args.map((a) => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
      parent.postMessage({ source: 'techatlas-playground', level, text }, '*');
    } catch {}
  };
  ['log', 'warn', 'error'].forEach((lvl) => {
    const orig = console[lvl];
    console[lvl] = function(...args) {
      send(lvl, args);
      if (orig) orig.apply(console, args);
    };
  });
  window.addEventListener('error', (ev) => send('error', [ev.message || 'Runtime error']));
  try {
    ${safeJs}
  } catch (err) {
    send('error', [err && err.message ? err.message : String(err)]);
  }
})();
</script>
</body>
</html>`;
  }, [playHtml, playCss, playJs]);

  const svgCheck = useMemo(() => sanitizeSvgSource(svgCode), [svgCode]);
  const svgDataUri = useMemo(() => {
    if (!svgCheck.ok) return '';
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCheck.safeSvg)}`;
  }, [svgCheck]);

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

  if (toolId === 'html-formatter') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setHtmlOut(formatHtmlCode(htmlIn, 'pretty'));
                onToolUsed('html-formatter', 'منسق HTML');
              }}
              className="rounded-lg bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              تنسيق HTML
            </button>
            <button
              type="button"
              onClick={() => {
                setHtmlOut(formatHtmlCode(htmlIn, 'minify'));
                onToolUsed('html-formatter', 'ضغط HTML');
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              ضغط (Minify)
            </button>
          </div>
          {htmlOut && (
            <button
              type="button"
              onClick={() => void copy(htmlOut, 'html-copy')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'html-copy' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={11}
            dir="ltr"
            value={htmlIn}
            onChange={(e) => setHtmlIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
          />
          <textarea
            rows={11}
            dir="ltr"
            readOnly
            value={htmlOut}
            placeholder="سيظهر كود HTML المنسق هنا..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
          />
        </div>
      </section>
    );
  }

  if (toolId === 'css-formatter') {
    const runCss = (mode: 'pretty' | 'minify') => {
      const res = formatCssCode(cssIn, mode);
      if (res.ok) {
        setCssErr(null);
        setCssOut(res.output);
        onToolUsed('css-formatter', 'منسق وضغط CSS');
      } else {
        setCssOut('');
        setCssErr(res.error || 'خطأ في CSS');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => runCss('pretty')}
              className="rounded-lg bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              تنسيق CSS
            </button>
            <button
              type="button"
              onClick={() => runCss('minify')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              ضغط (Minify)
            </button>
          </div>
          {cssOut && (
            <button
              type="button"
              onClick={() => void copy(cssOut, 'css-copy')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'css-copy' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          )}
        </div>
        {cssErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{cssErr}</span>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={11}
            dir="ltr"
            value={cssIn}
            onChange={(e) => setCssIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
          />
          <textarea
            rows={11}
            dir="ltr"
            readOnly
            value={cssOut}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
          />
        </div>
      </section>
    );
  }

  if (toolId === 'js-formatter') {
    const runJs = (mode: 'pretty' | 'minify') => {
      const res = formatJsCode(jsIn, mode);
      if (res.ok) {
        setJsErr(null);
        setJsOut(res.output);
        onToolUsed('js-formatter', 'منسق وضغط JavaScript');
      } else {
        setJsOut('');
        setJsErr(res.error || 'خطأ في JavaScript');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => runJs('pretty')}
              className="rounded-lg bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              تنسيق JavaScript
            </button>
            <button
              type="button"
              onClick={() => runJs('minify')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              ضغط (Minify)
            </button>
          </div>
          {jsOut && (
            <button
              type="button"
              onClick={() => void copy(jsOut, 'js-copy')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'js-copy' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          )}
        </div>
        {jsErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{jsErr}</span>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={11}
            dir="ltr"
            value={jsIn}
            onChange={(e) => setJsIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
          />
          <textarea
            rows={11}
            dir="ltr"
            readOnly
            value={jsOut}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
          />
        </div>
      </section>
    );
  }

  if (toolId === 'markdown-editor') {
    const appendSnippet = (snippet: string) => setMdText((prev) => `${prev}\n${snippet}`);
    const downloadMd = () => {
      const blob = new Blob([mdText], { type: 'text/markdown;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'README.md';
      link.click();
      URL.revokeObjectURL(link.href);
      onToolUsed('markdown-editor', 'محرر Markdown');
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { label: 'عنوان H2', s: '## عنوان فرعي' },
              { label: 'نص عريض', s: '**نص بارز**' },
              { label: 'كود', s: '```js\nconsole.log("TechAtlas");\n```' },
              { label: 'جدول', s: '| العمود 1 | العمود 2 |\n| --- | --- |\n| قيمة 1 | قيمة 2 |' },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => appendSnippet(b.s)}
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void copy(mdText, 'md-copy');
                onToolUsed('markdown-editor', 'محرر Markdown');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'md-copy' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
            <button
              type="button"
              onClick={downloadMd}
              className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] px-3.5 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تنزيل .md</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={14}
            value={mdText}
            onChange={(e) => setMdText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-white outline-none"
          />
          <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-4 prose prose-sm dark:prose-invert max-w-none overflow-y-auto max-h-[340px]">
            <Markdown remarkPlugins={[remarkGfm]}>{mdText}</Markdown>
          </div>
        </div>
      </section>
    );
  }

  if (toolId === 'web-playground') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#141724] p-1 text-xs">
            {(['html', 'css', 'js'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPlayTab(t)}
                className={`rounded-md px-3.5 py-1.5 font-bold uppercase cursor-pointer ${
                  playTab === t
                    ? 'bg-white dark:bg-[#25293e] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setConsoleLogs([]);
                setPlayVersion((v) => v + 1);
                onToolUsed('web-playground', 'ساحة تجربة HTML/CSS/JS');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>تشغيل</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPlayHtml(DEFAULT_PLAY_HTML);
                setPlayCss(DEFAULT_PLAY_CSS);
                setPlayJs(DEFAULT_PLAY_JS);
                setConsoleLogs([]);
                setPlayVersion((v) => v + 1);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={12}
            dir="ltr"
            value={playTab === 'html' ? playHtml : playTab === 'css' ? playCss : playJs}
            onChange={(e) => {
              const val = e.target.value;
              if (playTab === 'html') setPlayHtml(val);
              else if (playTab === 'css') setPlayCss(val);
              else setPlayJs(val);
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
          />

          <div className="space-y-3">
            <iframe
              key={playVersion}
              ref={iframeRef}
              title="ساحة المعاينة المعزولة"
              sandbox="allow-scripts"
              srcDoc={sandboxSrcDoc}
              className="w-full h-56 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-950"
            />
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-[11px] max-h-28 overflow-y-auto space-y-1">
              <div className="flex items-center justify-between text-slate-500 pb-1 border-b border-slate-200 dark:border-white/[0.05]">
                <span>Console Output</span>
                <button
                  type="button"
                  onClick={() => setConsoleLogs([])}
                  className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  مسح
                </button>
              </div>
              {consoleLogs.length === 0 ? (
                <p className="text-slate-400">لا توجد سجلات console حتى الآن.</p>
              ) : (
                consoleLogs.map((log, i) => (
                  <div
                    key={i}
                    dir="ltr"
                    className={
                      log.level === 'error'
                        ? 'text-rose-500'
                        : log.level === 'warn'
                          ? 'text-amber-500'
                          : 'text-emerald-600 dark:text-emerald-300'
                    }
                  >
                    [{log.level}] {log.text}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // svg-viewer
  const downloadSvg = () => {
    if (!svgCheck.ok) return;
    const blob = new Blob([svgCheck.safeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'graphic.svg';
    link.click();
    URL.revokeObjectURL(link.href);
    onToolUsed('svg-viewer', 'عارض ومحرر SVG');
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 tabular-nums">
          حجم الكود: <strong>{new TextEncoder().encode(svgCode).length}</strong> بايت
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void copy(svgCode, 'svg-copy');
              onToolUsed('svg-viewer', 'عارض SVG');
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 font-semibold cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedKey === 'svg-copy' ? 'تم النسخ' : 'نسخ الكود'}</span>
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] px-3.5 py-1.5 font-bold text-[#111322] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تنزيل SVG</span>
          </button>
        </div>
      </div>

      {!svgCheck.ok && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{svgCheck.error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          rows={12}
          dir="ltr"
          value={svgCode}
          onChange={(e) => setSvgCode(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
        />
        <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#2c334c_1px,transparent_1px)] [background-size:16px_16px] p-4">
          {svgDataUri ? (
            // Render sanitized SVG as an isolated image element so embedded scripts never execute
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={svgDataUri}
              alt="معاينة SVG"
              className="max-h-60 max-w-full object-contain"
            />
          ) : (
            <span className="text-xs text-slate-400">أدخل كود SVG صالح للمعاينة</span>
          )}
        </div>
      </div>
    </section>
  );
}
