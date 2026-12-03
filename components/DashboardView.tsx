'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { triggerWaveFromEvent } from '@/components/WaveRipple';
import {
  Plus,
  Star,
  ArrowLeft,
  Boxes,
  FolderKanban,
  BrainCircuit,
  AppWindow,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Globe,
  Lock,
  Cpu,
  Flame,
  Trophy,
  Award,
  Wrench,
  NotebookPen,
  PlayCircle,
  ExternalLink,
  Timer,
  Layers,
} from 'lucide-react';
import {
  categoryMeta,
  evaluateHardwareCompatibility,
  evaluateItemReadiness,
  formatBytesFromMB,
  getChecklistProgress,
} from '@/lib/format';
import {
  BADGE_CATALOG,
  buildActivityHeatmap,
  buildWeeklyLeaderboard,
  getDailySpotlightSite,
  getRankInfo,
} from '@/lib/retention';
import type {
  ActivityEntry,
  AtlasItem,
  ForumThread,
  HardwareProfile,
  HelpfulSite,
  ItemCategory,
  LocalRetentionState,
  TechStack,
  UserPublic,
  ViewName,
} from '@/lib/types';

interface DashboardViewProps {
  items: AtlasItem[];
  stacks: TechStack[];
  sites: HelpfulSite[];
  forumThreads: ForumThread[];
  activities: ActivityEntry[];
  currentUser: UserPublic | null;
  hardwareProfile: HardwareProfile;
  retention: LocalRetentionState;
  todayKey: string;
  ownerRestrictions?: Record<string, boolean>;
  isSettingsOwner?: boolean;
  onNavigate: (view: ViewName) => void;
  onOpenNewItem: () => void;
  onOpenItemDetail: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenExportStack: (stackId: string) => void;
  onResumeLastWork: () => void;
  onToggleSiteBookmark: (siteId: string) => void;
}

const AVATAR_COLORS = [
  'bg-sky-500',
  'bg-orange-500',
  'bg-amber-400 text-slate-900',
  'bg-violet-500',
  'bg-emerald-500',
];

export default function DashboardView({
  items,
  stacks,
  sites,
  forumThreads,
  activities,
  currentUser,
  hardwareProfile,
  retention,
  todayKey,
  ownerRestrictions,
  isSettingsOwner = false,
  onNavigate,
  onOpenNewItem,
  onOpenItemDetail,
  onToggleFavorite,
  onOpenExportStack,
  onResumeLastWork,
  onToggleSiteBookmark,
}: DashboardViewProps) {
  const [filterTab, setFilterTab] = useState<'all' | 'mine' | ItemCategory | 'favorite'>('all');
  const [showInsights, setShowInsights] = useState(false);
  const [insightTab, setInsightTab] = useState<'overview' | 'activity' | 'community'>('overview');

  const projectItems = items.filter((i) => i.category === 'project');
  const modelItems = items.filter((i) => i.category === 'model');
  const programItems = items.filter((i) => i.category === 'program');
  const myItems = currentUser ? items.filter((i) => i.ownerId === currentUser.id) : [];
  const favItems = items.filter((i) => i.favorite);

  const compatibleCount = items.filter(
    (i) => evaluateHardwareCompatibility(i, hardwareProfile).status === 'optimal'
  ).length;

  const filteredItems = items
    .filter((item) => {
      if (filterTab === 'favorite') return item.favorite;
      if (filterTab === 'mine') return currentUser ? item.ownerId === currentUser.id : false;
      if (filterTab === 'all') return true;
      return item.category === filterTab;
    })
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 6);

  const tabs: Array<{
    id: 'all' | 'mine' | ItemCategory | 'favorite';
    label: string;
    count: number;
  }> = [
    { id: 'all', label: 'الكل', count: items.length },
    ...(currentUser
      ? [{ id: 'mine' as const, label: 'مشاريعي', count: myItems.length }]
      : [{ id: 'project' as const, label: 'المشاريع', count: projectItems.length }]),
    { id: 'model', label: 'النماذج', count: modelItems.length },
    { id: 'program', label: 'الأدوات', count: programItems.length },
    { id: 'favorite', label: 'المفضلة', count: favItems.length },
  ];

  const rankInfo = getRankInfo(retention.xp);
  const dailySpotlight = getDailySpotlightSite(sites, todayKey);
  const heatmapCells = buildActivityHeatmap(retention.activityCounts, 84);
  const activeDaysCount = Object.values(retention.activityCounts).filter((c) => c > 0).length;
  const leaderboard = buildWeeklyLeaderboard(items, forumThreads, currentUser, retention.xp);
  const solvedToday = retention.solvedChallengeDates.includes(todayKey);

  const isRestricted = (key: string) => !isSettingsOwner && Boolean(ownerRestrictions?.[key]);
  const hideNotes = isRestricted('notes');
  const hideDailyChallenge = isRestricted('daily-challenge');
  const hidePomodoro = isRestricted('pomodoro-focus');
  const hideRoadmap = isRestricted('roadmap');
  const hideReadiness = isRestricted('readiness');
  const hideAddProject = isRestricted('btn:add-project');
  const hideHeatmap = isRestricted('dashboard:heatmap');
  const hideLeaderboard = isRestricted('dashboard:leaderboard');

  const canResumeTarget = retention.resumeTarget && !isRestricted(retention.resumeTarget.view);

  return (
    <div className="space-y-6 pb-10">
      {/* 1. Core Concept Hero — Clean, Calm, Primary Focus */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-indigo-600 dark:text-[#8c94ff]">
              الفكرة الرئيسية · منصة عمل تقنية متكاملة في المتصفح
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              مختبر المطور ومكتبة المشاريع دون تثبيت برامج
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-[#838ba7] leading-relaxed">
              نفّذ مهامك البرمجية اليومية مباشرة من المتصفح عبر 58 أداة هندسية، واستكشف المشاريع الجاهزة وبيئات العمل في واجهة عربية هادئة وواضحة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('devtools')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#111322] shadow-md shadow-indigo-500/15 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Wrench className="w-4 h-4" />
              <span>فتح مختبر المطور (58)</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] hover:border-[#8c94ff]/60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-[#8c94ff]" />
              <span>الكتالوج والمشاريع</span>
            </button>

            {canResumeTarget && (
              <button
                type="button"
                onClick={onResumeLastWork}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 dark:border-[#8c94ff]/30 bg-indigo-50/70 dark:bg-[#25293e] px-3.5 py-2.5 text-xs font-semibold text-indigo-700 dark:text-[#a8afff] hover:border-[#8c94ff] cursor-pointer whitespace-nowrap"
                title={`استئناف: ${retention.resumeTarget?.title}`}
              >
                <PlayCircle className="w-4 h-4" />
                <span>أكمل من حيث توقفت</span>
              </button>
            )}
          </div>
        </div>

        {/* Minimal Single-Line Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-white/[0.06] text-xs text-slate-500 dark:text-[#838ba7]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 tabular-nums">
            <span>
              <strong className="text-slate-900 dark:text-white">{items.length}</strong> مشروع وأداة
            </span>
            <span>
              <strong className="text-slate-900 dark:text-white">{stacks.length}</strong> بيئات عمل
            </span>
            <span>
              <strong className="text-slate-900 dark:text-white">{sites.length}</strong> موقعاً تقنياً
            </span>
            {!hideReadiness && (
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#8c94ff]" />
                <span>
                  {compatibleCount} متوافق لجهازك ({hardwareProfile.ramGB} GB)
                </span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 tabular-nums">
            <span className="font-semibold text-indigo-600 dark:text-[#8c94ff]">
              L{rankInfo.level} · {retention.xp} XP
            </span>
            <span className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 font-semibold">
              <Flame className="w-3.5 h-3.5" />
              <span>{retention.streakDays} يوم</span>
            </span>
          </div>
        </div>
      </section>

      {/* 2. Clean Projects & Archive Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              أحدث المشاريع والأرشيف
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#838ba7] mt-0.5">
              بطاقات مبسطة لأهم المشاريع والنماذج والأدوات المنشورة.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!hideAddProject && (
              <button
                type="button"
                onClick={onOpenNewItem}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-[#111322] hover:opacity-90 px-3.5 py-2 text-xs font-bold transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة مشروع</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#8c94ff] cursor-pointer whitespace-nowrap"
            >
              <span>عرض الكل</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clean Filter Tabs */}
        <div className="flex flex-wrap items-center gap-4 border-b border-slate-200 dark:border-white/[0.06]">
          {tabs.map((tab) => {
            const active = filterTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`relative flex items-center gap-1.5 pb-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-indigo-600 dark:text-white'
                    : 'text-slate-500 dark:text-[#7c849f] hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums text-[11px] opacity-75">({tab.count})</span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-indigo-600 dark:bg-[#8c94ff]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Minimalist 3-Column Cards */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/[0.1] bg-white dark:bg-[#1a1e2e] p-10 text-center">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              لا توجد عناصر في هذا التصنيف حالياً.
            </p>
            {!hideAddProject && (
              <button
                type="button"
                onClick={onOpenNewItem}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة عنصر جديد</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const meta = categoryMeta(item.category);
              const readiness = evaluateItemReadiness(item);
              const isReady = readiness.score >= 80;
              const checklistStats = getChecklistProgress(item.checklist);

              const PreviewIcon =
                item.category === 'project'
                  ? FolderKanban
                  : item.category === 'model'
                    ? BrainCircuit
                    : AppWindow;

              return (
                <motion.article
                  key={item.id}
                  data-wave-container="true"
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  onClick={() => onOpenItemDetail(item.id)}
                  className="relative rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 hover:border-indigo-400/50 dark:hover:border-[#8c94ff]/40 transition-colors cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#25293e] text-indigo-600 dark:text-[#8c94ff]">
                        <PreviewIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {item.name}
                          </h3>
                          {item.visibility === 'private' ? (
                            <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                          ) : (
                            <Globe className="w-3 h-3 text-emerald-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-[#7c849f] mt-0.5 truncate">
                          {meta.name} · {item.platform || item.version || 'v1.0'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerWaveFromEvent(e, {
                          inkColor: !item.favorite ? '#fbbf24' : '#8c94ff',
                        });
                        onToggleFavorite(item.id);
                      }}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                        item.favorite
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                      title={item.favorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                    >
                      <Star className={`w-3.5 h-3.5 ${item.favorite ? 'fill-amber-400' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-white/[0.05] text-[11px]">
                    <span className="text-slate-500 dark:text-[#838ba7] truncate tabular-nums">
                      {item.ownerName}
                      {item.sizeMB > 0 ? ` · ${formatBytesFromMB(item.sizeMB)}` : ''}
                      {checklistStats.total > 0 ? ` · ${checklistStats.percent}%` : ''}
                    </span>

                    <span
                      className={`font-semibold shrink-0 ${
                        isReady
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-sky-600 dark:text-[#7fb5ff]'
                      }`}
                    >
                      {isReady ? 'جاهز' : 'قيد التطوير'}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Progressive Disclosure — Optional Secondary Insights Drawer */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030]">
        <button
          type="button"
          onClick={() => setShowInsights((prev) => !prev)}
          className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-right cursor-pointer hover:bg-slate-50/70 dark:hover:bg-white/[0.02] rounded-2xl transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              ملخص النشاط، ترشيح اليوم، وبيئات العمل
            </span>
            <span className="text-[11px] text-slate-400 dark:text-[#7c849f] hidden sm:inline">
              (اختياري — للحفاظ على هدوء لوحة التحكم)
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] shrink-0">
            <span>{showInsights ? 'إخفاء التفاصيل' : 'عرض المزيد'}</span>
            {showInsights ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showInsights && (
          <div className="border-t border-slate-100 dark:border-white/[0.06] p-5 space-y-5">
            {/* Insight Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setInsightTab('overview')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  insightTab === 'overview'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-[#25293e] dark:text-[#a8afff]'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                ترشيح اليوم وبيئات العمل
              </button>
              {!hideHeatmap && (
                <button
                  type="button"
                  onClick={() => setInsightTab('activity')}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    insightTab === 'activity'
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-[#25293e] dark:text-[#a8afff]'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  خريطة النشاط والشارات
                </button>
              )}
              <button
                type="button"
                onClick={() => setInsightTab('community')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  insightTab === 'community'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-[#25293e] dark:text-[#a8afff]'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                المجتمع والصدارة
              </button>
            </div>

            {insightTab === 'overview' && (
              <div className="space-y-4">
                {/* Quick Shortcuts honoring restrictions */}
                <div className="flex flex-wrap items-center gap-2">
                  {!hideDailyChallenge && (
                    <button
                      type="button"
                      onClick={() => onNavigate('daily-challenge')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>{solvedToday ? 'التحدي اليومي (منجز)' : 'تحدي اليوم (+25 XP)'}</span>
                    </button>
                  )}
                  {!hideNotes && (
                    <button
                      type="button"
                      onClick={() => onNavigate('notes')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
                    >
                      <NotebookPen className="w-3.5 h-3.5 text-cyan-500" />
                      <span>مفكرة التعلم ({retention.notes.length})</span>
                    </button>
                  )}
                  {!hidePomodoro && (
                    <button
                      type="button"
                      onClick={() => onNavigate('pomodoro-focus')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:border-emerald-400 cursor-pointer"
                    >
                      <Timer className="w-3.5 h-3.5" />
                      <span>مؤقت التركيز ({retention.pomodoroSessions})</span>
                    </button>
                  )}
                  {!hideRoadmap && (
                    <button
                      type="button"
                      onClick={() => onNavigate('roadmap')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
                    >
                      <span>المسار المهني والمهارات</span>
                    </button>
                  )}
                  {!hideReadiness && (
                    <button
                      type="button"
                      onClick={() => onNavigate('readiness')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
                    >
                      <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                      <span>توافق الجهاز</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dailySpotlight && (
                    <div
                      data-wave-container="true"
                      className="relative rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#161926] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                            ترشيح اليوم · {dailySpotlight.pricing}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              const isFav = retention.siteBookmarks.includes(dailySpotlight.id);
                              triggerWaveFromEvent(e, {
                                inkColor: !isFav ? '#fbbf24' : '#8c94ff',
                              });
                              onToggleSiteBookmark(dailySpotlight.id);
                            }}
                            className={`p-1 rounded-md cursor-pointer ${
                              retention.siteBookmarks.includes(dailySpotlight.id)
                                ? 'text-amber-500'
                                : 'text-slate-400 hover:text-amber-500'
                            }`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                retention.siteBookmarks.includes(dailySpotlight.id)
                                  ? 'fill-amber-400'
                                  : ''
                              }`}
                            />
                          </button>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                          {dailySpotlight.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-[#838ba7] mt-0.5 line-clamp-1">
                          {dailySpotlight.summary}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-white/[0.05]">
                        <a
                          href={dailySpotlight.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                        >
                          <span>زيارة الموقع</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onNavigate('sites')}
                          className="text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          تصفح {sites.length} موقع
                        </button>
                      </div>
                    </div>
                  )}

                  {stacks.length > 0 && (
                    <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#161926] p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          بيئات العمل الجاهزة
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate('stacks')}
                          className="text-[11px] font-medium text-indigo-600 dark:text-[#8c94ff] hover:underline cursor-pointer"
                        >
                          عرض الكل
                        </button>
                      </div>
                      {stacks.slice(0, 2).map((stack) => {
                        const stackItems = items.filter((item) => stack.itemIds.includes(item.id));
                        return (
                          <button
                            key={stack.id}
                            type="button"
                            onClick={() => onOpenExportStack(stack.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-white/[0.05] bg-white dark:bg-[#1c2030] px-3 py-2 text-right hover:border-[#8c94ff]/50 cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Boxes className="w-4 h-4 text-[#8c94ff] shrink-0" />
                              <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {stack.name}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                              {stackItems.length} مكونات
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {insightTab === 'activity' && !hideHeatmap && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                    {activeDaysCount} يوم نشط مسجل (آخر 12 أسبوعاً)
                  </span>
                  <span className="text-slate-500 dark:text-[#838ba7]">
                    {retention.unlockedBadgeIds.length} / {BADGE_CATALOG.length} شارات مفتوحة
                  </span>
                </div>
                <div className="overflow-x-auto pb-1">
                  <div className="grid grid-flow-col grid-rows-7 gap-1.5 min-w-[460px]">
                    {heatmapCells.map((cell) => {
                      const bg =
                        cell.level === 0
                          ? 'bg-slate-100 dark:bg-[#24293d]'
                          : cell.level === 1
                            ? 'bg-indigo-200 dark:bg-indigo-900/75'
                            : cell.level === 2
                              ? 'bg-indigo-400 dark:bg-indigo-700'
                              : cell.level === 3
                                ? 'bg-indigo-500 dark:bg-indigo-500'
                                : 'bg-[#8c94ff]';
                      return (
                        <div
                          key={cell.dateKey}
                          title={`${cell.dateKey} · ${cell.count} نشاط`}
                          className={`h-3.5 w-3.5 rounded-[3px] ${bg}`}
                        />
                      );
                    })}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {BADGE_CATALOG.map((badge) => {
                    const unlocked = retention.unlockedBadgeIds.includes(badge.id);
                    return (
                      <span
                        key={badge.id}
                        title={badge.hint}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold border ${
                          unlocked
                            ? 'border-amber-400/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                            : 'border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#151928] text-slate-400 opacity-65'
                        }`}
                      >
                        <Award className="w-3 h-3 shrink-0" />
                        <span>{badge.title}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {insightTab === 'community' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!hideLeaderboard && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      <span>لوحة الصدارة الأسبوعية</span>
                    </h4>
                    <div className="space-y-2">
                      {leaderboard.slice(0, 4).map((member, index) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#161926] px-3 py-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs font-bold text-slate-400 w-4 tabular-nums">
                              {index + 1}
                            </span>
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                                AVATAR_COLORS[index % AVATAR_COLORS.length]
                              }`}
                            >
                              {member.initials}
                            </span>
                            <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {member.name}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-indigo-600 dark:text-[#8c94ff] tabular-nums">
                            {member.points} XP
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      آخر نشاط المجتمع
                    </h4>
                    <button
                      type="button"
                      onClick={() => onNavigate('forum')}
                      className="text-[11px] font-medium text-indigo-600 dark:text-[#8c94ff] hover:underline cursor-pointer"
                    >
                      المنتدى
                    </button>
                  </div>
                  <div className="space-y-2">
                    {activities.slice(0, 4).map((act, index) => {
                      const avatarClass = AVATAR_COLORS[index % AVATAR_COLORS.length];
                      const initial = (act.actorName || act.text).trim().slice(0, 1) || 'أ';
                      return (
                        <div
                          key={act.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#161926] px-3 py-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${avatarClass}`}
                            >
                              {initial}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {act.text}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">{act.time}</p>
                            </div>
                          </div>
                          <ChevronLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
