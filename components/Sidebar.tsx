'use client';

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
  Download,
  LogIn,
  LogOut,
  ChevronLeft,
  Compass,
  Globe,
  X,
  Sparkles,
  Flame,
  Timer,
  Wrench,
  NotebookPen,
  ShieldCheck,
  Sun,
  Moon,
  Settings,
} from 'lucide-react';
import { motion } from 'motion/react';
import UserAvatar from '@/components/UserAvatar';
import { isSettingsPanelOwner } from '@/lib/owner-settings';
import type { UserPublic, ViewName } from '@/lib/types';

interface SidebarProps {
  activeView: ViewName;
  onSelectView: (view: ViewName) => void;
  counts: {
    all: number;
    project: number;
    model: number;
    program: number;
    sites: number;
    stacks: number;
    lab: number;
    forum: number;
    unreadForum: number;
    notes: number;
  };
  currentUser: UserPublic | null;
  ownerRestrictions?: Record<string, boolean>;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenLeftTools: () => void;
  onOpenUserSettings: (tab?: 'profile' | 'password' | 'forum-theme') => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onExportWorkspace: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
}

interface NavItemDef {
  id: ViewName;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
  unreadDot?: boolean;
}

interface NavGroupDef {
  id: string;
  title: string;
  items: NavItemDef[];
}

export default function Sidebar({
  activeView,
  onSelectView,
  counts,
  currentUser,
  ownerRestrictions,
  theme,
  onToggleTheme,
  onOpenLeftTools,
  onOpenUserSettings,
  mobileOpen,
  onCloseMobile,
  onExportWorkspace,
  onOpenAuth,
  onLogout,
}: SidebarProps) {
  const canManageSettings = isSettingsPanelOwner(currentUser?.email);
  const restrictions = ownerRestrictions || {};

  const navGroups: NavGroupDef[] = [
    {
      id: 'core',
      title: 'الأساسية والمختبر',
      items: [
        { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
        { id: 'projects', label: 'المشاريع', icon: FolderKanban, badge: counts.project },
        { id: 'devtools', label: 'مختبر المطور الشامل', icon: Wrench, badge: 58 },
        { id: 'catalog', label: 'الكتالوج الشامل', icon: Layers, badge: counts.all },
      ],
    },
    {
      id: 'community',
      title: 'المعرفة والمجتمع',
      items: [
        { id: 'models', label: 'نماذج الذكاء', icon: BrainCircuit, badge: counts.model },
        { id: 'programs', label: 'الأدوات والبرامج', icon: AppWindow, badge: counts.program },
        { id: 'languages', label: 'لغات البرمجة', icon: Code2 },
        { id: 'sites', label: 'معرض المواقع المساعدة', icon: Globe, badge: counts.sites },
        { id: 'lab', label: 'مختبر الأفكار', icon: FlaskConical, badge: counts.lab },
        {
          id: 'forum',
          label: 'المنتدى',
          icon: MessageSquareText,
          unreadDot: counts.unreadForum > 0,
          badge: counts.forum,
        },
        { id: 'stacks', label: 'بيئات العمل والقوالب', icon: Boxes, badge: counts.stacks },
      ],
    },
    {
      id: 'learning',
      title: 'أدوات التعلّم والتركيز',
      items: [
        { id: 'ai-mentor', label: 'الموجه الذكي AI', icon: Sparkles },
        { id: 'notes', label: 'مفكرة التعلم', icon: NotebookPen, badge: counts.notes },
        { id: 'daily-challenge', label: 'التحدي اليومي والكويز', icon: Flame },
        { id: 'pomodoro-focus', label: 'مؤقت التركيز والدراسة', icon: Timer },
        { id: 'roadmap', label: 'المسار المهني والمهارات', icon: Compass },
        { id: 'readiness', label: 'الجاهزية وتوافق الجهاز', icon: Gauge },
      ],
    },
    ...(canManageSettings
      ? [
          {
            id: 'owner',
            title: 'إدارة المالك',
            items: [
              {
                id: 'owner-settings' as ViewName,
                label: 'إعدادات المالك الخاصة',
                icon: ShieldCheck,
              },
            ],
          },
        ]
      : []),
  ];

  const visibleGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!canManageSettings && restrictions[item.id]) {
          return false;
        }
        return true;
      }),
    }))
    .filter((group) => group.items.length > 0);

  const hideExportBtn = !canManageSettings && Boolean(restrictions['btn:export-workspace']);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-[262px] lg:w-[254px] flex-col border-l border-slate-200/70 dark:border-white/[0.08] bg-white/75 dark:bg-[#141724]/72 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_12px_40px_rgba(15,23,42,0.08)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.45)] px-3 py-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:sticky lg:top-16 lg:z-30 lg:h-[calc(100vh-4rem)] lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Mobile drawer header */}
        <div className="flex items-center justify-between gap-2 px-2 pb-3 mb-2 border-b border-slate-200/60 dark:border-white/[0.06] lg:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8f94fb] via-[#6d74f7] to-[#38bdf8] text-white shadow-md shadow-indigo-500/20">
              <Compass className="w-4 h-4" />
            </div>
            <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white truncate">
              قائمة أطلس التقنية
            </p>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-200/50 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="إغلاق القائمة"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grouped Glassmorphic Smooth Navigation */}
        <nav
          className="flex-1 space-y-4 overflow-y-auto px-0.5 py-1"
          aria-label="القائمة الرئيسية"
        >
          {visibleGroups.map((group) => (
            <div key={group.id} className="space-y-1">
              <p className="px-3 pb-0.5 text-[10px] font-bold tracking-wider text-slate-400 dark:text-[#6f7796] uppercase">
                {group.title}
              </p>

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  const isMarkedRestricted = canManageSettings && Boolean(restrictions[item.id]);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectView(item.id);
                        onCloseMobile();
                      }}
                      className={`group relative flex w-full items-center justify-between gap-2 rounded-2xl px-2.5 py-2 text-[13px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'text-indigo-800 dark:text-white font-semibold'
                          : 'text-slate-600 dark:text-[#9098b5] hover:text-slate-900 dark:hover:text-slate-100 hover:-translate-x-0.5'
                      }`}
                    >
                      {/* Fluid spring active glass pill */}
                      {isActive ? (
                        <motion.span
                          layoutId="sidebarActiveGlassPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 -z-10 rounded-2xl border border-indigo-300/60 dark:border-[#8c94ff]/35 bg-gradient-to-l from-indigo-500/16 via-indigo-400/10 to-cyan-400/10 dark:from-[#8c94ff]/22 dark:via-[#6d74f7]/14 dark:to-cyan-500/10 shadow-[0_4px_18px_rgba(99,102,241,0.12)] backdrop-blur-md"
                        />
                      ) : (
                        <span className="absolute inset-0 -z-10 rounded-2xl bg-transparent group-hover:bg-slate-900/[0.04] dark:group-hover:bg-white/[0.05] transition-colors duration-200" />
                      )}

                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                            isActive
                              ? 'bg-indigo-600 text-white dark:bg-[#8c94ff] dark:text-[#111322] shadow-sm shadow-indigo-500/25'
                              : 'bg-slate-100/80 dark:bg-white/[0.05] text-slate-500 dark:text-[#7e86a4] group-hover:bg-white dark:group-hover:bg-white/[0.1] group-hover:text-indigo-600 dark:group-hover:text-[#a8afff]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>

                      <span className="flex items-center gap-1.5 shrink-0">
                        {isMarkedRestricted && (
                          <span
                            className="rounded-md px-1.5 py-0.5 text-[9px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300"
                            title="مقيد عن المستخدمين"
                          >
                            مقيد
                          </span>
                        )}
                        {item.unreadDot && (
                          <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
                        )}
                        {isActive ? (
                          <ChevronLeft className="w-3.5 h-3.5 text-indigo-600 dark:text-[#a8afff]" />
                        ) : typeof item.badge === 'number' && !item.unreadDot ? (
                          <span className="rounded-lg bg-slate-200/60 dark:bg-white/[0.05] px-1.5 py-0.5 tabular-nums text-[10px] font-semibold text-slate-500 dark:text-[#7f87a3]">
                            {item.badge}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Glass Footer Utilities + Auth Card */}
        <div className="mt-3 space-y-2 border-t border-slate-200/70 dark:border-white/[0.08] pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.04] py-2 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-[#8c94ff]/60 backdrop-blur-md transition-colors cursor-pointer"
              title={theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>الوضع الفاتح</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span>الوضع الداكن</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenLeftTools();
              }}
              className="xl:hidden flex items-center justify-center gap-1.5 rounded-xl border border-indigo-300/60 dark:border-[#8c94ff]/35 bg-indigo-50/70 dark:bg-[#25293e]/75 px-3 py-2 text-[11px] font-semibold text-indigo-700 dark:text-[#a8afff] cursor-pointer"
              title="أدوات المطور السريعة"
              aria-label="أدوات المطور السريعة"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>الأدوات</span>
            </button>
          </div>

          {!hideExportBtn && (
            <button
              type="button"
              onClick={onExportWorkspace}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.04] py-2 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-[#8c94ff]/60 backdrop-blur-md transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#8c94ff]" />
              <span>تنزيل فهرس الأطلس (JSON)</span>
            </button>
          )}

          {currentUser ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/70 dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.05] px-2.5 py-2 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobile();
                    onOpenUserSettings('profile');
                  }}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-right cursor-pointer"
                  title="إعدادات الحساب والصورة وكلمة المرور"
                >
                  <UserAvatar
                    name={currentUser.name}
                    initials={currentUser.initials}
                    avatarDataUrl={currentUser.avatarDataUrl}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {currentUser.name}
                    </p>
                    <p
                      className={`text-[10px] truncate ${
                        currentUser.isOwner
                          ? 'font-semibold text-[#f97316]'
                          : 'text-slate-500 dark:text-[#7c849f]'
                      }`}
                    >
                      {currentUser.roleTitle}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onCloseMobile();
                      onOpenUserSettings('profile');
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-[#969eff] hover:bg-indigo-500/10 transition-colors cursor-pointer"
                    title="إعدادات المستخدم"
                    aria-label="إعدادات المستخدم"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="تسجيل الخروج"
                    aria-label="تسجيل الخروج"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="flex items-center justify-center gap-1 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.05] py-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>دخول</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#8c94ff] to-[#6d74f7] hover:opacity-95 py-2 text-[11px] font-bold text-white shadow-sm shadow-indigo-500/20 transition-opacity cursor-pointer"
              >
                <span>إنشاء حساب</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
