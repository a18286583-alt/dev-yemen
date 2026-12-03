'use client';

import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { PanelProps } from './DataFormatsPanels';

const GITIGNORE_PRESETS: Record<
  'nextjs' | 'python' | 'node' | 'flutter' | 'rust' | 'student',
  { label: string; content: string }
> = {
  nextjs: {
    label: 'Next.js / React',
    content: `# Dependencies
node_modules/
.pnp
.pnp.js

# Next.js build & cache
.next/
out/
build/
dist/

# Environment variables
.env
.env.local
.env.*.local

# Logs & OS
npm-debug.log*
.DS_Store
Thumbs.db`,
  },
  python: {
    label: 'Python / AI',
    content: `# Virtual environments
.venv/
venv/
env/

# Bytecode & caches
__pycache__/
*.py[cod]
.pytest_cache/
.mypy_cache/

# Jupyter & Models
.ipynb_checkpoints/
*.ckpt
*.pt
*.safetensors

# Env & OS
.env
.DS_Store`,
  },
  node: {
    label: 'Node.js / TypeScript',
    content: `node_modules/
dist/
build/
coverage/
*.tsbuildinfo
.env
.env.local
logs/
*.log`,
  },
  flutter: {
    label: 'Flutter / Dart',
    content: `.dart_tool/
.packages
build/
.flutter-plugins
.flutter-plugins-dependencies
*.iml
android/.gradle/
ios/Pods/
.DS_Store`,
  },
  rust: {
    label: 'Rust / Cargo',
    content: `/target/
**/*.rs.bk
Cargo.lock
.env`,
  },
  student: {
    label: 'مشروع تخرج شامل',
    content: `node_modules/
.venv/
__pycache__/
.next/
dist/
build/
.env
.env.local
*.log
.vscode/
.idea/
.DS_Store
Thumbs.db`,
  },
};

const GIT_COMMANDS: Array<{ title: string; cmd: string }> = [
  { title: 'إنشاء فرع جديد والانتقال إليه', cmd: 'git checkout -b feature/new-module' },
  { title: 'حفظ التعديلات مؤقتاً (Stash)', cmd: 'git stash push -m "wip-before-pull"' },
  { title: 'التراجع عن آخر Commit مع إبقاء الملفات', cmd: 'git reset --soft HEAD~1' },
  { title: 'عرض آخر 10 تعديلات بشكل مختصر', cmd: 'git log --oneline -n 10 --graph' },
  { title: 'تحديث الفرع من main بأسلوب نظيف', cmd: 'git fetch origin && git rebase origin/main' },
];

export default function WorkflowBonusPanels({ toolId, onToolUsed, onToast }: PanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [gitPreset, setGitPreset] = useState<keyof typeof GITIGNORE_PRESETS>('nextjs');

  // Academic Citations
  const [citeStyle, setCiteStyle] = useState<'ieee' | 'apa' | 'bibtex'>('ieee');
  const [citeAuthor, setCiteAuthor] = useState('أحمد العتيبي');
  const [citeTitle, setCiteTitle] = useState('تصميم تطبيقات الويب التفاعلية الآمنة');
  const [citeYear, setCiteYear] = useState('2026');
  const [citeSource, setCiteSource] = useState('مجلة هندسة البرمجيات العربية');
  const [citeUrl, setCiteUrl] = useState('https://techatlas.example.com/research');

  const copyText = async (text: string, key: string) => {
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

  const downloadGitignore = () => {
    const blob = new Blob([GITIGNORE_PRESETS[gitPreset].content], {
      type: 'text/plain;charset=utf-8',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = '.gitignore';
    link.click();
    URL.revokeObjectURL(link.href);
    onToolUsed('git-helper', 'مولد .gitignore وأوامر Git');
  };

  const formattedCitation = useMemo(() => {
    const author = citeAuthor.trim() || 'مؤلف غير محدد';
    const title = citeTitle.trim() || 'عنوان البحث';
    const year = citeYear.trim() || '2026';
    const source = citeSource.trim() || 'مصدر تقني';
    const url = citeUrl.trim();

    if (citeStyle === 'ieee') {
      return `${author}, "${title}," ${source}, ${year}.${url ? ` [Online]. Available: ${url}` : ''}`;
    }
    if (citeStyle === 'apa') {
      return `${author} (${year}). ${title}. ${source}.${url ? ` ${url}` : ''}`;
    }
    const key = `ref_${year}_${author.split(/\s+/)[0] || 'atlas'}`.replace(/[^\w\u0600-\u06FF]/g, '');
    return `@article{${key},\n  author  = {${author}},\n  title   = {${title}},\n  journal = {${source}},\n  year    = {${year}}${url ? `,\n  url     = {${url}}` : ''}\n}`;
  }, [citeStyle, citeAuthor, citeTitle, citeYear, citeSource, citeUrl]);

  if (toolId === 'git-helper') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(GITIGNORE_PRESETS) as Array<keyof typeof GITIGNORE_PRESETS>).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setGitPreset(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  gitPreset === key
                    ? 'bg-[#8c94ff] text-[#111322] font-bold'
                    : 'bg-slate-100 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
                }`}
              >
                {GITIGNORE_PRESETS[key].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void copyText(GITIGNORE_PRESETS[gitPreset].content, 'gitignore');
                onToolUsed('git-helper', 'مولد .gitignore وأوامر Git');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {copiedKey === 'gitignore' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>نسخ</span>
            </button>
            <button
              type="button"
              onClick={downloadGitignore}
              className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] px-3 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تنزيل .gitignore</span>
            </button>
          </div>
        </div>

        <pre
          dir="ltr"
          className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-4 font-mono text-xs text-slate-800 dark:text-slate-200 overflow-x-auto"
        >
          {GITIGNORE_PRESETS[gitPreset].content}
        </pre>

        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/[0.05]">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
            أوامر Git اليومية السريعة
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {GIT_COMMANDS.map((item, idx) => (
              <div
                key={item.cmd}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
                    {item.title}
                  </p>
                  <code dir="ltr" className="block font-mono text-[11px] text-indigo-600 dark:text-[#8c94ff] truncate">
                    {item.cmd}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void copyText(item.cmd, `git-${idx}`);
                    onToolUsed('git-helper', 'مولد .gitignore وأوامر Git');
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] shrink-0 cursor-pointer"
                >
                  {copiedKey === `git-${idx}` ? 'تم' : 'نسخ'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Academic Citations
  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(['ieee', 'apa', 'bibtex'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setCiteStyle(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase cursor-pointer ${
                citeStyle === s
                  ? 'bg-[#8c94ff] text-[#111322]'
                  : 'bg-slate-100 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            void copyText(formattedCitation, 'cite');
            onToolUsed('academic-citations', 'مولد توثيق المراجع');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3.5 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
        >
          {copiedKey === 'cite' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>نسخ المرجع</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-slate-500 dark:text-slate-400">المؤلف / الباحث</span>
          <input
            type="text"
            value={citeAuthor}
            onChange={(e) => setCiteAuthor(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-slate-900 dark:text-white outline-none"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-500 dark:text-slate-400">سنة النشر</span>
          <input
            type="text"
            dir="ltr"
            value={citeYear}
            onChange={(e) => setCiteYear(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-slate-900 dark:text-white outline-none"
          />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-slate-500 dark:text-slate-400">عنوان الورقة أو المقال</span>
          <input
            type="text"
            value={citeTitle}
            onChange={(e) => setCiteTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-slate-900 dark:text-white outline-none"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-500 dark:text-slate-400">المجلة / المؤتمر / الجهة</span>
          <input
            type="text"
            value={citeSource}
            onChange={(e) => setCiteSource(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-slate-900 dark:text-white outline-none"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-500 dark:text-slate-400">الرابط (اختياري)</span>
          <input
            type="url"
            dir="ltr"
            value={citeUrl}
            onChange={(e) => setCiteUrl(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-slate-900 dark:text-white outline-none"
          />
        </label>
      </div>

      <pre
        dir="ltr"
        className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-4 font-mono text-xs text-emerald-700 dark:text-emerald-300 overflow-x-auto whitespace-pre-wrap"
      >
        {formattedCitation}
      </pre>
    </section>
  );
}
