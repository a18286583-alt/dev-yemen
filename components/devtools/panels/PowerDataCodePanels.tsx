'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  analyzeCodeMetrics,
  computeJsonStructuralDiff,
  convertJsToTsHeuristic,
  convertNumberBases,
  convertUnicodeEscapes,
  extractUrlsAndEmails,
  generateFakeDataset,
  generateJsonSchemaFromSample,
  organizeCodeImports,
  textToSlug,
  validateJsonAgainstSchema,
} from '@/lib/devtools/power-engines';
import type { DevToolId } from '@/lib/devtools/types';
import type { WorkflowPayload } from '@/lib/devtools/workflows';

export interface PowerPanelProps {
  toolId: DevToolId;
  onToolUsed: (toolId: string, label: string) => void;
  onToast: (msg: string) => void;
  workflowInput?: string;
  onSendToWorkflow?: (
    dataType: WorkflowPayload['dataType'],
    content: string,
    label: string
  ) => void;
}

const SAMPLE_JSON_A = `{
  "service": "TechAtlas Hub",
  "version": 3,
  "active": true,
  "owner": {
    "name": "Thabit",
    "email": "dev@techatlas.local"
  },
  "features": ["devtools", "workflows"]
}`;

const SAMPLE_JSON_B = `{
  "service": "TechAtlas Hub",
  "version": 4,
  "active": true,
  "owner": {
    "name": "Thabit",
    "role": "Architect"
  },
  "features": ["devtools", "workflows", "ai-gateway"]
}`;

function JsonTreeNode({ label, value, depth = 0 }: { label: string; value: unknown; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);

  if (value !== null && typeof value === 'object') {
    const entries = Array.isArray(value)
      ? value.map((v, i) => [String(i), v] as const)
      : Object.entries(value as Record<string, unknown>);
    const isArr = Array.isArray(value);
    return (
      <div className="pr-3 border-r border-slate-200 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 py-0.5 text-xs font-mono text-indigo-700 dark:text-[#a8afff] hover:underline cursor-pointer"
        >
          <span>{open ? '▾' : '▸'}</span>
          <span className="font-bold">{label}</span>
          <span className="text-slate-400">
            {isArr ? `[${entries.length}]` : `{${entries.length}}`}
          </span>
        </button>
        {open && (
          <div className="space-y-0.5">
            {entries.map(([k, v]) => (
              <JsonTreeNode key={k} label={k} value={v} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="pr-3 py-0.5 text-xs font-mono flex items-center gap-2">
      <span className="text-slate-500 dark:text-[#838ba7]">{label}:</span>
      <span
        className={
          typeof value === 'string'
            ? 'text-emerald-600 dark:text-emerald-400'
            : typeof value === 'number'
              ? 'text-amber-600 dark:text-amber-300'
              : 'text-cyan-600 dark:text-cyan-300'
        }
      >
        {JSON.stringify(value)}
      </span>
    </div>
  );
}

export default function PowerDataCodePanels({
  toolId,
  onToolUsed,
  onToast,
  workflowInput,
  onSendToWorkflow,
}: PowerPanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 1. JSON Schema / Tree / Diff Studio
  const [schemaTab, setSchemaTab] = useState<'tree' | 'schema' | 'diff'>('tree');
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON_A);
  const [jsonSchema, setJsonSchema] = useState('');
  const [jsonDiffRight, setJsonDiffRight] = useState(SAMPLE_JSON_B);

  // 2. Data Generators & Converters Studio
  const [genTab, setGenTab] = useState<'fake' | 'bases' | 'slug' | 'extract' | 'unicode'>('fake');
  const [fakeKind, setFakeKind] = useState<'users' | 'products' | 'orders' | 'events'>('users');
  const [fakeCount, setFakeCount] = useState(5);
  const [fakeFormat, setFakeFormat] = useState<'json' | 'csv'>('json');
  const [baseInput, setBaseInput] = useState('255');
  const [fromBase, setFromBase] = useState<2 | 8 | 10 | 16>(10);
  const [slugInput, setSlugInput] = useState('أطلس التقنية — Atlas Developer Hub 2026!');
  const [extractInput, setExtractInput] = useState(
    'Contact admin@example.org or visit https://example.com/docs from 203.0.113.10 and support@atlas.dev'
  );
  const [unicodeInput, setUnicodeInput] = useState('مرحباً Atlas 🚀');
  const [unicodeMode, setUnicodeMode] = useState<'escape' | 'unescape'>('escape');

  // 3. Code Metrics / Imports / JS->TS Studio
  const [codeTab, setCodeTab] = useState<'metrics' | 'imports' | 'jsts'>('metrics');
  const [codeInput, setCodeInput] = useState(`import { z } from 'zod';
import React from 'react';
import { useState } from 'react';

// TODO: add strict validation
export function processOrder(order, discount) {
  if (!order) return null;
  if (discount > 0 && order.total > 100) {
    return order.total - discount;
  }
  return order.total;
}`);

  // 4. Algorithm Visualizer
  const [algoName, setAlgoName] = useState<'bubble' | 'insertion' | 'binary'>('bubble');
  const [algoArray, setAlgoArray] = useState<number[]>([42, 18, 75, 11, 56, 29, 88, 34]);
  const [searchTarget, setSearchTarget] = useState(56);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!workflowInput) return;
    const timer = window.setTimeout(() => {
      if (toolId === 'json-schema-tree') {
        setJsonInput(workflowInput);
      } else if (toolId === 'data-generators') {
        setExtractInput(workflowInput);
      } else if (toolId === 'code-metrics-ast') {
        setCodeInput(workflowInput);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [workflowInput, toolId]);

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    onToast('تم النسخ للحافظة.');
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  // JSON Studio computations
  const parsedTree = useMemo(() => {
    try {
      return { ok: true as const, data: JSON.parse(jsonInput) };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [jsonInput]);

  const schemaValidation = useMemo(() => {
    if (!jsonSchema.trim()) return null;
    return validateJsonAgainstSchema(jsonInput, jsonSchema);
  }, [jsonInput, jsonSchema]);

  const diffResult = useMemo(
    () => computeJsonStructuralDiff(jsonInput, jsonDiffRight),
    [jsonInput, jsonDiffRight]
  );

  // Data generators computations
  const fakeOutput = useMemo(() => {
    const rows = generateFakeDataset(fakeKind, fakeCount);
    if (fakeFormat === 'json') return JSON.stringify(rows, null, 2);
    const headers = Object.keys(rows[0] || {});
    const lines = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(',')),
    ];
    return lines.join('\n');
  }, [fakeKind, fakeCount, fakeFormat]);

  const baseResult = useMemo(() => convertNumberBases(baseInput, fromBase), [baseInput, fromBase]);
  const slugOutput = useMemo(() => textToSlug(slugInput), [slugInput]);
  const extracted = useMemo(() => extractUrlsAndEmails(extractInput), [extractInput]);
  const unicodeOutput = useMemo(
    () => convertUnicodeEscapes(unicodeInput, unicodeMode),
    [unicodeInput, unicodeMode]
  );

  // Code studio computations
  const codeMetrics = useMemo(() => analyzeCodeMetrics(codeInput), [codeInput]);
  const organizedImports = useMemo(() => organizeCodeImports(codeInput), [codeInput]);
  const tsConverted = useMemo(() => convertJsToTsHeuristic(codeInput), [codeInput]);

  // Algorithm visualizer frames
  const algoFrames = useMemo(() => {
    type Frame = { arr: number[]; active: number[]; note: string; comps: number; swaps: number };
    const frames: Frame[] = [];
    if (algoName === 'bubble') {
      const a = [...algoArray];
      let comps = 0;
      let swaps = 0;
      frames.push({ arr: [...a], active: [], note: 'الحالة الابتدائية قبل الفرز', comps, swaps });
      for (let i = 0; i < a.length; i += 1) {
        for (let j = 0; j < a.length - i - 1; j += 1) {
          comps += 1;
          frames.push({
            arr: [...a],
            active: [j, j + 1],
            note: `مقارنة ${a[j]} مع ${a[j + 1]}`,
            comps,
            swaps,
          });
          if (a[j] > a[j + 1]) {
            [a[j], a[j + 1]] = [a[j + 1], a[j]];
            swaps += 1;
            frames.push({
              arr: [...a],
              active: [j, j + 1],
              note: `تبديل ${a[j + 1]} و ${a[j]}`,
              comps,
              swaps,
            });
          }
        }
      }
      frames.push({ arr: [...a], active: [], note: 'اكتمل الفرز بنجاح', comps, swaps });
      return frames;
    }

    if (algoName === 'insertion') {
      const a = [...algoArray];
      let comps = 0;
      let swaps = 0;
      frames.push({ arr: [...a], active: [], note: 'الحالة الابتدائية لفرز الإدراج Insertion Sort', comps, swaps });
      for (let i = 1; i < a.length; i += 1) {
        const key = a[i];
        let j = i - 1;
        while (j >= 0 && a[j] > key) {
          comps += 1;
          a[j + 1] = a[j];
          swaps += 1;
          frames.push({
            arr: [...a],
            active: [j, j + 1],
            note: `إزاحة ${a[j]} لليمين لإدراج ${key}`,
            comps,
            swaps,
          });
          j -= 1;
        }
        a[j + 1] = key;
        frames.push({
          arr: [...a],
          active: [j + 1],
          note: `تثبيت ${key} في الموضع ${j + 1}`,
          comps,
          swaps,
        });
      }
      frames.push({ arr: [...a], active: [], note: 'اكتمل فرز الإدراج', comps, swaps });
      return frames;
    }

    // Binary search over sorted array
    const sorted = [...algoArray].sort((x, y) => x - y);
    let lo = 0;
    let hi = sorted.length - 1;
    let comps = 0;
    frames.push({
      arr: sorted,
      active: [lo, hi],
      note: `ترتيب المصفوفة والبحث عن ${searchTarget}`,
      comps,
      swaps: 0,
    });
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      comps += 1;
      frames.push({
        arr: sorted,
        active: [mid],
        note: `فحص المنتصف index=${mid} (القيمة ${sorted[mid]})`,
        comps,
        swaps: 0,
      });
      if (sorted[mid] === searchTarget) {
        frames.push({
          arr: sorted,
          active: [mid],
          note: `تم العثور على ${searchTarget} عند الفهرس ${mid}`,
          comps,
          swaps: 0,
        });
        return frames;
      }
      if (sorted[mid] < searchTarget) lo = mid + 1;
      else hi = mid - 1;
    }
    frames.push({
      arr: sorted,
      active: [],
      note: `القيمة ${searchTarget} غير موجودة في المصفوفة`,
      comps,
      swaps: 0,
    });
    return frames;
  }, [algoName, algoArray, searchTarget]);

  const safeStepIdx = Math.min(stepIdx, Math.max(0, algoFrames.length - 1));
  const currentFrame = algoFrames[safeStepIdx] || algoFrames[0];

  useEffect(() => {
    if (!isPlaying) return;
    if (safeStepIdx >= algoFrames.length - 1) {
      const stopTimer = window.setTimeout(() => setIsPlaying(false), 0);
      return () => window.clearTimeout(stopTimer);
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, algoFrames.length - 1));
    }, 450);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStepIdx, algoFrames.length]);

  if (toolId === 'json-schema-tree') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'tree' as const, label: 'مستكشف الشجرة Tree' },
              { id: 'schema' as const, label: 'توليد وفحص JSON Schema' },
              { id: 'diff' as const, label: 'مقارنة JSON البنيوية Diff' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSchemaTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  schemaTab === tab.id
                    ? 'bg-[#8c94ff] text-[#111322] font-bold'
                    : 'bg-slate-100 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {onSendToWorkflow && parsedTree.ok && (
            <button
              type="button"
              onClick={() => onSendToWorkflow('json', jsonInput, 'JSON Schema Studio')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/40 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>إرسال لمساحة العمل</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                بيانات JSON الأساسية
              </h3>
              <button
                type="button"
                onClick={() => {
                  const res = generateJsonSchemaFromSample(jsonInput);
                  if (res.ok && res.schema) {
                    setJsonSchema(res.schema);
                    setSchemaTab('schema');
                    onToolUsed('json-schema-tree', 'مستكشف ومخطط JSON');
                  } else {
                    onToast(res.error || 'تعذر توليد Schema');
                  }
                }}
                className="rounded-lg bg-[#8c94ff] px-3 py-1 text-[11px] font-bold text-[#111322] cursor-pointer"
              >
                توليد JSON Schema
              </button>
            </div>
            <textarea
              dir="ltr"
              rows={13}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
            />
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
            {schemaTab === 'tree' && (
              <>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  الشجرة التفاعلية JSON Tree
                </h3>
                {!parsedTree.ok ? (
                  <p className="text-xs text-rose-500 font-mono">{parsedTree.error}</p>
                ) : (
                  <div
                    dir="ltr"
                    className="max-h-[300px] overflow-auto rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3"
                  >
                    <JsonTreeNode label="root" value={parsedTree.data} />
                  </div>
                )}
              </>
            )}

            {schemaTab === 'schema' && (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    JSON Schema (2020-12) والتحقق
                  </h3>
                  {jsonSchema && (
                    <button
                      type="button"
                      onClick={() => copyText('schema', jsonSchema)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                    >
                      {copiedKey === 'schema' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>نسخ</span>
                    </button>
                  )}
                </div>
                <textarea
                  dir="ltr"
                  rows={9}
                  value={jsonSchema}
                  onChange={(e) => setJsonSchema(e.target.value)}
                  placeholder="اضغط (توليد JSON Schema) أو الصق Schema جاهز للتحقق من البيانات..."
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
                />
                {schemaValidation && (
                  <div
                    className={`rounded-lg border p-2.5 text-xs ${
                      schemaValidation.valid
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {schemaValidation.valid ? (
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 className="w-4 h-4" />
                        البيانات تطابق المخطط Schema بنجاح.
                      </span>
                    ) : (
                      <ul className="space-y-1 font-mono text-[11px]" dir="ltr">
                        {schemaValidation.errors.map((err, i) => (
                          <li key={i}>• {err}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </>
            )}

            {schemaTab === 'diff' && (
              <>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  ملف JSON الثاني للمقارنة البنيوية
                </h3>
                <textarea
                  dir="ltr"
                  rows={6}
                  value={jsonDiffRight}
                  onChange={(e) => setJsonDiffRight(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
                />
                <div className="space-y-1.5 max-h-40 overflow-auto">
                  {!diffResult.ok ? (
                    <p className="text-xs text-rose-500">{diffResult.error}</p>
                  ) : diffResult.entries.length === 0 ? (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      البنيتان متطابقتان تماماً.
                    </p>
                  ) : (
                    diffResult.entries.map((entry, idx) => (
                      <div
                        key={idx}
                        dir="ltr"
                        className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-[11px] flex flex-wrap items-center gap-2"
                      >
                        <span
                          className={`font-bold uppercase ${
                            entry.kind === 'added'
                              ? 'text-emerald-500'
                              : entry.kind === 'removed'
                                ? 'text-rose-500'
                                : 'text-amber-500'
                          }`}
                        >
                          {entry.kind}
                        </span>
                        <span className="text-slate-700 dark:text-slate-200">{entry.path}</span>
                        {entry.left !== undefined && (
                          <span className="text-rose-400">-{entry.left}</span>
                        )}
                        {entry.right !== undefined && (
                          <span className="text-emerald-400">+{entry.right}</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    );
  }

  if (toolId === 'data-generators') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          {[
            { id: 'fake' as const, label: 'مولد بيانات Fake Data' },
            { id: 'bases' as const, label: 'محول أنظمة العد Bin/Oct/Dec/Hex' },
            { id: 'slug' as const, label: 'توليد Slug للروابط' },
            { id: 'extract' as const, label: 'استخراج الروابط والإيميلات وIP' },
            { id: 'unicode' as const, label: 'محول Unicode \\uXXXX' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGenTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                genTab === tab.id
                  ? 'bg-[#8c94ff] text-[#111322] font-bold'
                  : 'bg-slate-100 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {genTab === 'fake' && (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={fakeKind}
                onChange={(e) => setFakeKind(e.target.value as typeof fakeKind)}
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="users">مستخدمون (Users)</option>
                <option value="products">منتجات (Products)</option>
                <option value="orders">طلبات (Orders)</option>
                <option value="events">أحداث نظام (Events)</option>
              </select>

              <input
                type="number"
                min={1}
                max={100}
                value={fakeCount}
                onChange={(e) => setFakeCount(Number(e.target.value) || 5)}
                className="w-24 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
              />

              <select
                value={fakeFormat}
                onChange={(e) => setFakeFormat(e.target.value as 'json' | 'csv')}
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="json">JSON</option>
                <option value="csv">CSV</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  copyText('fake', fakeOutput);
                  onToolUsed('data-generators', 'مولد البيانات الاختبارية');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3 py-2 text-xs font-bold text-[#111322] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ البيانات</span>
              </button>

              {onSendToWorkflow && (
                <button
                  type="button"
                  onClick={() =>
                    onSendToWorkflow(fakeFormat === 'csv' ? 'csv' : 'json', fakeOutput, 'Fake Data')
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/40 px-3 py-2 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال لمساحة العمل</span>
                </button>
              )}
            </div>

            <pre
              dir="ltr"
              className="max-h-72 overflow-auto rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-800 dark:text-slate-100"
            >
              {fakeOutput}
            </pre>
          </section>
        )}

        {genTab === 'bases' && (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                dir="ltr"
                type="text"
                value={baseInput}
                onChange={(e) => {
                  setBaseInput(e.target.value);
                  onToolUsed('data-generators', 'محول الأنظمة العددية');
                }}
                className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-sm text-slate-900 dark:text-white outline-none"
              />
              <select
                value={fromBase}
                onChange={(e) => setFromBase(Number(e.target.value) as 2 | 8 | 10 | 16)}
                className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value={10}>عشري (Base 10)</option>
                <option value={2}>ثنائي (Base 2)</option>
                <option value={8}>ثماني (Base 8)</option>
                <option value={16}>ست عشري (Base 16)</option>
              </select>
            </div>
            {!baseResult.ok ? (
              <p className="text-xs text-rose-500">{baseResult.error}</p>
            ) : (
              <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
                {[
                  { label: 'Binary (2)', val: baseResult.bin },
                  { label: 'Octal (8)', val: baseResult.oct },
                  { label: 'Decimal (10)', val: baseResult.dec },
                  { label: 'Hex (16)', val: baseResult.hex },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3"
                  >
                    <p className="text-[11px] text-slate-400">{item.label}</p>
                    <p className="mt-1 font-bold text-slate-900 dark:text-white break-all">{item.val}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {genTab === 'slug' && (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
            <input
              type="text"
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2.5 text-sm text-slate-900 dark:text-white outline-none"
            />
            <div dir="ltr" className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs">
              <span className="text-indigo-600 dark:text-[#8c94ff] break-all">{slugOutput || '-'}</span>
              <button
                type="button"
                onClick={() => copyText('slug', slugOutput)}
                className="rounded-lg bg-[#8c94ff] px-3 py-1 text-[11px] font-bold text-[#111322] cursor-pointer"
              >
                نسخ
              </button>
            </div>
          </section>
        )}

        {genTab === 'extract' && (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
            <textarea
              rows={5}
              value={extractInput}
              onChange={(e) => setExtractInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 text-xs text-slate-900 dark:text-white outline-none"
            />
            <div dir="ltr" className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3">
                <p className="font-sans font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  URLs ({extracted.urls.length})
                </p>
                {extracted.urls.map((u) => (
                  <p key={u} className="truncate text-cyan-600 dark:text-cyan-400">{u}</p>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3">
                <p className="font-sans font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  Emails ({extracted.emails.length})
                </p>
                {extracted.emails.map((em) => (
                  <p key={em} className="truncate text-emerald-600 dark:text-emerald-400">{em}</p>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3">
                <p className="font-sans font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  IPv4 ({extracted.ipv4s.length})
                </p>
                {extracted.ipv4s.map((ip) => (
                  <p key={ip} className="truncate text-amber-600 dark:text-amber-300">{ip}</p>
                ))}
              </div>
            </div>
          </section>
        )}

        {genTab === 'unicode' && (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUnicodeMode('escape')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  unicodeMode === 'escape' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'
                }`}
              >
                تحويل إلى \uXXXX
              </button>
              <button
                type="button"
                onClick={() => setUnicodeMode('unescape')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  unicodeMode === 'unescape' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'
                }`}
              >
                فك ترميز \uXXXX
              </button>
            </div>
            <textarea
              rows={4}
              value={unicodeInput}
              onChange={(e) => setUnicodeInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
            />
            <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs whitespace-pre-wrap">
              {unicodeOutput}
            </pre>
          </section>
        )}
      </div>
    );
  }

  if (toolId === 'code-metrics-ast') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'metrics' as const, label: 'مقاييس وتعقيد الكود' },
              { id: 'imports' as const, label: 'تنظيم وإزالة تكرار Imports' },
              { id: 'jsts' as const, label: 'تحويل أولي JS → TypeScript' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCodeTab(tab.id);
                  onToolUsed('code-metrics-ast', 'تحليل الكود');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  codeTab === tab.id
                    ? 'bg-[#8c94ff] text-[#111322] font-bold'
                    : 'bg-slate-100 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {onSendToWorkflow && (
            <button
              type="button"
              onClick={() =>
                onSendToWorkflow(
                  'text',
                  codeTab === 'imports' ? organizedImports : codeTab === 'jsts' ? tsConverted : codeInput,
                  'Code Metrics Studio'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/40 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>إرسال لمساحة العمل</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">الكود المصدر</h3>
            <textarea
              dir="ltr"
              rows={13}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
            />
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
            {codeTab === 'metrics' ? (
              <>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  التحليل الساكن والمقاييس التقديرية
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  {[
                    { label: 'إجمالي الأسطر', val: codeMetrics.totalLines },
                    { label: 'أسطر فعالة', val: codeMetrics.nonEmptyLines },
                    { label: 'التعليقات', val: codeMetrics.commentLines },
                    { label: 'عدد الدوال', val: codeMetrics.functionsCount },
                    { label: 'عبارات Import', val: codeMetrics.importsCount },
                    { label: 'التعقيد الدوري التقريبي', val: codeMetrics.cyclomaticApprox },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-3"
                    >
                      <p className="text-[11px] text-slate-500 dark:text-[#838ba7]">{m.label}</p>
                      <p className="mt-1 text-base font-bold text-indigo-600 dark:text-[#8c94ff] tabular-nums">
                        {m.val}
                      </p>
                    </div>
                  ))}
                </div>
                {codeMetrics.todos.length > 0 && (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs space-y-1">
                    <p className="font-bold text-amber-700 dark:text-amber-300">
                      ملاحظات TODO / FIXME المكتشفة ({codeMetrics.todos.length})
                    </p>
                    {codeMetrics.todos.map((t, i) => (
                      <p key={i} dir="ltr" className="font-mono text-[11px] text-amber-900 dark:text-amber-100">
                        {t}
                      </p>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {codeTab === 'imports' ? 'الكود بعد فرز وتنقية Imports' : 'تحويل استرشادي إلى TypeScript'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyText('codeout', codeTab === 'imports' ? organizedImports : tsConverted)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] px-3 py-1 text-[11px] font-bold text-[#111322] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ</span>
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="max-h-[290px] overflow-auto rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs"
                >
                  {codeTab === 'imports' ? organizedImports : tsConverted}
                </pre>
              </>
            )}
          </section>
        </div>
      </div>
    );
  }

  // Default: algorithm-visualizer
  const maxVal = Math.max(...currentFrame.arr, 1);

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={algoName}
              onChange={(e) => {
                setAlgoName(e.target.value as typeof algoName);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
            >
              <option value="bubble">Bubble Sort (فرز الفقاعة)</option>
              <option value="insertion">Insertion Sort (فرز الإدراج)</option>
              <option value="binary">Binary Search (البحث الثنائي)</option>
            </select>

            {algoName === 'binary' && (
              <label className="inline-flex items-center gap-1.5 text-xs">
                <span>الهدف:</span>
                <input
                  type="number"
                  value={searchTarget}
                  onChange={(e) => {
                    setSearchTarget(Number(e.target.value) || 0);
                    setStepIdx(0);
                  }}
                  className="w-20 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-xs"
                />
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (safeStepIdx >= algoFrames.length - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
                onToolUsed('algorithm-visualizer', 'محاكي الخوارزميات');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'إيقاف مؤقت' : 'تشغيل المحاكاة'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.min(s + 1, algoFrames.length - 1));
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.08] px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              خطوة تالية
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = Array.from({ length: 8 }, () => Math.floor(Math.random() * 85) + 10);
                setAlgoArray(next);
                setSearchTarget(next[3]);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>مصفوفة عشوائية</span>
            </button>
          </div>
        </div>

        <div className="h-52 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-4 flex items-end justify-center gap-2 sm:gap-3">
          {currentFrame.arr.map((val, idx) => {
            const isActive = currentFrame.active.includes(idx);
            const heightPct = Math.max(14, Math.round((val / maxVal) * 100));
            return (
              <div key={idx} className="flex-1 max-w-14 flex flex-col items-center justify-end h-full gap-1">
                <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  {val}
                </span>
                <div
                  className={`w-full rounded-t-lg transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-t from-amber-500 to-rose-400'
                      : 'bg-gradient-to-t from-indigo-600 to-[#8c94ff]'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
                <span className="font-mono text-[10px] text-slate-400">[{idx}]</span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-indigo-600 dark:text-[#8c94ff] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {currentFrame.note}
          </span>
          <span className="font-mono text-slate-500 dark:text-[#838ba7] tabular-nums">
            الخطوة {safeStepIdx + 1}/{algoFrames.length} · المقارنات: {currentFrame.comps} · التبديلات: {currentFrame.swaps}
          </span>
        </div>
      </section>
    </div>
  );
}
