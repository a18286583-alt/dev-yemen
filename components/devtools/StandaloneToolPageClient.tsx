'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Moon, Sun, Wrench } from 'lucide-react';
import DevToolsHub from '@/components/devtools/DevToolsHub';
import DevToolRenderer from '@/components/devtools/DevToolRenderer';
import { getToolBySlug } from '@/lib/devtools/registry';
import type { DevToolId } from '@/lib/devtools/types';
import {
  DEFAULT_RETENTION_STATE,
  getTodayDateKey,
  getYesterdayDateKey,
  loadLocalRetentionState,
  recordActivityUpdate,
  saveLocalRetentionState,
} from '@/lib/retention';
import { loadSavedTheme, saveTheme } from '@/lib/storage';
import type { LocalRetentionState } from '@/lib/types';

export default function StandaloneToolPageClient({ slug }: { slug?: string }) {
  const router = useRouter();
  const [retention, setRetention] = useState<LocalRetentionState>(DEFAULT_RETENTION_STATE);
  const [todayKey, setTodayKey] = useState('2026-11-29');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [toasts, setToasts] = useState<Array<{ id: string; message: string }>>([]);

  const tool = slug ? getToolBySlug(slug) : undefined;

  useEffect(() => {
    const savedTheme = loadSavedTheme();
    const savedRetention = loadLocalRetentionState();
    const currentDay = getTodayDateKey();
    const timer = window.setTimeout(() => {
      setTheme(savedTheme);
      setRetention(savedRetention);
      setTodayKey(currentDay);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const toast = useCallback((message: string) => {
    const id = `t-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3000);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  const handleToggleFavorite = (toolId: string) => {
    setRetention((prev) => {
      const exists = prev.favoriteToolIds.includes(toolId);
      const nextFavs = exists
        ? prev.favoriteToolIds.filter((id) => id !== toolId)
        : [toolId, ...prev.favoriteToolIds];
      const next = { ...prev, favoriteToolIds: nextFavs };
      saveLocalRetentionState(next);
      return next;
    });
    toast('تم تحديث قائمة الأدوات المفضلة.');
  };

  const handleToolUsed = (toolId: string, label: string) => {
    const currentDay = getTodayDateKey();
    const yesterday = getYesterdayDateKey();
    setTodayKey(currentDay);

    let earned = 0;
    setRetention((prev) => {
      const { next, awardedXp } = recordActivityUpdate(prev, {
        xpDelta: 10,
        todayKey: currentDay,
        yesterdayKey: yesterday,
        toolId,
      });
      earned = awardedXp;
      saveLocalRetentionState(next);
      return next;
    });

    if (earned > 0) {
      toast(`تم تشغيل ${label} (+${earned} XP)`);
    }
  };

  const handleJumpToTool = useCallback(
    (id: DevToolId) => {
      router.push(`/devtools/${id}`);
    },
    [router]
  );

  const usedToday =
    retention.lastToolXpDate === todayKey ? retention.usedToolIdsToday : [];

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#12141e] text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-white/[0.06] bg-white/90 dark:bg-[#171a26]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 h-16">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1c2030] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] whitespace-nowrap"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>أطلس التقنية</span>
            </Link>

            <Link
              href="/devtools"
              className="inline-flex items-center gap-2 min-w-0 text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-[#8c94ff]"
            >
              <Wrench className="w-4 h-4 text-[#8c94ff] shrink-0" />
              <span className="truncate">مختبر المطور الشامل — ATLAS DEVELOPER HUB</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] tabular-nums">
              {retention.xp} XP · {usedToday.length} اليوم
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1c2030] p-2 text-slate-600 dark:text-slate-300 hover:border-[#8c94ff] cursor-pointer"
              aria-label="تبديل المظهر"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        {tool ? (
          <DevToolRenderer
            tool={tool}
            isFavorite={retention.favoriteToolIds.includes(tool.id)}
            onToggleFavorite={handleToggleFavorite}
            onJumpToTool={handleJumpToTool}
            hideStandaloneLink
            onToolUsed={handleToolUsed}
            onToast={toast}
          />
        ) : (
          <DevToolsHub
            favoriteToolIds={retention.favoriteToolIds}
            recentToolIds={retention.recentToolIds}
            usedToolIdsToday={usedToday}
            toolUsageCounts={retention.toolUsageCounts}
            onToggleFavorite={handleToggleFavorite}
            onOpenTool={handleJumpToTool}
            standaloneMode
          />
        )}
      </main>

      {toasts.length > 0 && (
        <div className="fixed top-20 left-4 z-50 flex flex-col gap-2 pointer-events-none" aria-live="polite">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="pointer-events-auto rounded-xl border border-[#8c94ff]/50 bg-white dark:bg-[#1c2030] px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white shadow-lg"
            >
              {t.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
