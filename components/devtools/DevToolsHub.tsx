'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpLeft,
  Bot,
  Braces,
  CheckCircle2,
  Code2,
  Compass,
  Container,
  Database,
  Download,
  Gauge,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Network,
  Palette,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Trash2,
  Upload,
  Workflow,
  Wrench,
} from 'lucide-react';
import DevToolIcon from '@/components/DevToolIcon';
import { triggerWaveFromEvent } from '@/components/WaveRipple';
import {
  DEV_TOOL_CATEGORIES,
  DEV_TOOLS_REGISTRY,
  getCategoryMeta,
  getToolBySlug,
  searchDevTools,
} from '@/lib/devtools/registry';
import {
  loadSavedWorkflows,
  PRESET_WORKFLOWS,
  saveWorkflowsList,
  type SavedWorkflow,
} from '@/lib/devtools/workflows';
import type { DevToolCategoryId, DevToolDefinition, DevToolId } from '@/lib/devtools/types';

interface DevToolsHubProps {
  favoriteToolIds: string[];
  recentToolIds?: string[];
  usedToolIdsToday: string[];
  toolUsageCounts?: Record<string, number>;
  onToggleFavorite: (toolId: string) => void;
  onOpenTool: (toolId: DevToolId) => void;
  standaloneMode?: boolean;
}

const SEARCH_SUGGESTIONS = ['JSON', 'Regex', 'SQL', 'APK', 'SSL', 'Docker', 'AES', 'AI', 'QR'];

function CategoryIcon({ id, className }: { id: DevToolCategoryId; className?: string }) {
  switch (id) {
    case 'data-formats':
      return <Braces className={className} />;
    case 'code-editors':
      return <Code2 className={className} />;
    case 'api-network':
      return <Network className={className} />;
    case 'databases':
      return <Database className={className} />;
    case 'design-ui':
      return <Palette className={className} />;
    case 'media-files':
      return <ImageIcon className={className} />;
    case 'security-auth':
      return <ShieldCheck className={className} />;
    case 'git-devops':
      return <Container className={className} />;
    case 'android-mobile':
      return <Smartphone className={className} />;
    case 'performance-seo':
      return <Gauge className={className} />;
    case 'ai-assistant':
      return <Bot className={className} />;
    case 'architecture-creative':
      return <Compass className={className} />;
  }
}

export default function DevToolsHub({
  favoriteToolIds,
  usedToolIdsToday,
  toolUsageCounts = {},
  onToggleFavorite,
  onOpenTool,
  standaloneMode = false,
}: DevToolsHubProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'favorites' | 'workflows' | DevToolCategoryId>('all');
  const [workflows, setWorkflows] = useState<SavedWorkflow[]>(PRESET_WORKFLOWS);
  const [newWfName, setNewWfName] = useState('');
  const [newWfStep1, setNewWfStep1] = useState<DevToolId>('json-formatter');
  const [newWfStep2, setNewWfStep2] = useState<DevToolId>('json-schema-tree');
  const [newWfStep3, setNewWfStep3] = useState<DevToolId>('json-to-ts');
  const [wfNotice, setWfNotice] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setWorkflows(loadSavedWorkflows());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredTools = useMemo(() => {
    if (category === 'workflows') return [];
    if (category === 'favorites') {
      return searchDevTools(query, 'all').filter((t) => favoriteToolIds.includes(t.id));
    }
    return searchDevTools(query, category);
  }, [query, category, favoriteToolIds]);

  const statusBadge = (tool: DevToolDefinition) => {
    switch (tool.status) {
      case 'ready':
        return {
          label: tool.featured ? 'مميز' : 'جاهز',
          cls: tool.featured
            ? 'bg-indigo-500/15 text-indigo-700 dark:text-[#a8afff]'
            : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400',
        };
      case 'beta':
        return {
          label: 'Beta',
          cls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
        };
      case 'server-required':
        return {
          label: 'خادم',
          cls: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
        };
      case 'external-required':
        return {
          label: 'API',
          cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
        };
      case 'coming-soon':
        return {
          label: 'قريباً',
          cls: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
        };
    }
  };

  const executionTag = (mode: DevToolDefinition['executionMode']) => {
    switch (mode) {
      case 'browser-local':
        return 'محلي بالمتصفح';
      case 'sandbox':
        return 'Sandbox';
      case 'backend':
        return 'خادم محمي';
      case 'external-api':
        return 'API خارجي';
    }
  };

  const handleCreateWorkflow = () => {
    const cleanName = newWfName.trim();
    if (!cleanName) return;
    const steps = Array.from(new Set<DevToolId>([newWfStep1, newWfStep2, newWfStep3]));
    const nextItem: SavedWorkflow = {
      id: `wf-custom-${Date.now()}`,
      name: cleanName,
      description: steps.map((id) => getToolBySlug(id)?.shortTitleAr || id).join(' ← '),
      steps,
      createdAt: Date.now(),
    };
    const nextList = [nextItem, ...workflows];
    setWorkflows(nextList);
    saveWorkflowsList(nextList);
    setNewWfName('');
    setWfNotice('تم حفظ مسار العمل الجديد محلياً.');
  };

  const handleDeleteWorkflow = (id: string) => {
    const nextList = workflows.filter((w) => w.id !== id);
    const finalList = nextList.length > 0 ? nextList : PRESET_WORKFLOWS;
    setWorkflows(finalList);
    saveWorkflowsList(finalList);
    setWfNotice('تم تحديث قائمة مسارات العمل.');
  };

  const handleExportWorkflows = () => {
    const blob = new Blob([JSON.stringify(workflows, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'techatlas-workflows.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportWorkflows = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]')) as SavedWorkflow[];
        if (!Array.isArray(parsed) || parsed.length === 0) {
          setWfNotice('ملف الاستيراد لا يحتوي على مسارات صالحة.');
          return;
        }
        const valid = parsed.filter(
          (item) => item && typeof item.name === 'string' && Array.isArray(item.steps) && item.steps.length > 0
        );
        if (valid.length === 0) {
          setWfNotice('تعذر قراءة خطوات المسارات من الملف.');
          return;
        }
        const merged = [...valid, ...workflows].slice(0, 30);
        setWorkflows(merged);
        saveWorkflowsList(merged);
        setWfNotice(`تم استيراد ${valid.length} مسار عمل بنجاح.`);
      } catch {
        setWfNotice('ملف JSON غير صالح.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const renderToolSquare = (tool: DevToolDefinition) => {
    const isFav = favoriteToolIds.includes(tool.id);
    const isUsed = usedToolIdsToday.includes(tool.id);
    const usageCount = toolUsageCounts[tool.id] || 0;
    const catMeta = getCategoryMeta(tool.category);
    const badge = statusBadge(tool);

    return (
      <article
        key={tool.id}
        data-wave-container="true"
        className="relative group flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-[#1a1f30]/85 backdrop-blur-md p-3 sm:p-4 transition-all hover:border-[#8c94ff]/70 hover:-translate-y-0.5 hover:shadow-md"
      >
        <div>
          <div className="flex items-start justify-between gap-1.5">
            <div
              className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${
                catMeta?.accentGradient || 'from-indigo-500/20 to-sky-500/20'
              } border border-slate-200/80 dark:border-white/[0.08] text-indigo-700 dark:text-white shadow-xs`}
            >
              <DevToolIcon id={tool.id} className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </div>

            <div className="flex items-center gap-1">
              <span className={`rounded-md px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold ${badge.cls}`}>
                {badge.label}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  triggerWaveFromEvent(e, {
                    inkColor: !isFav ? '#fbbf24' : '#8c94ff',
                  });
                  onToggleFavorite(tool.id);
                }}
                className={`p-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                  isFav ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'
                }`}
                title={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              >
                <Star className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFav ? 'fill-amber-400' : ''}`} />
              </button>
            </div>
          </div>

          <div className="mt-2.5 sm:mt-3 min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
              {tool.shortTitleAr || tool.titleAr}
            </h3>
            <p
              dir="ltr"
              className="text-[10px] font-mono text-slate-400 dark:text-[#7c849f] truncate mt-0.5"
            >
              {tool.titleEn}
            </p>
          </div>

          <p className="mt-1.5 text-[11px] sm:text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
            {tool.description}
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-[#838ba7] min-w-0 truncate">
            <span className="truncate">{executionTag(tool.executionMode)}</span>
            {usageCount > 0 && <span className="tabular-nums shrink-0">· {usageCount}×</span>}
            {isUsed && <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />}
          </div>

          {standaloneMode ? (
            <Link
              href={`/devtools/${tool.slug}`}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 dark:bg-[#25293e] px-2 py-1 text-[11px] font-bold text-indigo-700 dark:text-[#a8afff] hover:bg-indigo-100 dark:hover:bg-[#2e344e] shrink-0 whitespace-nowrap"
            >
              <span>فتح</span>
              <ArrowUpLeft className="w-3 h-3" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onOpenTool(tool.id)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 dark:bg-[#25293e] px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:text-[#a8afff] hover:bg-indigo-100 dark:hover:bg-[#2e344e] shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span>تشغيل</span>
              <ArrowUpLeft className="w-3 h-3" />
            </button>
          )}
        </div>
      </article>
    );
  };

  const activeCategoryMeta =
    category !== 'all' && category !== 'favorites' && category !== 'workflows'
      ? getCategoryMeta(category)
      : null;

  return (
    <div className="space-y-4 pb-12">
      {/* Unified Search + Suggestions + Category Filter Header */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#181c2c]/80 backdrop-blur-xl p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8c94ff] to-cyan-500 text-[#111322] shadow-sm">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                أدوات المطور ({DEV_TOOLS_REGISTRY.length})
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-[#8690ab] line-clamp-1">
                {activeCategoryMeta
                  ? `${activeCategoryMeta.label} — ${activeCategoryMeta.description}`
                  : 'اختر أداة أو ابحث بالاسم للبدء فوراً في المتصفح.'}
              </p>
            </div>
          </div>

          <span className="text-[11px] text-slate-500 dark:text-[#838ba7] tabular-nums">
            المعروض:{' '}
            <strong className="text-slate-900 dark:text-white">{filteredTools.length}</strong>
          </span>
        </div>

        {/* Search Input */}
        <label className="relative flex items-center gap-2.5 rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/90 dark:bg-[#121522] px-3.5 h-11 focus-within:border-[#8c94ff] transition-colors">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (category === 'workflows') setCategory('all');
            }}
            placeholder="ابحث عن أداة (JSON، Regex، SQL، APK، SSL، AES، Docker...)"
            className="w-full bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
            >
              مسح
            </button>
          )}
        </label>

        {/* Quick Search Suggestions */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-[11px]">
          <span className="text-slate-500 dark:text-[#838ba7] shrink-0">اقتراحات:</span>
          {SEARCH_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term);
                if (category === 'workflows') setCategory('all');
              }}
              className="shrink-0 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-1 font-mono text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Compact Horizontal Category Strip (Replaces Tall Sidebar) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-200/70 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === 'all'
                ? 'bg-[#8c94ff] text-[#111322] font-bold'
                : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>الكل ({DEV_TOOLS_REGISTRY.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setCategory('favorites')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === 'favorites'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08]'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>المفضلة ({favoriteToolIds.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setCategory('workflows')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === 'workflows'
                ? 'bg-cyan-400 text-slate-950 font-bold'
                : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08]'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            <span>المسارات ({workflows.length})</span>
          </button>

          {DEV_TOOL_CATEGORIES.map((cat) => {
            const count = DEV_TOOLS_REGISTRY.filter((t) => t.category === cat.id).length;
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white dark:bg-[#25293e] dark:text-[#a8afff] font-bold'
                    : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08]'
                }`}
              >
                <CategoryIcon id={cat.id} className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
                <span className="tabular-nums text-[10px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {category === 'workflows' ? (
        <section className="rounded-3xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-500" />
                <span>مسارات العمل المترابطة (Workflow Pipelines)</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#838ba7] mt-1">
                سلسلة أدوات تنقل مخرجاتك عبر مساحة العمل المشتركة، مع حفظ وتصدير واستيراد محلي بصيغة JSON.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportWorkflows}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير JSON</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>استيراد JSON</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportWorkflows}
                className="hidden"
              />
            </div>
          </div>

          {wfNotice && (
            <p className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-[#a8afff]">
              {wfNotice}
            </p>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-4 space-y-3">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              إنشاء مسار عمل مخصص (3 خطوات)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <input
                type="text"
                value={newWfName}
                onChange={(e) => setNewWfName(e.target.value)}
                placeholder="اسم المسار (مثلاً: تدقيق API)"
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
              />
              {[
                { val: newWfStep1, set: setNewWfStep1 },
                { val: newWfStep2, set: setNewWfStep2 },
                { val: newWfStep3, set: setNewWfStep3 },
              ].map((sel, idx) => (
                <select
                  key={idx}
                  value={sel.val}
                  onChange={(e) => sel.set(e.target.value as DevToolId)}
                  className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] px-2.5 py-2 text-xs text-slate-900 dark:text-white outline-none"
                >
                  {DEV_TOOLS_REGISTRY.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.shortTitleAr}
                    </option>
                  ))}
                </select>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCreateWorkflow}
              disabled={!newWfName.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] disabled:opacity-50 px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>حفظ المسار</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {workflows.map((wf) => (
              <article
                key={wf.id}
                className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#151928] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{wf.name}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-[#838ba7] mt-0.5">
                      {wf.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteWorkflow(wf.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                    title="حذف المسار"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {wf.steps.map((stepId, idx) => {
                    const t = getToolBySlug(stepId);
                    if (!t) return null;
                    return standaloneMode ? (
                      <Link
                        key={`${wf.id}-${stepId}-${idx}`}
                        href={`/devtools/${t.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:text-[#8c94ff] hover:border-[#8c94ff]"
                      >
                        <span>
                          {idx + 1}. {t.shortTitleAr}
                        </span>
                      </Link>
                    ) : (
                      <button
                        key={`${wf.id}-${stepId}-${idx}`}
                        type="button"
                        onClick={() => onOpenTool(t.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:text-[#8c94ff] hover:border-[#8c94ff] cursor-pointer"
                      >
                        <span>
                          {idx + 1}. {t.shortTitleAr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : filteredTools.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-300 dark:border-white/[0.1] bg-white dark:bg-[#1c2030] p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            لا توجد أدوات مطابقة لبحثك الحالي.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="rounded-xl bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
          >
            عرض جميع الأدوات
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3.5">
          {filteredTools.map(renderToolSquare)}
        </section>
      )}
    </div>
  );
}
