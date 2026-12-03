'use client';

import { useMemo, useState } from 'react';
import {
  Wrench,
  NotebookPen,
  X,
  ChevronLeft,
  CheckCircle2,
  Search,
  Star,
} from 'lucide-react';
import {
  DEV_TOOL_CATEGORIES,
  DEV_TOOLS_REGISTRY,
  searchDevTools,
} from '@/lib/devtools/registry';
import type { DevToolId } from '@/lib/devtools/types';
import DevToolIcon from '@/components/DevToolIcon';
import type { ViewName } from '@/lib/types';

interface LeftToolsBarProps {
  activeView: ViewName;
  activeTool: DevToolId | null;
  favoriteToolIds: string[];
  usedToolIdsToday: string[];
  xp: number;
  streakDays: number;
  notesCount: number;
  ownerRestrictions?: Record<string, boolean>;
  isSettingsOwner?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectTool: (toolId: DevToolId | null) => void;
  onNavigate: (view: ViewName) => void;
}

export default function LeftToolsBar({
  activeView,
  activeTool,
  favoriteToolIds,
  usedToolIdsToday,
  notesCount,
  ownerRestrictions,
  isSettingsOwner = false,
  mobileOpen,
  onCloseMobile,
  onSelectTool,
  onNavigate,
}: LeftToolsBarProps) {
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [showAllTools, setShowAllTools] = useState(false);

  const visibleTools = useMemo(
    () => searchDevTools(sidebarQuery, 'all'),
    [sidebarQuery]
  );

  const favoriteTools = useMemo(
    () => visibleTools.filter((t) => favoriteToolIds.includes(t.id)),
    [visibleTools, favoriteToolIds]
  );

  const shouldShowCategories = showAllTools || sidebarQuery.trim().length > 0;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm xl:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="أدوات المطور اليومية"
        className={`fixed inset-y-0 left-0 z-50 flex w-[256px] xl:w-[232px] flex-col border-r border-slate-200/70 dark:border-white/[0.08] bg-white/75 dark:bg-[#141724]/72 backdrop-blur-2xl backdrop-saturate-150 px-3 py-4 transition-transform duration-300 xl:sticky xl:top-16 xl:z-30 xl:h-[calc(100vh-4rem)] xl:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-1.5 pb-3.5 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-[#25293e] text-indigo-600 dark:text-[#8c94ff]">
              <Wrench className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                أدوات المطور السريعة
              </p>
              <p className="text-[10px] text-slate-500 dark:text-[#7c849f] tabular-nums">
                {DEV_TOOLS_REGISTRY.length} أداة متوفرة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="xl:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
            aria-label="إغلاق شريط الأدوات"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sidebar Quick Search */}
        <label className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 h-8 focus-within:border-[#8c94ff]">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            type="search"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder="بحث سريع بالأدوات..."
            className="w-full bg-transparent text-[11px] text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
          />
        </label>

        {/* Scrollable Tools Catalog */}
        <div className="mt-3 flex-1 space-y-3 overflow-y-auto px-0.5 pb-2">
          {favoriteTools.length > 0 && (
            <div className="space-y-1">
              <p className="flex items-center gap-1 px-2 text-[10px] font-bold tracking-wide text-amber-500">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>المفضلة</span>
              </p>
              {favoriteTools.map((tool) => {
                const isActive = activeView === 'devtools' && activeTool === tool.id;
                return (
                  <button
                    key={`fav-${tool.id}`}
                    type="button"
                    onClick={() => {
                      onSelectTool(tool.id);
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-right text-[11px] font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-[#25293e] dark:text-[#a8afff] font-semibold'
                        : 'text-slate-600 dark:text-[#8b92ad] hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <DevToolIcon id={tool.id} className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                      <span className="truncate">{tool.shortTitleAr}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {!shouldShowCategories ? (
            <button
              type="button"
              onClick={() => setShowAllTools(true)}
              className="flex w-full items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-white/[0.1] py-2 text-[11px] font-semibold text-slate-500 dark:text-[#838ba7] hover:border-[#8c94ff] hover:text-[#8c94ff] transition-colors cursor-pointer"
            >
              عرض كل التصنيفات ({DEV_TOOLS_REGISTRY.length})
            </button>
          ) : (
            <>
              {sidebarQuery.trim().length === 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllTools(false)}
                  className="flex w-full items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] py-1.5 text-[11px] font-semibold text-slate-500 dark:text-[#838ba7] hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  طي القائمة (إبقاء المفضلة فقط)
                </button>
              )}
              {DEV_TOOL_CATEGORIES.map((category) => {
                const groupTools = visibleTools.filter((t) => t.category === category.id);
                if (groupTools.length === 0) return null;
                return (
                  <div key={category.id} className="space-y-1">
                    <p className="px-2 text-[10px] font-bold tracking-wide text-slate-400 dark:text-[#6e7590]">
                      {category.label}
                    </p>
                    {groupTools.map((tool) => {
                      const isActive = activeView === 'devtools' && activeTool === tool.id;
                      const usedToday = usedToolIdsToday.includes(tool.id);

                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            onSelectTool(tool.id);
                            onCloseMobile();
                          }}
                          title={tool.description}
                          className={`group flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-right text-[11px] font-medium transition-all cursor-pointer ${
                            isActive
                              ? 'bg-indigo-50 text-indigo-700 dark:bg-[#25293e] dark:text-[#a8afff] font-semibold'
                              : 'text-slate-600 dark:text-[#8b92ad] hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <DevToolIcon
                              id={tool.id}
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isActive
                                  ? 'text-indigo-600 dark:text-[#969eff]'
                                  : 'text-slate-400 dark:text-[#6e7590] group-hover:text-slate-700 dark:group-hover:text-slate-200'
                              }`}
                            />
                            <span className="truncate">{tool.shortTitleAr}</span>
                          </span>

                          <span className="flex items-center gap-1 shrink-0">
                            {usedToday && (
                              <CheckCircle2
                                className="w-3 h-3 text-emerald-500"
                                aria-label="مستخدم اليوم"
                              />
                            )}
                            {isActive && (
                              <ChevronLeft className="w-3.5 h-3.5 text-indigo-500 dark:text-[#969eff]" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer Quick Shortcuts */}
        {!(!isSettingsOwner && Boolean(ownerRestrictions?.['notes'])) && (
          <div className="mt-2 border-t border-slate-200 dark:border-white/[0.06] pt-3">
            <button
              type="button"
              onClick={() => {
                onNavigate('notes');
                onCloseMobile();
              }}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#1e2233] px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-[#8c94ff]/60 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <NotebookPen className="w-3.5 h-3.5 text-cyan-500" />
                <span>مفكرة التعلم</span>
              </span>
              <span className="tabular-nums text-[10px] text-slate-400">{notesCount}</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
