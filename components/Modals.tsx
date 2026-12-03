'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { triggerWaveFromEvent } from '@/components/WaveRipple';
import {
  X,
  Plus,
  Trash2,
  Star,
  Copy,
  Pencil,
  CheckCircle2,
  Circle,
  Cpu,
  FileCode2,
  Globe,
  Lock,
  WifiOff,
  Gauge,
  NotebookPen,
} from 'lucide-react';
import {
  categoryMeta,
  estimateModelMemory,
  evaluateHardwareCompatibility,
  evaluateItemReadiness,
  formatBytesFromMB,
  getChecklistProgress,
  installTypeLabel,
} from '@/lib/format';
import { parsePackageManifestText, type ParsedManifestCandidate } from '@/lib/manifest-parser';
import type {
  AtlasItem,
  ChecklistStep,
  HardwareProfile,
  InstallType,
  ItemCategory,
  ItemVisibility,
  TechStack,
  UserPublic,
} from '@/lib/types';

export interface ItemEditorPayload {
  id?: string;
  category: ItemCategory;
  visibility: ItemVisibility;
  name: string;
  version: string;
  sizeMB: number;
  installType: InstallType;
  platform: string;
  repoOrPath: string;
  command: string;
  offlineReady: boolean;
  minRamGB?: number;
  minVramGB?: number;
  tags: string[];
  priority: number;
  favorite: boolean;
  notes: string;
  checklist?: ChecklistStep[];
}

export function ItemEditorModal({
  initialItem,
  prefill,
  onClose,
  onSave,
}: {
  initialItem: AtlasItem | null;
  prefill?: Partial<AtlasItem> | null;
  onClose: () => void;
  onSave: (payload: ItemEditorPayload) => void;
}) {
  const base = initialItem || prefill || {};
  const [category, setCategory] = useState<ItemCategory>(base.category || 'project');
  const [visibility, setVisibility] = useState<ItemVisibility>(base.visibility || 'public');
  const [name, setName] = useState(base.name || '');
  const [version, setVersion] = useState(base.version || 'v1.0');
  const [sizeValue, setSizeValue] = useState<string>(
    base.sizeMB !== undefined ? String(base.sizeMB) : '0'
  );
  const [sizeUnit, setSizeUnit] = useState<'MB' | 'GB' | 'KB'>('MB');
  const [installType, setInstallType] = useState<InstallType>(base.installType || 'source');
  const [platform, setPlatform] = useState(base.platform || '');
  const [repoOrPath, setRepoOrPath] = useState(base.repoOrPath || '');
  const [command, setCommand] = useState(base.command || '');
  const [offlineReady, setOfflineReady] = useState<boolean>(Boolean(base.offlineReady));
  const [minRamGB, setMinRamGB] = useState<string>(
    base.minRamGB !== undefined ? String(base.minRamGB) : ''
  );
  const [minVramGB, setMinVramGB] = useState<string>(
    base.minVramGB !== undefined ? String(base.minVramGB) : ''
  );
  const [tagsText, setTagsText] = useState(base.tags?.join(', ') || '');
  const [priority, setPriority] = useState<number>(base.priority || 4);
  const [notes, setNotes] = useState(base.notes || '');
  const [checklist, setChecklist] = useState<ChecklistStep[]>(base.checklist || []);
  const [newStepText, setNewStepText] = useState('');
  const [shimmerNonce, setShimmerNonce] = useState(0);
  const [shimmerActive, setShimmerActive] = useState(false);
  const shimmerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
    };
  }, []);

  const triggerModalShimmer = () => {
    if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
    setShimmerNonce((n) => n + 1);
    setShimmerActive(true);
    shimmerTimerRef.current = window.setTimeout(() => {
      setShimmerActive(false);
    }, 780);
  };

  const addChecklistStep = () => {
    if (!newStepText.trim()) return;
    triggerModalShimmer();
    setChecklist((prev) => [
      ...prev,
      { id: `chk-${Date.now()}-${prev.length}`, text: newStepText.trim(), done: false },
    ]);
    setNewStepText('');
  };

  const removeChecklistStep = (id: string) => {
    setChecklist((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    let sizeMB = Number(sizeValue) || 0;
    if (sizeUnit === 'GB') sizeMB *= 1024;
    if (sizeUnit === 'KB') sizeMB /= 1024;

    onSave({
      id: initialItem?.id,
      category,
      visibility,
      name: name.trim(),
      version: version.trim() || 'v1.0',
      sizeMB,
      installType,
      platform: platform.trim(),
      repoOrPath: repoOrPath.trim(),
      command: command.trim(),
      offlineReady,
      minRamGB: minRamGB.trim() ? Number(minRamGB) : undefined,
      minVramGB: minVramGB.trim() ? Number(minVramGB) : undefined,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      priority,
      favorite: initialItem?.favorite || false,
      notes: notes.trim(),
      checklist: checklist.length > 0 ? checklist : undefined,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {shimmerActive && (
          <span key={shimmerNonce} className="glass-shimmer-overlay" aria-hidden="true" />
        )}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {initialItem ? 'تعديل المشروع في أطلس التقنية' : 'نشر مشروع أو أداة جديدة'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                التصنيف الرئيسي *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              >
                <option value="project">مشروع (Project)</option>
                <option value="model">نموذج ذكاء اصطناعي (AI Model)</option>
                <option value="program">أداة / برنامج (Tool)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                مستوى الظهور *
              </label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as ItemVisibility)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              >
                <option value="public">عام — يظهر لكل أعضاء المجتمع</option>
                <option value="private">خاص — يظهر في حسابك فقط</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الاسم *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: منصة متابعة المهام أو Qwen2.5-Coder"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الإصدار / النسخة
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v1.0 أو Q4_K_M"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الحجم التقديري *
              </label>
              <div className="grid grid-cols-[1fr_80px] gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={sizeValue}
                  onChange={(e) => setSizeValue(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none tabular-nums"
                />
                <select
                  value={sizeUnit}
                  onChange={(e) => setSizeUnit(e.target.value as 'MB' | 'GB' | 'KB')}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-2 py-2 text-slate-900 dark:text-white outline-none"
                >
                  <option value="MB">MB</option>
                  <option value="GB">GB</option>
                  <option value="KB">KB</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                طبيعة التشغيل
              </label>
              <select
                value={installType}
                onChange={(e) => setInstallType(e.target.value as InstallType)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              >
                <option value="source">كود مصدري / قالب (Source)</option>
                <option value="web-app">تطبيق ويب / SaaS</option>
                <option value="cli-tool">أداة سطر أوامر (CLI)</option>
                <option value="desktop">تطبيق سطح مكتب</option>
                <option value="ai-model">نموذج ذكاء اصطناعي</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                البيئة / المعمارية
              </label>
              <input
                type="text"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                placeholder="Next.js / Python / Ollama / Windows & Linux"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  أقل RAM (GB)
                </label>
                <input
                  type="number"
                  min={1}
                  max={512}
                  value={minRamGB}
                  onChange={(e) => setMinRamGB(e.target.value)}
                  placeholder="8"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  VRAM مقترح (GB)
                </label>
                <input
                  type="number"
                  min={0}
                  max={256}
                  value={minVramGB}
                  onChange={(e) => setMinVramGB(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                رابط المستودع أو مسار الحزمة
              </label>
              <input
                type="text"
                dir="ltr"
                value={repoOrPath}
                onChange={(e) => setRepoOrPath(e.target.value)}
                placeholder="https://github.com/username/project  أو  ollama.com/library/qwen"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 font-mono text-left text-slate-900 dark:text-white outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                أمر التشغيل أو التثبيت
              </label>
              <input
                type="text"
                dir="ltr"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="npm run dev  أو  ollama run qwen2.5-coder:7b"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 font-mono text-left text-slate-900 dark:text-white outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={offlineReady}
                  onChange={(e) => setOfflineReady(e.target.checked)}
                  className="h-4 w-4 accent-[#8c94ff]"
                />
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  جاهز للعمل أوفلاين (يعمل محلياً بدون اتصال إنترنت)
                </span>
              </label>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الوسوم (مفصولة بفاصلة)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Next.js, AI, مجتمع"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الأولوية
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              >
                <option value={5}>5 - أساسي لا غنى عنه</option>
                <option value={4}>4 - مهم</option>
                <option value={3}>3 - قياسي</option>
                <option value={2}>2 - اختياري</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الوصف والملاحظات
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="اشرح فكرة المشروع وطريقة الاستفادة منه..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          {/* Checklist Builder */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3 space-y-2">
            <p className="font-bold text-slate-800 dark:text-slate-200">
              مراحل التنفيذ / قائمة المهام (اختياري)
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={newStepText}
                onChange={(e) => setNewStepText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addChecklistStep();
                  }
                }}
                placeholder="أضف خطوة جديدة..."
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1c2030] px-3 py-1.5 text-slate-900 dark:text-white outline-none"
              />
              <button
                type="button"
                onClick={addChecklistStep}
                className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] active:scale-95 px-3 py-1.5 font-bold text-[#111322] transition-transform cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة للمرحلة</span>
              </button>
            </div>

            {checklist.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {checklist.map((step) => (
                  <li
                    key={step.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-2.5 py-1.5"
                  >
                    <span className="text-slate-700 dark:text-slate-200">{step.text}</span>
                    <button
                      type="button"
                      onClick={() => removeChecklistStep(step.id)}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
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
              حفظ ونشر في الأطلس
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export function ItemDetailModal({
  item,
  currentUser,
  hardwareProfile,
  onClose,
  onToggleChecklistStep,
  onAddChecklistStep,
  onToggleFavorite,
  onFork,
  onEdit,
  onDelete,
  onAddNote,
}: {
  item: AtlasItem;
  currentUser: UserPublic | null;
  hardwareProfile: HardwareProfile;
  onClose: () => void;
  onToggleChecklistStep: (itemId: string, stepId: string) => void;
  onAddChecklistStep?: (itemId: string, text: string) => void;
  onToggleFavorite: (itemId: string) => void;
  onFork: (itemId: string) => void;
  onEdit: (itemId: string) => void;
  onDelete: (itemId: string) => void;
  onAddNote?: (payload: { title: string; body: string; targetType: 'item'; targetId: string; targetName: string }) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [newStageText, setNewStageText] = useState('');
  const [quickNoteBody, setQuickNoteBody] = useState('');
  const [shimmerNonce, setShimmerNonce] = useState(0);
  const [shimmerActive, setShimmerActive] = useState(false);
  const shimmerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
    };
  }, []);

  const triggerCardShimmer = () => {
    if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
    setShimmerNonce((n) => n + 1);
    setShimmerActive(true);
    shimmerTimerRef.current = window.setTimeout(() => {
      setShimmerActive(false);
    }, 780);
  };

  const meta = categoryMeta(item.category);
  const vram = estimateModelMemory(item);
  const checklistStats = getChecklistProgress(item.checklist);
  const readiness = evaluateItemReadiness(item);
  const compat = evaluateHardwareCompatibility(item, hardwareProfile);
  const isOwner = Boolean(currentUser && currentUser.id === item.ownerId);
  const isPlatformOwner = Boolean(
    currentUser &&
      (currentUser.isOwner ||
        currentUser.email.trim().toLowerCase() === 'a18286583@gmail.com' ||
        currentUser.email.trim().toLowerCase() === 'thabtbdallhalshybs@gmail.com')
  );
  const canManageStages = isOwner || isPlatformOwner;

  const [toneA, toneB] =
    item.category === 'model'
      ? ['#0ea5e9', '#6366f1']
      : item.category === 'program'
        ? ['#2563eb', '#14b8a6']
        : ['#4f46e5', '#06b6d4'];

  const toneVars = {
    '--tone-a': toneA,
    '--tone-b': toneB,
  } as CSSProperties;

  const handleAddStage = () => {
    if (!newStageText.trim() || !onAddChecklistStep) return;
    triggerCardShimmer();
    onAddChecklistStep(item.id, newStageText.trim());
    setNewStageText('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      style={toneVars}
      className="fixed inset-0 z-50 flex items-center justify-center dual-tone-animated-backdrop backdrop-blur-md p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-[26px] dual-tone-animated-bg p-[2px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          data-wave-container="true"
          className="relative flex flex-col max-h-[calc(90vh-4px)] rounded-[24px] bg-white/92 dark:bg-[#131726]/90 backdrop-blur-xl overflow-hidden"
        >
          {shimmerActive && (
            <span key={shimmerNonce} className="glass-shimmer-overlay" aria-hidden="true" />
          )}

          <div className="flex items-start justify-between gap-3 dual-tone-animated-bg p-4 text-white">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white/90">
                <span>
                  {meta.name} · {installTypeLabel(item.installType)}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-white/90">
                  {item.visibility === 'private' ? (
                    <>
                      <Lock className="w-3 h-3 text-amber-300" />
                      <span>خاص</span>
                    </>
                  ) : (
                    <>
                      <Globe className="w-3 h-3 text-emerald-300" />
                      <span>متاح للجميع</span>
                    </>
                  )}
                </span>
                {item.offlineReady && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-cyan-200">
                    <WifiOff className="w-3 h-3" />
                    <span>يعمل أوفلاين</span>
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-white mt-0.5">
                {item.name}
              </h3>
              <p className="text-[11px] text-white/80">
                نشره: <strong className="text-white">{item.ownerName}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-black/25 p-1.5 text-white hover:bg-black/40 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5">
              <span className="text-slate-400 block">الإصدار</span>
              <strong className="text-slate-900 dark:text-white font-mono">
                {item.version || '-'}
              </strong>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5">
              <span className="text-slate-400 block">الحجم التقديري</span>
              <strong className="text-slate-900 dark:text-white tabular-nums">
                {formatBytesFromMB(item.sizeMB)}
              </strong>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5 col-span-2">
              <span className="text-slate-400 block">البيئة / المنصة</span>
              <strong className="text-slate-900 dark:text-white">{item.platform || '-'}</strong>
            </div>
          </div>

          {/* Compatibility & Readiness Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-bold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[#8c94ff]" />
                  <span>التوافق مع جهازك</span>
                </span>
                <span
                  className={`font-bold ${
                    compat.status === 'optimal'
                      ? 'text-emerald-500'
                      : compat.status === 'caution'
                        ? 'text-amber-500'
                        : 'text-rose-500'
                  }`}
                >
                  {compat.label}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{compat.reason}</p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-bold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-cyan-400" />
                  <span>فحص الجاهزية</span>
                </span>
                <span className="font-bold text-indigo-500 tabular-nums">
                  {readiness.score}% ({readiness.grade})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {readiness.checks.map((chk) => (
                  <span
                    key={chk.label}
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      chk.passed
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {chk.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {vram && (
            <div className="rounded-xl border border-cyan-300/50 dark:border-cyan-500/30 bg-cyan-50 dark:bg-cyan-500/10 p-3">
              <div className="flex items-center gap-2 font-bold text-cyan-800 dark:text-cyan-300 mb-1">
                <Cpu className="w-4 h-4" />
                <span>تقدير متطلبات تشغيل النموذج (VRAM / RAM)</span>
              </div>
              <p className="text-cyan-900 dark:text-cyan-100 tabular-nums">
                المقترح: <strong>{vram.recommendedVramGB} GB VRAM</strong> · الحد الأدنى للنظام:{' '}
                <strong>{vram.minRamGB} GB RAM</strong>
              </p>
              <p className="text-[11px] text-cyan-700 dark:text-cyan-400 mt-0.5">
                {vram.quantNote}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5">
              <span className="text-slate-400 block mb-1">المستودع أو المسار المرجعي</span>
              <code dir="ltr" className="block font-mono text-left text-slate-800 dark:text-cyan-300 break-all">
                {item.repoOrPath || '-'}
              </code>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5">
              <span className="text-slate-400 block mb-1">أمر التشغيل السريع</span>
              <code dir="ltr" className="block font-mono text-left text-slate-800 dark:text-emerald-300 break-all">
                {item.command || '-'}
              </code>
            </div>
          </div>

          {((item.checklist && item.checklist.length > 0) || (canManageStages && onAddChecklistStep)) && (
            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#151928]/85 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">
                  مراحل التنفيذ ({checklistStats.done}/{checklistStats.total})
                </span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {checklistStats.percent}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all"
                  style={{ width: `${checklistStats.percent}%` }}
                />
              </div>
              {item.checklist && item.checklist.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {item.checklist.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      disabled={!canManageStages}
                      onClick={() => {
                        if (canManageStages) triggerCardShimmer();
                        onToggleChecklistStep(item.id, step.id);
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-3 py-2 text-right transition-colors ${
                        canManageStages ? 'hover:border-indigo-400 cursor-pointer' : 'cursor-default opacity-85'
                      }`}
                    >
                      {step.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className={
                          step.done
                            ? 'line-through text-slate-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {step.text}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {canManageStages && onAddChecklistStep && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newStageText}
                    onChange={(e) => setNewStageText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddStage();
                      }
                    }}
                    placeholder="أضف خطوة جديدة للمرحلة..."
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1c2030] px-3 py-1.5 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddStage}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] active:scale-95 px-3 py-1.5 font-bold text-[#111322] transition-transform cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة للمرحلة</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {item.notes && (
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {item.notes}
            </p>
          )}

          {onAddNote && (
            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#151928]/85 p-3 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                <NotebookPen className="w-3.5 h-3.5 text-[#8c94ff]" />
                <span>إضافة ملاحظة تعلم خاصة بهذا العنصر (+15 XP)</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={quickNoteBody}
                  onChange={(e) => setQuickNoteBody(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && quickNoteBody.trim()) {
                      e.preventDefault();
                      onAddNote({
                        title: `ملاحظة حول ${item.name}`,
                        body: quickNoteBody.trim(),
                        targetType: 'item',
                        targetId: item.id,
                        targetName: item.name,
                      });
                      setQuickNoteBody('');
                    }
                  }}
                  placeholder="اكتب ملاحظة للرجوع إليها في مفكرة التعلم..."
                  className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1c2030] px-3 py-1.5 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!quickNoteBody.trim()) return;
                    onAddNote({
                      title: `ملاحظة حول ${item.name}`,
                      body: quickNoteBody.trim(),
                      targetType: 'item',
                      targetId: item.id,
                      targetName: item.name,
                    });
                    setQuickNoteBody('');
                  }}
                  className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3 py-1.5 font-bold text-[#111322] cursor-pointer whitespace-nowrap"
                >
                  حفظ في المفكرة
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 p-4">
          {isOwner ? (
            confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-rose-500">تأكيد الحذف؟</span>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  className="rounded-lg bg-rose-600 hover:bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  نعم، احذف
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs text-slate-500 cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-300 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف</span>
              </button>
            )
          ) : (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              عنصر مجتمعي من {item.ownerName}
            </span>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                triggerWaveFromEvent(e, {
                  inkColor: !item.favorite ? '#fbbf24' : '#8c94ff',
                });
                onToggleFavorite(item.id);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer active:scale-95 transition-transform"
            >
              <Star className={`w-3.5 h-3.5 ${item.favorite ? 'fill-amber-400 text-amber-500' : ''}`} />
              <span>{item.favorite ? 'في المفضلة' : 'مفضلة'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerCardShimmer();
                onFork(item.id);
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer active:scale-95 transition-transform ${
                isOwner
                  ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  : 'bg-[#8c94ff] hover:bg-[#7b84fb] text-[#111322]'
              }`}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{isOwner ? 'نسخ' : 'استنساخ لحسابي'}</span>
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => onEdit(item.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3.5 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>تعديل</span>
              </button>
            )}
          </div>
        </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ManifestImportModal({
  onClose,
  onImportCandidates,
}: {
  onClose: () => void;
  onImportCandidates: (candidates: ParsedManifestCandidate[]) => void;
}) {
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('');

  const parsed = parsePackageManifestText(rawText, fileName);

  const handleFileUpload = (file: File | null) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setRawText(String(reader.result || ''));
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-5 h-5 text-indigo-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              استيراد ذكي من ملفات الحزم
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          <p className="text-slate-600 dark:text-slate-400">
            اختر أو ألصق محتوى <code className="font-mono">package.json</code> أو{' '}
            <code className="font-mono">requirements.txt</code> أو ملف{' '}
            <code className="font-mono">winget export</code> لتحويلها تلقائياً إلى عناصر في حسابك.
          </p>

          <input
            type="file"
            accept=".json,.txt"
            onChange={(e) => handleFileUpload(e.target.files?.[0] || null)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-700 dark:text-slate-200"
          />

          <textarea
            dir="ltr"
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder='{"dependencies": {"next": "15.4.9", "lucide-react": "0.553.0"}}'
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] p-3 font-mono text-left text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3">
            <p className="font-bold text-slate-800 dark:text-slate-200 mb-2 tabular-nums">
              المعاينة: تم التعرف على {parsed.length} عنصر
            </p>
            <div className="max-h-36 overflow-y-auto space-y-1">
              {parsed.slice(0, 20).map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300"
                >
                  <span className="font-mono font-semibold">{item.name}</span>
                  <span className="font-mono text-slate-400">
                    {item.version} · {item.platform}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            disabled={parsed.length === 0}
            onClick={() => onImportCandidates(parsed)}
            className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] disabled:opacity-50 px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
          >
            استيراد {parsed.length} عنصر
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddToStackModal({
  stacks,
  onClose,
  onSelectStack,
}: {
  stacks: TechStack[];
  onClose: () => void;
  onSelectStack: (stackId: string) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            إضافة المحدد إلى بيئة عمل قائمة
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {stacks.map((stack) => (
            <button
              key={stack.id}
              type="button"
              onClick={() => onSelectStack(stack.id)}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
            >
              <span>{stack.name}</span>
              <Plus className="w-4 h-4 text-indigo-500" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
