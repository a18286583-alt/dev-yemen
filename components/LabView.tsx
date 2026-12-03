'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { triggerWaveFromEvent } from '@/components/WaveRipple';
import {
  Star,
  Shuffle,
  Download,
  FolderKanban,
  Plus,
  Clock,
  Code2,
  X,
  CheckCircle2,
} from 'lucide-react';
import { LAB_IDEAS } from '@/lib/seed-data';
import { sanitizeFileName } from '@/lib/format';
import type { LabIdea } from '@/lib/types';

function getIdeaTones(category: LabIdea['category']): [string, string] {
  switch (category) {
    case 'ai':
      return ['#0ea5e9', '#6366f1'];
    case 'offline':
      return ['#14b8a6', '#2563eb'];
    case 'web':
      return ['#3b82f6', '#8b5cf6'];
    case 'security':
      return ['#0284c7', '#10b981'];
    case 'system':
      return ['#4f46e5', '#06b6d4'];
    case 'tools':
      return ['#f59e0b', '#ec4899'];
    case 'games':
      return ['#8b5cf6', '#f43f5e'];
    default:
      return ['#4f46e5', '#06b6d4'];
  }
}

interface LabViewProps {
  favoriteIds: string[];
  onToggleFavorite: (ideaId: string) => void;
  onConvertToProject: (idea: LabIdea) => void;
  onViewProjects: () => void;
  onNewBlankProject: () => void;
  onToast: (msg: string) => void;
}

export default function LabView({
  favoriteIds,
  onToggleFavorite,
  onConvertToProject,
  onViewProjects,
  onNewBlankProject,
  onToast,
}: LabViewProps) {
  const [category, setCategory] = useState<'all' | LabIdea['category']>('all');
  const [difficulty, setDifficulty] = useState<'all' | LabIdea['difficulty']>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'easy' | 'name'>('featured');
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<LabIdea | null>(null);
  const [shimmerCard, setShimmerCard] = useState<{ id: string; nonce: number } | null>(null);
  const [modalShimmerNonce, setModalShimmerNonce] = useState(0);
  const [modalShimmerActive, setModalShimmerActive] = useState(false);
  const cardTimerRef = useRef<number | null>(null);
  const modalTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (cardTimerRef.current) window.clearTimeout(cardTimerRef.current);
      if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
    };
  }, []);

  const triggerCardShimmer = (id: string) => {
    if (cardTimerRef.current) window.clearTimeout(cardTimerRef.current);
    setShimmerCard((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }));
    cardTimerRef.current = window.setTimeout(() => {
      setShimmerCard(null);
    }, 780);
  };

  const triggerModalShimmer = () => {
    if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
    setModalShimmerNonce((n) => n + 1);
    setModalShimmerActive(true);
    modalTimerRef.current = window.setTimeout(() => {
      setModalShimmerActive(false);
    }, 780);
  };

  const filtered = LAB_IDEAS.filter((idea) => {
    if (category !== 'all' && idea.category !== category) return false;
    if (difficulty !== 'all' && idea.difficulty !== difficulty) return false;
    if (favoriteOnly && !favoriteIds.includes(idea.id)) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'easy') {
      const order = { مبتدئ: 0, متوسط: 1, متقدم: 2 };
      return order[a.difficulty] - order[b.difficulty];
    }
    if (sortBy === 'name') return a.title.localeCompare(b.title, 'ar');
    return 0;
  });

  const downloadIdea = (idea: LabIdea, format: 'json' | 'markdown') => {
    const content =
      format === 'markdown'
        ? `# ${idea.title}\n\n${idea.description}\n\n- التصنيف: ${idea.category}\n- اللغة: ${idea.language}\n- الصعوبة: ${idea.difficulty}\n- المدة: ${idea.duration}\n\n## الأدوات\n${idea.tools.map((t) => `- ${t}`).join('\n')}\n\n## خطة التنفيذ\n${idea.stages.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n`
        : JSON.stringify(idea, null, 2);

    const blob = new Blob([content], {
      type: `${format === 'json' ? 'application/json' : 'text/markdown'};charset=utf-8`,
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${sanitizeFileName(idea.title)}.${format === 'json' ? 'json' : 'md'}`;
    link.click();
    URL.revokeObjectURL(link.href);
    onToast(format === 'json' ? 'تم تصدير خطة JSON.' : 'تم تصدير خطة Markdown.');
  };

  const exportFavorites = () => {
    const favs = LAB_IDEAS.filter((idea) => favoriteIds.includes(idea.id));
    const content = JSON.stringify(
      { name: 'TechAtlas - Idea Lab Favorites', exportedAt: new Date().toISOString(), ideas: favs },
      null,
      2
    );
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'TechAtlas-Idea-Lab-Favorites.json';
    link.click();
    URL.revokeObjectURL(link.href);
    onToast('تم تصدير الأفكار المفضلة.');
  };

  const pickRandomIdea = () => {
    const random = LAB_IDEAS[Math.floor(Math.random() * LAB_IDEAS.length)];
    setSelectedIdea(random);
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Hero */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300/40 dark:border-amber-500/25 bg-gradient-to-l from-amber-50 via-white to-white dark:from-amber-500/10 dark:via-[#1c2030] dark:to-[#1c2030] p-5">
        <div>
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            مختبر الأفكار ومصنع المشاريع
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            استكشف الأفكار وحوّلها إلى مشاريع بمراحل تنفيذية
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            عند تحويل أي فكرة إلى مشروع، تُضاف مراحل الخطة كقائمة مهام تفاعلية يمكنك متابعة إنجازها.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onViewProjects}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151928] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>مشاريعي</span>
          </button>
          <button
            type="button"
            onClick={onNewBlankProject}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151928] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>مشروع فارغ</span>
          </button>
          <button
            type="button"
            onClick={exportFavorites}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151928] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير المفضلة</span>
          </button>
          <button
            type="button"
            onClick={pickRandomIdea}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>فكرة عشوائية</span>
          </button>
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: 'الكل' },
            { id: 'ai' as const, label: 'ذكاء اصطناعي' },
            { id: 'offline' as const, label: 'أوفلاين وأتمتة' },
            { id: 'web' as const, label: 'ويب وواجهات' },
            { id: 'security' as const, label: 'أمان وشبكات' },
            { id: 'system' as const, label: 'أنظمة' },
            { id: 'tools' as const, label: 'أدوات تقنية' },
            { id: 'games' as const, label: 'ألعاب ومحاكاة' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                category === tab.id
                  ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
            className="h-8.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-2.5 text-xs text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="all">كل المستويات</option>
            <option value="مبتدئ">مبتدئ</option>
            <option value="متوسط">متوسط</option>
            <option value="متقدم">متقدم</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-8.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-2.5 text-xs text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="featured">الأكثر ملاءمة</option>
            <option value="easy">الأسرع للبدء</option>
            <option value="name">الاسم</option>
          </select>

          <button
            type="button"
            onClick={() => setFavoriteOnly((v) => !v)}
            className={`inline-flex items-center gap-1 h-8.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer ${
              favoriteOnly
                ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoriteOnly ? 'fill-amber-400' : ''}`} />
            <span>المفضلة</span>
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        {filtered.length} فكرة متاحة
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1c2030] p-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            لا توجد أفكار مطابقة لهذه المرشحات.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filtered.map((idea) => {
            const isFav = favoriteIds.includes(idea.id);
            const difficultyColor =
              idea.difficulty === 'مبتدئ'
                ? 'text-emerald-600 dark:text-emerald-400'
                : idea.difficulty === 'متوسط'
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-rose-600 dark:text-rose-400';

            return (
              <motion.article
                key={idea.id}
                data-wave-container="true"
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="relative overflow-hidden flex flex-col rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#1c2030] p-4 hover:border-indigo-400/60 hover:shadow-lg transition-colors"
              >
                {shimmerCard?.id === idea.id && (
                  <span
                    key={shimmerCard.nonce}
                    className="glass-shimmer-overlay"
                    aria-hidden="true"
                  />
                )}

                <div className="flex items-center justify-between gap-2 mb-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <span>{idea.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${difficultyColor}`}>{idea.difficulty}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerWaveFromEvent(e, {
                        inkColor: !isFav ? '#fbbf24' : '#8c94ff',
                      });
                      onToggleFavorite(idea.id);
                    }}
                    className={`p-1 rounded-md cursor-pointer transition-transform active:scale-90 ${
                      isFav ? 'text-amber-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                    title={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                  >
                    <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`} />
                  </button>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                  {idea.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1 mb-3">
                  {idea.description}
                </p>

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-2.5 mb-3">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{idea.duration}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 truncate">
                    <Code2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{idea.language}</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      triggerCardShimmer(idea.id);
                      setSelectedIdea(idea);
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer active:scale-95 transition-transform"
                  >
                    تفاصيل الخطة
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerCardShimmer(idea.id);
                      onConvertToProject(idea);
                    }}
                    className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] py-2 text-xs font-bold text-[#111322] cursor-pointer active:scale-95 transition-transform"
                  >
                    تحويل إلى مشروع
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Idea Detail Modal with Animated Two-Tone Gradient */}
      <AnimatePresence>
        {selectedIdea && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={
              {
                '--tone-a': getIdeaTones(selectedIdea.category)[0],
                '--tone-b': getIdeaTones(selectedIdea.category)[1],
              } as CSSProperties
            }
            className="fixed inset-0 z-50 flex items-center justify-center dual-tone-animated-backdrop backdrop-blur-md p-4"
            onClick={() => setSelectedIdea(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-xl max-h-[88vh] rounded-[26px] dual-tone-animated-bg p-[2px] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                data-wave-container="true"
                className="relative flex flex-col max-h-[calc(88vh-4px)] rounded-[24px] bg-white/92 dark:bg-[#131726]/90 backdrop-blur-xl overflow-hidden"
              >
                {modalShimmerActive && (
                  <span
                    key={modalShimmerNonce}
                    className="glass-shimmer-overlay"
                    aria-hidden="true"
                  />
                )}

                <div className="flex items-start justify-between gap-3 dual-tone-animated-bg p-4 text-white">
                  <div>
                    <p className="text-xs text-white/90 font-semibold">
                      {selectedIdea.language} · {selectedIdea.difficulty} · {selectedIdea.duration}
                    </p>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      {selectedIdea.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        const favNow = favoriteIds.includes(selectedIdea.id);
                        triggerWaveFromEvent(e, {
                          inkColor: !favNow ? '#fbbf24' : '#8c94ff',
                        });
                        onToggleFavorite(selectedIdea.id);
                      }}
                      className="rounded-lg bg-black/25 hover:bg-black/40 p-1.5 text-white cursor-pointer active:scale-90 transition-transform"
                      title="المفضلة"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          favoriteIds.includes(selectedIdea.id)
                            ? 'fill-amber-300 text-amber-300'
                            : 'text-white'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIdea(null)}
                      className="rounded-lg bg-black/25 hover:bg-black/40 p-1.5 text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-5 overflow-y-auto space-y-4">
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {selectedIdea.description}
                  </p>

                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                      الأدوات والتقنيات المقترحة:
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {selectedIdea.tools.join(' · ')}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                      مراحل التنفيذ (تُضاف تلقائياً كقائمة مهام عند التحويل لمشروع):
                    </p>
                    <ol className="space-y-2">
                      {selectedIdea.stages.map((stage, idx) => (
                        <li
                          key={stage}
                          className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#191e31]/80 px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
                        >
                          <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="font-mono text-slate-400">{idx + 1}.</span>
                          <span>{stage}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#101423]/70 p-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerModalShimmer();
                      downloadIdea(selectedIdea, 'json');
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer active:scale-95 transition-transform"
                  >
                    تصدير JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerModalShimmer();
                      downloadIdea(selectedIdea, 'markdown');
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer active:scale-95 transition-transform"
                  >
                    تصدير Markdown
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedIdea;
                      setSelectedIdea(null);
                      onConvertToProject(target);
                    }}
                    className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer active:scale-95 transition-transform"
                  >
                    تحويل إلى مشروع مع المهام
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
