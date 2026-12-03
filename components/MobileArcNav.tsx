'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Layers,
  FolderKanban,
  BrainCircuit,
  AppWindow,
  Code2,
  FlaskConical,
  MessageSquareText,
  Boxes,
  Gauge,
  Compass,
  Globe,
  Sparkles,
  Flame,
  Timer,
  Wrench,
  NotebookPen,
  ShieldCheck,
} from 'lucide-react';
import { isSettingsPanelOwner } from '@/lib/owner-settings';
import type { UserPublic, ViewName } from '@/lib/types';

interface MobileArcNavProps {
  activeView: ViewName;
  onSelectView: (view: ViewName) => void;
  currentUser: UserPublic | null;
  ownerRestrictions?: Record<string, boolean>;
  unreadForumCount?: number;
}

interface ArcNavItem {
  id: ViewName;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
  unreadDot?: boolean;
}

function centerButtonInContainer(container: HTMLDivElement | null, btn: HTMLButtonElement | null) {
  if (!container || !btn) return;
  const cRect = container.getBoundingClientRect();
  const bRect = btn.getBoundingClientRect();
  const delta = bRect.left + bRect.width / 2 - (cRect.left + cRect.width / 2);
  container.scrollTo({
    left: container.scrollLeft + delta,
    behavior: 'smooth',
  });
}

export default function MobileArcNav({
  activeView,
  onSelectView,
  currentUser,
  ownerRestrictions,
  unreadForumCount = 0,
}: MobileArcNavProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const rafRef = useRef<number | null>(null);
  const tailTimerRef = useRef<number | null>(null);

  const canManageSettings = isSettingsPanelOwner(currentUser?.email);

  const items = useMemo<ArcNavItem[]>(() => {
    const restrictions = ownerRestrictions || {};
    const allItems: ArcNavItem[] = [
      { id: 'dashboard', label: 'لوحة التحكم', shortLabel: 'الرئيسية', icon: LayoutDashboard },
      { id: 'projects', label: 'المشاريع', shortLabel: 'المشاريع', icon: FolderKanban },
      { id: 'devtools', label: 'مختبر المطور الشامل', shortLabel: 'الأدوات', icon: Wrench },
      { id: 'catalog', label: 'الكتالوج الشامل', shortLabel: 'الكتالوج', icon: Layers },
      { id: 'models', label: 'نماذج الذكاء', shortLabel: 'النماذج', icon: BrainCircuit },
      { id: 'programs', label: 'الأدوات والبرامج', shortLabel: 'البرامج', icon: AppWindow },
      { id: 'languages', label: 'لغات البرمجة', shortLabel: 'اللغات', icon: Code2 },
      { id: 'sites', label: 'معرض المواقع المساعدة', shortLabel: 'المواقع', icon: Globe },
      { id: 'lab', label: 'مختبر الأفكار', shortLabel: 'الأفكار', icon: FlaskConical },
      {
        id: 'forum',
        label: 'المنتدى',
        shortLabel: 'المنتدى',
        icon: MessageSquareText,
        unreadDot: unreadForumCount > 0,
      },
      { id: 'stacks', label: 'بيئات العمل والقوالب', shortLabel: 'القوالب', icon: Boxes },
      { id: 'ai-mentor', label: 'الموجه الذكي AI', shortLabel: 'الموجه AI', icon: Sparkles },
      { id: 'notes', label: 'مفكرة التعلم', shortLabel: 'المفكرة', icon: NotebookPen },
      { id: 'daily-challenge', label: 'التحدي اليومي والكويز', shortLabel: 'التحدي', icon: Flame },
      { id: 'pomodoro-focus', label: 'مؤقت التركيز والدراسة', shortLabel: 'التركيز', icon: Timer },
      { id: 'roadmap', label: 'المسار المهني والمهارات', shortLabel: 'المسار', icon: Compass },
      { id: 'readiness', label: 'الجاهزية وتوافق الجهاز', shortLabel: 'الجاهزية', icon: Gauge },
    ];

    const filtered = allItems.filter((item) => {
      if (!canManageSettings && restrictions[item.id]) return false;
      return true;
    });

    if (canManageSettings) {
      filtered.push({
        id: 'owner-settings',
        label: 'إعدادات المالك الخاصة',
        shortLabel: 'المالك',
        icon: ShieldCheck,
      });
    }

    return filtered;
  }, [canManageSettings, ownerRestrictions, unreadForumCount]);

  // Compute deep semicircular arc curve across the dish on every frame during scroll/momentum
  const applyArcCurve = useCallback(() => {
    const container = scrollerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const maxRadius = Math.max(rect.width * 0.48, 120);

    for (const item of items) {
      const btn = itemRefs.current[item.id];
      if (!btn) continue;
      const bRect = btn.getBoundingClientRect();
      const itemCenter = bRect.left + bRect.width / 2;
      const norm = Math.max(-1, Math.min(1, (itemCenter - centerX) / maxRadius));
      const absNorm = Math.abs(norm);

      // True circular dome curve: center sits lifted cleanly, sides curve down deeper along a semi-circle
      const circularDrop = (1 - Math.sqrt(Math.max(0, 1 - absNorm * absNorm * 0.88))) * 34;
      const translateY = Math.round((circularDrop - 3) * 10) / 10;
      const rotateDeg = Math.round(norm * 10 * 10) / 10;
      const scale = Math.round((1.12 - absNorm * 0.24) * 1000) / 1000;
      const opacity = Math.round((1 - absNorm * 0.34) * 100) / 100;

      btn.style.transform = `translate3d(0, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`;
      btn.style.opacity = String(opacity);
    }
  }, [items]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (tailTimerRef.current !== null) {
      window.clearTimeout(tailTimerRef.current);
      tailTimerRef.current = null;
    }
  }, []);

  const handleScroll = useCallback(() => {
    if (rafRef.current === null) {
      const step = () => {
        applyArcCurve();
        rafRef.current = window.requestAnimationFrame(step);
      };
      rafRef.current = window.requestAnimationFrame(step);
    }
    if (tailTimerRef.current !== null) {
      window.clearTimeout(tailTimerRef.current);
    }
    tailTimerRef.current = window.setTimeout(() => {
      stopLoop();
      applyArcCurve();
    }, 260);
  }, [applyArcCurve, stopLoop]);

  useEffect(() => {
    const activeBtn = itemRefs.current[activeView];
    if (activeBtn) {
      centerButtonInContainer(scrollerRef.current, activeBtn);
    }
    handleScroll();
    window.addEventListener('resize', applyArcCurve);
    return () => {
      stopLoop();
      window.removeEventListener('resize', applyArcCurve);
    };
  }, [activeView, applyArcCurve, handleScroll, stopLoop]);

  return (
    <nav
      aria-label="شريط التنقل السريع للهاتف"
      className="fixed bottom-2 inset-x-2 z-40 lg:hidden pointer-events-none"
    >
      {/* Pronounced Semicircular / Funnel Frosted Glass Dish */}
      <div className="pointer-events-auto relative mx-auto max-w-lg rounded-tl-[50%_58px] rounded-tr-[50%_58px] rounded-bl-[28px] rounded-br-[28px] border border-slate-200/80 dark:border-white/[0.15] bg-white/72 dark:bg-[#131726]/76 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_14px_42px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* Top curved luminous dome highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#8c94ff]/80 to-transparent"
        />

        {/* Center semicircular focal spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 bottom-0 -translate-x-1/2 h-20 w-28 rounded-t-full bg-gradient-to-t from-indigo-500/20 via-cyan-400/12 to-transparent dark:from-[#8c94ff]/24 dark:via-cyan-400/12 blur-[2px]"
        />

        {/* Smooth 120fps Touch Momentum Scroller */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto overscroll-x-contain touch-pan-x px-[36%] pt-4 pb-6"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                type="button"
                onClick={(e) => {
                  onSelectView(item.id);
                  centerButtonInContainer(scrollerRef.current, e.currentTarget);
                }}
                className="group relative flex flex-col items-center justify-center gap-1 min-w-[66px] py-1.5 px-1.5 rounded-2xl cursor-pointer shrink-0 select-none will-change-transform origin-bottom"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-2xl border border-indigo-400/55 dark:border-[#8c94ff]/50 bg-gradient-to-b from-indigo-500/22 to-cyan-500/10 dark:from-[#8c94ff]/28 dark:to-cyan-500/12 shadow-[0_6px_18px_rgba(99,102,241,0.25)] transition-opacity duration-200"
                  />
                )}

                <span
                  className={`relative flex h-9 w-9 items-center justify-center rounded-2xl transition-all duration-200 group-active:scale-90 ${
                    isActive
                      ? 'bg-gradient-to-br from-[#8c94ff] to-cyan-400 text-[#111322] shadow-md shadow-indigo-500/30'
                      : 'bg-slate-200/70 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.unreadDot && (
                    <span
                      className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#131726]"
                      aria-hidden="true"
                    />
                  )}
                </span>

                <span
                  className={`text-[10px] leading-tight truncate max-w-[64px] transition-colors duration-200 ${
                    isActive
                      ? 'font-bold text-indigo-700 dark:text-white'
                      : 'font-medium text-slate-600 dark:text-[#9ea6c2]'
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subtle dish bottom edge handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto mb-1.5 h-1 w-14 rounded-full bg-slate-400/35 dark:bg-white/20"
        />
      </div>
    </nav>
  );
}
