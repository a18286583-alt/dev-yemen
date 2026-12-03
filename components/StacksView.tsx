'use client';

import { useState } from 'react';
import {
  Boxes,
  Plus,
  Download,
  Copy,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  GripVertical,
  PackageOpen,
  X,
  Globe,
  Lock,
} from 'lucide-react';
import { formatBytesFromMB, sanitizeFileName } from '@/lib/format';
import {
  buildStackExport,
  buildStackZipBlob,
  getOrderedStackItems,
} from '@/lib/stack-builder';
import type {
  AtlasItem,
  ItemVisibility,
  StackExportTab,
  StackTargetOs,
  StackTheme,
  TechStack,
  UserPublic,
} from '@/lib/types';

interface StacksViewProps {
  stacks: TechStack[];
  items: AtlasItem[];
  currentUser: UserPublic | null;
  editingStackId: string | null;
  preselectedIds: string[];
  isStackModalOpen: boolean;
  exportStackId: string | null;
  onOpenNewStack: () => void;
  onEditStack: (stackId: string) => void;
  onCloseStackModal: () => void;
  onSaveStack: (stack: {
    id?: string;
    name: string;
    version: string;
    targetOs: StackTargetOs;
    theme: StackTheme;
    visibility: ItemVisibility;
    description: string;
    itemIds: string[];
  }) => void;
  onDeleteStack: (stackId: string) => void;
  onOpenExport: (stackId: string) => void;
  onCloseExport: () => void;
  onToast: (msg: string) => void;
}

export default function StacksView({
  stacks,
  items,
  currentUser,
  editingStackId,
  preselectedIds,
  isStackModalOpen,
  exportStackId,
  onOpenNewStack,
  onEditStack,
  onCloseStackModal,
  onSaveStack,
  onDeleteStack,
  onOpenExport,
  onCloseExport,
  onToast,
}: StacksViewProps) {
  const [exportTab, setExportTab] = useState<StackExportTab>('readme');
  const [zipLoading, setZipLoading] = useState(false);

  const activeExportStack = exportStackId
    ? stacks.find((s) => s.id === exportStackId) || null
    : null;
  const activeExportItems = activeExportStack
    ? getOrderedStackItems(activeExportStack, items)
    : [];

  const handleCopyCode = async () => {
    if (!activeExportStack) return;
    const code = buildStackExport(activeExportStack, activeExportItems, exportTab);
    try {
      await navigator.clipboard.writeText(code);
      onToast('تم نسخ محتوى القالب.');
    } catch {
      onToast('تعذر النسخ التلقائي؛ يمكنك تحديد النص يدوياً.');
    }
  };

  const handleDownloadSingle = () => {
    if (!activeExportStack) return;
    const extMap: Record<StackExportTab, string> = {
      readme: 'md',
      ps1: 'ps1',
      sh: 'sh',
      env: 'env.example',
      blueprint: 'json',
      html: 'html',
    };
    const code = buildStackExport(activeExportStack, activeExportItems, exportTab);
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${sanitizeFileName(activeExportStack.name)}-${exportTab}.${extMap[exportTab]}`;
    link.click();
    URL.revokeObjectURL(link.href);
    onToast('تم تنزيل الملف بنجاح.');
  };

  const handleDownloadZip = async () => {
    if (!activeExportStack) return;
    setZipLoading(true);
    try {
      const zipBlob = await buildStackZipBlob(activeExportStack, activeExportItems);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(zipBlob);
      link.download = `${sanitizeFileName(activeExportStack.name)}-${activeExportStack.version}.zip`;
      link.click();
      URL.revokeObjectURL(link.href);
      onToast('تم تنزيل بيئة العمل الكاملة بصيغة ZIP.');
    } finally {
      setZipLoading(false);
    }
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Hero */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-300/40 dark:border-indigo-500/25 bg-gradient-to-l from-indigo-50 via-white to-white dark:from-indigo-500/10 dark:via-[#1c2030] dark:to-[#1c2030] p-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            استوديو بيئات العمل والقوالب (Workspace Stacks)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            اجمع المشاريع والأدوات والنماذج في بيئة عمل واحدة مرتبة الأولويات، وصدّر ملفات التشغيل الجاهزة (README و.env وPowerShell وBash) أو نزّلها كملف ZIP مشترك للمجتمع.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewStack}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء بيئة عمل جديدة</span>
        </button>
      </section>

      {/* Stacks Grid */}
      {stacks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1c2030] p-12 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            لا توجد بيئات عمل منشأة بعد
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            أنشئ بيئة عمل جديدة أو حدد عناصر من الكتالوج لتجميعها في قالب انطلاق سريع.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {stacks.map((stack) => {
            const stackItems = getOrderedStackItems(stack, items);
            const totalSizeMB = stackItems.reduce((sum, i) => sum + (Number(i.sizeMB) || 0), 0);
            const isOwner = Boolean(currentUser && currentUser.id === stack.ownerId);
            const accentClass =
              stack.theme === 'amber'
                ? 'text-amber-600 dark:text-amber-400'
                : stack.theme === 'purple'
                  ? 'text-violet-600 dark:text-violet-400'
                  : stack.theme === 'emerald'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-cyan-600 dark:text-cyan-400';

            return (
              <article
                key={stack.id}
                className="flex flex-col rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-[11px] font-semibold ${accentClass}`}>
                        {stack.targetOs} · {stack.version}
                      </p>
                      <span
                        className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
                          stack.visibility === 'private'
                            ? 'text-amber-500'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {stack.visibility === 'private' ? (
                          <Lock className="w-3 h-3" />
                        ) : (
                          <Globe className="w-3 h-3" />
                        )}
                        <span>{stack.visibility === 'private' ? 'خاص' : 'عام'}</span>
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                      {stack.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      بواسطة {stack.ownerName} · {stackItems.length} مكون · {formatBytesFromMB(totalSizeMB)}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928]">
                    <Boxes className={`w-5 h-5 ${accentClass}`} />
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                  {stack.description || 'قالب بيئة عمل جاهز للتشغيل السريع.'}
                </p>

                <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5 space-y-1.5 mb-4 flex-1">
                  {stackItems.length === 0 ? (
                    <p className="text-[11px] text-slate-400">لا توجد مكونات مضافة حالياً.</p>
                  ) : (
                    stackItems.slice(0, 4).map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300"
                      >
                        <span className="truncate">
                          <span className="font-mono text-slate-400 ml-1">{idx + 1}.</span>
                          {item.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                          {item.platform || item.version || '-'}
                        </span>
                      </div>
                    ))
                  )}
                  {stackItems.length > 4 && (
                    <p className="text-[11px] text-slate-400">
                      + {stackItems.length - 4} مكونات أخرى...
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onOpenExport(stack.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3 py-2 text-xs font-bold text-[#111322] cursor-pointer whitespace-nowrap"
                  >
                    <PackageOpen className="w-3.5 h-3.5" />
                    <span>تصدير القالب</span>
                  </button>
                  {isOwner && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditStack(stack.id)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
                        title="تعديل وترتيب البيئة"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStack(stack.id)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-xs font-medium text-rose-500 hover:border-rose-400 cursor-pointer"
                        title="حذف البيئة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Stack Editor Modal */}
      {isStackModalOpen && (
        <StackEditorModal
          key={editingStackId || `new-${preselectedIds.join(',')}`}
          editingStack={editingStackId ? stacks.find((s) => s.id === editingStackId) || null : null}
          preselectedIds={preselectedIds}
          allItems={items}
          onClose={onCloseStackModal}
          onSave={onSaveStack}
        />
      )}

      {/* Export Studio Modal */}
      {activeExportStack && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
          onClick={onCloseExport}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 p-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  تصدير بيئة العمل: {activeExportStack.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeExportStack.version} · {activeExportStack.targetOs} · {activeExportItems.length} مكون · بواسطة {activeExportStack.ownerName}
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseExport}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'readme' as const, label: 'README.md' },
                  { id: 'blueprint' as const, label: 'blueprint.json' },
                  { id: 'env' as const, label: '.env.example' },
                  { id: 'ps1' as const, label: 'setup-stack.ps1' },
                  { id: 'sh' as const, label: 'setup-stack.sh' },
                  { id: 'html' as const, label: 'atlas-showcase.html' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setExportTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      exportTab === tab.id
                        ? 'bg-[#8c94ff] text-[#111322]'
                        : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#090d16] p-4 overflow-auto max-h-[360px]">
                <pre
                  dir="ltr"
                  className="text-left font-mono text-xs text-slate-200 whitespace-pre leading-relaxed"
                >
                  {buildStackExport(activeExportStack, activeExportItems, exportTab)}
                </pre>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 p-4">
              <button
                type="button"
                onClick={() => void handleDownloadZip()}
                disabled={zipLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <PackageOpen className="w-4 h-4" />
                <span>{zipLoading ? 'جارٍ ضغط الملفات...' : 'تنزيل القالب كاملاً (.ZIP)'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSingle}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تنزيل هذا الملف</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StackEditorModal({
  editingStack,
  preselectedIds,
  allItems,
  onClose,
  onSave,
}: {
  editingStack: TechStack | null;
  preselectedIds: string[];
  allItems: AtlasItem[];
  onClose: () => void;
  onSave: (stack: {
    id?: string;
    name: string;
    version: string;
    targetOs: StackTargetOs;
    theme: StackTheme;
    visibility: ItemVisibility;
    description: string;
    itemIds: string[];
  }) => void;
}) {
  const [name, setName] = useState(editingStack?.name || '');
  const [version, setVersion] = useState(editingStack?.version || 'v1.0');
  const [targetOs, setTargetOs] = useState<StackTargetOs>(
    editingStack?.targetOs || 'Cross-Platform'
  );
  const [theme, setTheme] = useState<StackTheme>(editingStack?.theme || 'cyan');
  const [visibility, setVisibility] = useState<ItemVisibility>(editingStack?.visibility || 'public');
  const [description, setDescription] = useState(editingStack?.description || '');
  const [orderedIds, setOrderedIds] = useState<string[]>(
    editingStack ? editingStack.itemIds : preselectedIds
  );
  const [pickerSearch, setPickerSearch] = useState('');
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const byId = new Map(allItems.map((i) => [i.id, i]));
  const selectedItems = orderedIds
    .map((id) => byId.get(id))
    .filter((i): i is AtlasItem => Boolean(i));
  const totalSelectedMB = selectedItems.reduce((s, i) => s + (Number(i.sizeMB) || 0), 0);

  const toggleItem = (id: string) => {
    setOrderedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    setOrderedIds((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleDropOnRow = (targetIndex: number) => {
    if (dragIdx === null || dragIdx === targetIndex) return;
    setOrderedIds((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIdx, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIdx(null);
  };

  const filteredPicker = allItems.filter((item) =>
    `${item.name} ${item.ownerName} ${item.tags.join(' ')}`
      .toLowerCase()
      .includes(pickerSearch.trim().toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: editingStack?.id,
      name: name.trim(),
      version: version.trim() || 'v1.0',
      targetOs,
      theme,
      visibility,
      description: description.trim(),
      itemIds: orderedIds,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {editingStack ? 'تعديل بيئة العمل وترتيبها' : 'إنشاء بيئة عمل جديدة'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                اسم بيئة العمل *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: بيئة تطوير الويب والذكاء المحلي"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الإصدار
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                النظام المستهدف
              </label>
              <select
                value={targetOs}
                onChange={(e) => setTargetOs(e.target.value as StackTargetOs)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              >
                <option value="Cross-Platform">متعدد المنصات</option>
                <option value="Windows">Windows (PowerShell / .env)</option>
                <option value="Linux">Linux / macOS (Bash / .sh)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  اللون
                </label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as StackTheme)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-2.5 py-2 text-slate-900 dark:text-white outline-none"
                >
                  <option value="cyan">أزرق تقني</option>
                  <option value="purple">بنفسجي AI</option>
                  <option value="emerald">أخضر نظم</option>
                  <option value="amber">ذهبي</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  الظهور
                </label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as ItemVisibility)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-2.5 py-2 text-slate-900 dark:text-white outline-none"
                >
                  <option value="public">عام للجميع</option>
                  <option value="private">خاص بي فقط</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الوصف
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ماذا تقدّم هذه البيئة ولمن تناسب..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          {/* Two columns: Item picker + Setup Order Sorter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  اختيار المكونات
                </span>
                <input
                  type="search"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="تصفية..."
                  className="w-32 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1c2030] px-2 py-1 text-[11px] outline-none"
                />
              </div>

              <div className="max-h-52 overflow-y-auto space-y-1.5">
                {filteredPicker.map((item) => {
                  const checked = orderedIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-2.5 py-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleItem(item.id)}
                          className="accent-indigo-600"
                        />
                        <span className="truncate text-slate-800 dark:text-slate-200">
                          {item.name}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {item.ownerName}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  ترتيب التشغيل ({selectedItems.length})
                </span>
                <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {formatBytesFromMB(totalSelectedMB)}
                </span>
              </div>

              <div className="max-h-52 overflow-y-auto space-y-1.5">
                {selectedItems.length === 0 ? (
                  <p className="text-[11px] text-slate-400 py-8 text-center">
                    اختر مكونات من اليمين لتحديد أولوية تشغيلها بالسحب أو الأسهم.
                  </p>
                ) : (
                  selectedItems.map((item, idx) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={() => setDragIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropOnRow(idx)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-2.5 py-1.5 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-[11px] font-bold text-indigo-500">
                          {idx + 1}.
                        </span>
                        <span className="truncate text-slate-800 dark:text-slate-200">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          title="تحريك لأعلى"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === selectedItems.length - 1}
                          className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          title="تحريك لأسفل"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 font-bold text-[#111322] cursor-pointer"
            >
              حفظ بيئة العمل
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
