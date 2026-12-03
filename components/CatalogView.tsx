'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { triggerWaveFromEvent } from '@/components/WaveRipple';
import {
  Star,
  Copy,
  Pencil,
  Eye,
  CheckCircle2,
  LayoutGrid,
  Table2,
  FileCode2,
  Boxes,
  Plus,
  Zap,
  X,
  CheckSquare,
  Globe,
  Lock,
  WifiOff,
  Scale,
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
import type {
  AtlasItem,
  HardwareProfile,
  InstallType,
  ItemCategory,
  UserPublic,
} from '@/lib/types';

interface CatalogViewProps {
  items: AtlasItem[];
  currentUser: UserPublic | null;
  hardwareProfile: HardwareProfile;
  categoryFilter: 'all' | ItemCategory;
  onCategoryChange: (cat: 'all' | ItemCategory) => void;
  searchQuery: string;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onSelectAllVisible: (visibleIds: string[]) => void;
  onClearSelection: () => void;
  onOpenDetail: (id: string) => void;
  onEditItem: (id: string) => void;
  onForkItem: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onCreateStackFromSelection: () => void;
  onAddSelectionToExistingStack: () => void;
  onDownloadQuickScript: () => void;
  onOpenManifestImport: () => void;
  onCompareSelection: () => void;
}

export default function CatalogView({
  items,
  currentUser,
  hardwareProfile,
  categoryFilter,
  onCategoryChange,
  searchQuery,
  selectedIds,
  onToggleSelect,
  onSelectAllVisible,
  onClearSelection,
  onOpenDetail,
  onEditItem,
  onForkItem,
  onToggleFavorite,
  onCreateStackFromSelection,
  onAddSelectionToExistingStack,
  onDownloadQuickScript,
  onOpenManifestImport,
  onCompareSelection,
}: CatalogViewProps) {
  const [installFilter, setInstallFilter] = useState<'all' | InstallType>('all');
  const [readinessFilter, setReadinessFilter] = useState<'all' | 'ready' | 'compatible' | 'offline'>('all');
  const [onlyMine, setOnlyMine] = useState(false);
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'readiness' | 'rating'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [shimmerCard, setShimmerCard] = useState<{ id: string; nonce: number } | null>(null);
  const shimmerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
    };
  }, []);

  const triggerCardShimmer = (id: string) => {
    if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
    setShimmerCard((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }));
    shimmerTimerRef.current = window.setTimeout(() => {
      setShimmerCard(null);
    }, 780);
  };

  const query = searchQuery.trim().toLowerCase();

  const filtered = items
    .filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (installFilter !== 'all' && item.installType !== installFilter) return false;
      if (onlyMine && (!currentUser || item.ownerId !== currentUser.id)) return false;
      if (readinessFilter === 'ready' && evaluateItemReadiness(item).score < 80) return false;
      if (
        readinessFilter === 'compatible' &&
        evaluateHardwareCompatibility(item, hardwareProfile).status !== 'optimal'
      ) {
        return false;
      }
      if (readinessFilter === 'offline' && !item.offlineReady) return false;
      if (favoriteOnly && !item.favorite) return false;
      if (query) {
        const hay = `${item.name} ${item.ownerName} ${item.version} ${item.platform} ${item.tags.join(' ')} ${item.notes}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'ar');
      if (sortBy === 'readiness') {
        return evaluateItemReadiness(b).score - evaluateItemReadiness(a).score;
      }
      if (sortBy === 'rating') return (b.priority || 0) - (a.priority || 0);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

  const selectedSizeMB = items
    .filter((i) => selectedIds.has(i.id))
    .reduce((sum, i) => sum + (Number(i.sizeMB) || 0), 0);

  return (
    <div className="space-y-4 pb-20">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: 'الكل' },
            { id: 'project' as const, label: 'المشاريع' },
            { id: 'model' as const, label: 'نماذج الذكاء' },
            { id: 'program' as const, label: 'الأدوات والبرامج' },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => onCategoryChange(pill.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === pill.id
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={installFilter}
            onChange={(e) => setInstallFilter(e.target.value as 'all' | InstallType)}
            aria-label="تصفية حسب النوع"
            className="h-8.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-2.5 text-xs text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="all">كل الأنواع</option>
            <option value="web-app">تطبيق ويب / SaaS</option>
            <option value="cli-tool">أداة سطر أوامر (CLI)</option>
            <option value="desktop">تطبيق سطح مكتب</option>
            <option value="ai-model">نموذج ذكاء اصطناعي</option>
            <option value="source">كود مصدري / قالب</option>
          </select>

          <select
            value={readinessFilter}
            onChange={(e) =>
              setReadinessFilter(e.target.value as 'all' | 'ready' | 'compatible' | 'offline')
            }
            aria-label="تصفية حسب الجاهزية والتوافق"
            className="h-8.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-2.5 text-xs text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="all">كل حالات الجاهزية</option>
            <option value="ready">جاهزية عالية (80%+)</option>
            <option value="compatible">متوافق تماماً مع جهازك</option>
            <option value="offline">يعمل أوفلاين بالكامل</option>
          </select>

          {currentUser && (
            <button
              type="button"
              onClick={() => setOnlyMine((v) => !v)}
              className={`inline-flex items-center gap-1 h-8.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                onlyMine
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>مساهماتي فقط</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setFavoriteOnly((v) => !v)}
            className={`inline-flex items-center gap-1 h-8.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              favoriteOnly
                ? 'border-amber-400/60 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoriteOnly ? 'fill-amber-400' : ''}`} />
            <span>المفضلة</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="الترتيب"
            className="h-8.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-2.5 text-xs text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="newest">الأحدث نشراً</option>
            <option value="readiness">الأعلى جاهزية</option>
            <option value="rating">الأولوية</option>
            <option value="name">الاسم</option>
          </select>

          <div className="flex rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'bg-slate-50 dark:bg-[#151928] text-slate-500'
              }`}
              title="عرض شبكي"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-2 cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'bg-slate-50 dark:bg-[#151928] text-slate-500'
              }`}
              title="عرض جدول"
            >
              <Table2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums font-medium">{filtered.length} عنصر في الكتالوج</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenManifestImport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>استيراد من package.json / requirements / winget</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectAllVisible(filtered.map((i) => i.id))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>تحديد الظاهر لبناء بيئة عمل</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1c2030] p-12 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            لا توجد عناصر مطابقة لمعايير البحث
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            جرّب تغيير كلمات البحث أو إعادة تعيين المرشحات.
          </p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030]">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] text-slate-500 dark:text-slate-400">
                <th className="p-3 w-10">تحديد</th>
                <th className="p-3">الاسم</th>
                <th className="p-3">المساهم</th>
                <th className="p-3">التصنيف</th>
                <th className="p-3">الجاهزية</th>
                <th className="p-3">التوافق</th>
                <th className="p-3">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((item) => {
                const meta = categoryMeta(item.category);
                const checked = selectedIds.has(item.id);
                const readiness = evaluateItemReadiness(item);
                const compat = evaluateHardwareCompatibility(item, hardwareProfile);
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleSelect(item.id)}
                        className="h-4 w-4 accent-indigo-600 cursor-pointer"
                      />
                    </td>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-300">{item.ownerName}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-300">{meta.name}</td>
                    <td className="p-3 tabular-nums font-semibold text-indigo-600 dark:text-indigo-400">
                      {readiness.score}%
                    </td>
                    <td className="p-3">
                      <span
                        className={`font-medium ${
                          compat.status === 'optimal'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : compat.status === 'caution'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-500'
                        }`}
                      >
                        {compat.label}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item.id)}
                        className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                      >
                        عرض
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filtered.map((item) => {
            const meta = categoryMeta(item.category);
            const selected = selectedIds.has(item.id);
            const vram = estimateModelMemory(item);
            const checklistStats = getChecklistProgress(item.checklist);
            const readiness = evaluateItemReadiness(item);
            const compat = evaluateHardwareCompatibility(item, hardwareProfile);
            const isOwner = Boolean(currentUser && currentUser.id === item.ownerId);

            return (
              <motion.article
                key={item.id}
                data-wave-container="true"
                whileHover={{ y: -2 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className={`relative overflow-hidden flex flex-col rounded-xl border bg-white dark:bg-[#1c2030] p-4 transition-colors hover:shadow-lg ${
                  selected
                    ? 'border-indigo-500 ring-1 ring-indigo-500/40'
                    : 'border-slate-200 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {shimmerCard?.id === item.id && (
                  <span
                    key={shimmerCard.nonce}
                    className="glass-shimmer-overlay"
                    aria-hidden="true"
                  />
                )}

                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => {
                        triggerCardShimmer(item.id);
                        onToggleSelect(item.id);
                      }}
                      className="h-4 w-4 accent-indigo-600 cursor-pointer"
                      aria-label={`تحديد ${item.name}`}
                    />
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {meta.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.version || 'v1'}</span>
                    <span
                      className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
                        item.visibility === 'private'
                          ? 'text-amber-500'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {item.visibility === 'private' ? (
                        <Lock className="w-3 h-3" />
                      ) : (
                        <Globe className="w-3 h-3" />
                      )}
                      <span>{item.visibility === 'private' ? 'خاص' : 'عام'}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      triggerWaveFromEvent(e, {
                        inkColor: !item.favorite ? '#fbbf24' : '#8c94ff',
                      });
                      onToggleFavorite(item.id);
                    }}
                    className={`p-1 rounded-md transition-all active:scale-90 cursor-pointer ${
                      item.favorite
                        ? 'text-amber-500'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                    title={item.favorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                  >
                    <Star className={`w-4 h-4 ${item.favorite ? 'fill-amber-400' : ''}`} />
                  </button>
                </div>

                <h3
                  onClick={() => {
                    triggerCardShimmer(item.id);
                    onOpenDetail(item.id);
                  }}
                  className="text-base font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer transition-colors"
                >
                  {item.name}
                </h3>

                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    بواسطة: {item.ownerName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.platform || installTypeLabel(item.installType)}</span>
                  {item.offlineReady && (
                    <span className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400">
                      <WifiOff className="w-3 h-3" />
                      <span>أوفلاين</span>
                    </span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${
                      compat.status === 'optimal'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300'
                        : compat.status === 'caution'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/12 dark:text-amber-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/12 dark:text-rose-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{compat.label}</span>
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-300 font-semibold">
                    جاهزية {readiness.score}%
                  </span>
                </div>

                {vram && (
                  <p className="mt-2 text-[11px] font-mono text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-500/10 rounded-md px-2 py-1 tabular-nums">
                    متطلبات تقديرية: {vram.recommendedVramGB} GB VRAM · {vram.minRamGB} GB RAM
                  </p>
                )}

                {checklistStats.total > 0 && (
                  <div className="mt-2.5">
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                      <span>الإنجاز ({checklistStats.done}/{checklistStats.total})</span>
                      <span>{checklistStats.percent}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${checklistStats.percent}%` }}
                      />
                    </div>
                  </div>
                )}

                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 flex-1">
                  {item.notes || 'لا توجد ملاحظات إضافية.'}
                </p>

                {item.tags.length > 0 && (
                  <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-500 truncate">
                    {item.tags.slice(0, 4).join(' · ')}
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerCardShimmer(item.id);
                      onOpenDetail(item.id);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>تفاصيل</span>
                  </button>
                  <div className="flex items-center gap-2.5">
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => onEditItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 hover:text-indigo-500 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>تعديل</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        triggerCardShimmer(item.id);
                        onForkItem(item.id);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 hover:text-indigo-500 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isOwner ? 'نسخ' : 'استنساخ لحسابي'}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Floating Selection Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center gap-3 rounded-xl border border-indigo-400/50 bg-white/95 dark:bg-[#151928]/95 backdrop-blur-md px-4 py-2.5 shadow-xl max-w-[calc(100vw-24px)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
            <span>{selectedIds.size} عنصر محدد</span>
            <span className="text-slate-500 dark:text-slate-400 font-mono">
              ({formatBytesFromMB(selectedSizeMB)})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onCreateStackFromSelection}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
            >
              <Boxes className="w-3.5 h-3.5" />
              <span>بيئة عمل جديدة</span>
            </button>
            <button
              type="button"
              onClick={onAddSelectionToExistingStack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>أضف لبيئة قائمة</span>
            </button>
            <button
              type="button"
              onClick={onDownloadQuickScript}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>سكريبت تشغيل فوري</span>
            </button>
            {selectedIds.size >= 2 && (
              <button
                type="button"
                onClick={onCompareSelection}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>مقارنة ({Math.min(3, selectedIds.size)})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClearSelection}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:text-rose-500 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>إلغاء</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
