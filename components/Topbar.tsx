'use client';

import type { RefObject } from 'react';
import { Menu, Search, MessageSquareText, Compass } from 'lucide-react';
import { motion } from 'motion/react';
import type { UserPublic, ViewName } from '@/lib/types';

interface TopbarProps {
  activeView: ViewName;
  currentUser: UserPublic | null;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  unreadForumCount?: number;
  onOpenMobileMenu: () => void;
  onNavigate: (view: ViewName) => void;
}

const VIEW_TITLES: Record<ViewName, [string, string]> = {
  dashboard: ['أطلس التقنية', 'مساحتك المركّزة للمشاريع وبيئات العمل'],
  catalog: ['الكتالوج الشامل للمجتمع', 'تصفح المشاريع والنماذج والأدوات المنشورة'],
  projects: ['مشاريع المجتمع وأعمالي', 'نشر المشاريع ومتابعة خطط التنفيذ'],
  models: ['نماذج الذكاء والأصول', 'تقدير VRAM/RAM وفحص التوافق مع جهازك'],
  programs: ['الأدوات والبرامج', 'أدوات المطورين وتطبيقات سطح المكتب وCLI'],
  languages: ['مكتبة لغات البرمجة', 'مراجع التعلم وأفكار المشاريع'],
  sites: ['معرض المواقع المساعدة', 'دليل منصة أطلس التقنية للمبتدئين والمطورين'],
  lab: ['مختبر الأفكار', 'حوّل الأفكار إلى مشاريع بمراحل عمل واضحة'],
  forum: ['منتدى أطلس التقنية', 'مجتمع النقاش وتبادل الخبرات بين المطورين'],
  stacks: ['بيئات العمل والقوالب', 'بناء وتنزيل قوالب الانطلاق السريع الجاهزة'],
  readiness: ['الجاهزية وتوافق الجهاز', 'فحص جودة المشاريع ومطابقة مواصفات جهازك'],
  'ai-mentor': ['الموجه الذكي لطلاب IT', 'استشر الذكاء الاصطناعي في البرمجة واختيار مشاريع التخرج'],
  roadmap: ['المسار المهني وخريطة المهارات', 'تتبع تقدمك في Full-Stack وAI والأنظمة والسحابة'],
  'daily-challenge': ['التحدي اليومي والكويز', 'اختبر معلوماتك البرمجية واكسب نقاط XP وسلسلة الحماس'],
  'pomodoro-focus': ['مؤقت التركيز الدراسي', 'نظم جلسات دراستك وبرمجتك بأسلوب بومودورو للإنتاجية العالية'],
  devtools: ['صندوق أدوات المطور اليومية', 'مختبر أدوات البرمجة والأنظمة والواجهات والأبحاث في المتصفح'],
  notes: ['مفكرة التعلم والملاحظات', 'دوّن ملاحظاتك التقنية واربطها بالمشاريع والمواقع واللغات'],
  'owner-settings': ['لوحة إعدادات المالك الخاصة', 'تقييد وإتاحة الواجهات والأزرار والأفكار لحساب المالك'],
};

export default function Topbar({
  activeView,
  currentUser,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  searchInputRef,
  unreadForumCount = 0,
  onOpenMobileMenu,
  onNavigate,
}: TopbarProps) {
  const [defaultTitle, defaultSubtitle] = VIEW_TITLES[activeView];
  const title =
    activeView === 'dashboard' && currentUser
      ? `أهلاً بك، ${currentUser.name}`
      : defaultTitle;
  const subtitle =
    activeView === 'dashboard' && currentUser
      ? `${currentUser.roleTitle} — أطلس التقنية`
      : defaultSubtitle;

  const isForumActive = activeView === 'forum';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 dark:border-white/[0.08] bg-white/70 dark:bg-[#131624]/68 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_8px_32px_rgba(15,23,42,0.05)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.38)] transition-colors">
      <div className="mx-auto flex h-16 max-w-[1920px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Start: Brand + Active View Identity (+ mobile drawer icon only below lg) */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 dark:border-white/[0.1] bg-white/60 dark:bg-white/[0.05] text-slate-700 dark:text-slate-200 backdrop-blur-md hover:border-[#8c94ff]/60 transition-colors cursor-pointer"
            aria-label="فتح قائمة التنقل"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div
            onClick={() => onNavigate('dashboard')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onNavigate('dashboard');
            }}
            className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8f94fb] via-[#6d74f7] to-[#38bdf8] text-white shadow-md shadow-indigo-500/20 cursor-pointer hover:scale-[1.03] transition-transform"
            aria-label="العودة للوحة التحكم"
          >
            <Compass className="w-4.5 h-4.5" />
          </div>

          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {title}
            </h1>
            <p className="hidden md:block text-[11px] text-slate-500 dark:text-[#8b93b0] truncate">
              {subtitle}
            </p>
          </div>
        </div>

        {/* End: Strictly Search Input + Forum Button ("المنتدى") */}
        <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end max-w-md sm:max-w-none">
          <label className="relative flex flex-1 sm:w-64 md:w-72 items-center gap-2 rounded-2xl border border-slate-200/80 dark:border-white/[0.1] bg-white/65 dark:bg-white/[0.05] px-3.5 h-10 backdrop-blur-md focus-within:border-[#8c94ff] focus-within:bg-white/90 dark:focus-within:bg-[#1a1e30]/90 focus-within:shadow-[0_0_0_3px_rgba(140,148,255,0.16)] transition-all">
            <Search className="w-4 h-4 text-slate-400 dark:text-[#7c84a2] shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSearchSubmit();
              }}
              placeholder="ابحث في المشاريع والمجتمع..."
              className="w-full bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-[#727a96] outline-none"
            />
            <kbd className="hidden md:inline-flex h-5 items-center rounded-md border border-slate-200/80 dark:border-white/[0.1] bg-slate-100/70 dark:bg-white/[0.05] px-1.5 text-[10px] font-mono text-slate-400 dark:text-[#7c84a2]">
              /
            </kbd>
          </label>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate('forum')}
            className={`group relative overflow-hidden inline-flex items-center gap-2 h-10 rounded-2xl px-4 text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap backdrop-blur-md ${
              isForumActive
                ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 shadow-[0_8px_28px_rgba(245,158,11,0.38)] border border-amber-200/80'
                : 'border border-amber-400/55 dark:border-amber-400/45 bg-gradient-to-l from-amber-50/85 via-white/75 to-yellow-50/80 dark:from-amber-500/15 dark:via-[#1b1922]/75 dark:to-yellow-500/10 text-amber-900 dark:text-amber-200 shadow-[0_4px_20px_rgba(245,158,11,0.16)] hover:border-amber-400 hover:shadow-[0_6px_26px_rgba(245,158,11,0.3)]'
            }`}
            aria-label="المنتدى"
          >
            <MessageSquareText
              className={`relative z-10 w-4 h-4 shrink-0 ${
                isForumActive ? 'text-slate-950' : 'text-amber-600 dark:text-amber-300'
              }`}
            />
            <span className="relative z-10">المنتدى</span>
            {unreadForumCount > 0 && (
              <span
                className="relative z-10 inline-flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white/80 dark:ring-[#131624]"
                aria-hidden="true"
              />
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
