'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'motion/react';
import LaunchScreen from '@/components/LaunchScreen';
import Sidebar from '@/components/Sidebar';
import MobileArcNav from '@/components/MobileArcNav';
import Topbar from '@/components/Topbar';
import DashboardView from '@/components/DashboardView';
import LeftToolsBar from '@/components/LeftToolsBar';
import { DEFAULT_FORUM_THEME, isValidForumTheme } from '@/lib/forum-themes';
import { isSettingsPanelOwner } from '@/lib/owner-settings';
import type { DevToolId } from '@/lib/devtools/types';
import type { ItemEditorPayload } from '@/components/Modals';

const ViewFallback = () => (
  <div className="flex min-h-[260px] items-center justify-center rounded-3xl border border-slate-200/70 dark:border-white/[0.06] bg-white/50 dark:bg-white/[0.02] p-8 text-xs font-semibold text-slate-500 dark:text-[#8690ab]">
    جارٍ تحميل الواجهة...
  </div>
);

const CatalogView = dynamic(() => import('@/components/CatalogView'), { ssr: false, loading: ViewFallback });
const LanguagesView = dynamic(() => import('@/components/LanguagesView'), { ssr: false, loading: ViewFallback });
const LabView = dynamic(() => import('@/components/LabView'), { ssr: false, loading: ViewFallback });
const ForumView = dynamic(() => import('@/components/ForumView'), { ssr: false, loading: ViewFallback });
const StacksView = dynamic(() => import('@/components/StacksView'), { ssr: false, loading: ViewFallback });
const ReadinessView = dynamic(() => import('@/components/ReadinessView'), { ssr: false, loading: ViewFallback });
const SitesView = dynamic(() => import('@/components/SitesView'), { ssr: false, loading: ViewFallback });
const AiMentorView = dynamic(() => import('@/components/AiMentorView'), { ssr: false, loading: ViewFallback });
const CareerRoadmapView = dynamic(() => import('@/components/CareerRoadmapView'), { ssr: false, loading: ViewFallback });
const DailyChallengeView = dynamic(() => import('@/components/DailyChallengeView'), { ssr: false, loading: ViewFallback });
const PomodoroFocusView = dynamic(() => import('@/components/PomodoroFocusView'), { ssr: false, loading: ViewFallback });
const DevToolsView = dynamic(() => import('@/components/DevToolsView'), { ssr: false, loading: ViewFallback });
const NotesView = dynamic(() => import('@/components/NotesView'), { ssr: false, loading: ViewFallback });
const OwnerSettingsView = dynamic(() => import('@/components/OwnerSettingsView'), { ssr: false, loading: ViewFallback });
const CompareModal = dynamic(() => import('@/components/CompareModal'), { ssr: false });
const AuthModal = dynamic(() => import('@/components/AuthModal'), { ssr: false });
const UserSettingsModal = dynamic(() => import('@/components/UserSettingsModal'), { ssr: false });
const AddToStackModal = dynamic(() => import('@/components/Modals').then((m) => m.AddToStackModal), { ssr: false });
const ItemDetailModal = dynamic(() => import('@/components/Modals').then((m) => m.ItemDetailModal), { ssr: false });
const ItemEditorModal = dynamic(() => import('@/components/Modals').then((m) => m.ItemEditorModal), { ssr: false });
const ManifestImportModal = dynamic(() => import('@/components/Modals').then((m) => m.ManifestImportModal), { ssr: false });
import {
  createStudyNote,
  DEFAULT_RETENTION_STATE,
  evaluateUnlockedBadges,
  getTodayDateKey,
  getYesterdayDateKey,
  loadLocalRetentionState,
  recordActivityUpdate,
  saveLocalRetentionState,
} from '@/lib/retention';
import type { ParsedManifestCandidate } from '@/lib/manifest-parser';
import {
  LAB_IDEAS,
  SEED_ACTIVITIES,
  SEED_FORUM_THREADS,
  SEED_HELPFUL_SITES,
  SEED_ITEMS,
  SEED_STACKS,
} from '@/lib/seed-data';
import {
  clearAuthToken,
  DEFAULT_HARDWARE_PROFILE,
  loadHardwareProfile,
  loadSavedAuthToken,
  loadSavedForumTheme,
  loadSavedTheme,
  saveAuthToken,
  saveForumTheme,
  saveHardwareProfile,
  saveTheme,
} from '@/lib/storage';
import type {
  ActivityEntry,
  AtlasItem,
  ForumCategory,
  ForumThemeId,
  ForumThread,
  HardwareProfile,
  HelpfulSite,
  ItemCategory,
  ItemVisibility,
  LabIdea,
  LocalRetentionState,
  NoteTargetType,
  ProgrammingLanguage,
  SiteAudience,
  SiteCategory,
  StackTargetOs,
  StackTheme,
  StudyNote,
  TechStack,
  UserPublic,
  ViewName,
} from '@/lib/types';

export default function VaultApp() {
  const [items, setItems] = useState<AtlasItem[]>(SEED_ITEMS);
  const [stacks, setStacks] = useState<TechStack[]>(SEED_STACKS);
  const [sites, setSites] = useState<HelpfulSite[]>(SEED_HELPFUL_SITES);
  const [activities, setActivities] = useState<ActivityEntry[]>(SEED_ACTIVITIES);
  const [forumThreads, setForumThreads] = useState<ForumThread[]>(SEED_FORUM_THREADS);

  const [currentUser, setCurrentUser] = useState<UserPublic | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: 'login' | 'register' }>({
    open: false,
    mode: 'login',
  });

  const [labFavoriteIds, setLabFavoriteIds] = useState<string[]>([]);
  const [retention, setRetention] = useState<LocalRetentionState>(DEFAULT_RETENTION_STATE);
  const [ownerRestrictions, setOwnerRestrictions] = useState<Record<string, boolean>>({});
  const [savingOwnerSettings, setSavingOwnerSettings] = useState(false);
  const [todayKey, setTodayKey] = useState<string>('2026-11-29');
  const [hardwareProfile, setHardwareProfile] = useState<HardwareProfile>(
    DEFAULT_HARDWARE_PROFILE
  );

  // 3D Earth Launch screen
  const [showIntro, setShowIntro] = useState(true);
  const handleCloseIntro = useCallback(() => setShowIntro(false), []);

  const [activeView, setActiveView] = useState<ViewName>('dashboard');
  const [activeDevTool, setActiveDevTool] = useState<DevToolId | null>(null);
  const [catalogCategory, setCatalogCategory] = useState<'all' | ItemCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [forumTheme, setForumTheme] = useState<ForumThemeId>(DEFAULT_FORUM_THEME);
  const [userAvatars, setUserAvatars] = useState<Record<string, string>>({});
  const [userSettingsState, setUserSettingsState] = useState<{
    open: boolean;
    tab: 'profile' | 'password' | 'forum-theme';
  }>({ open: false, tab: 'profile' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leftToolsMobileOpen, setLeftToolsMobileOpen] = useState(false);

  // Modals state
  const [editorState, setEditorState] = useState<{
    open: boolean;
    editingItem: AtlasItem | null;
    prefill: Partial<AtlasItem> | null;
  }>({ open: false, editingItem: null, prefill: null });
  const [pendingPrefillAfterAuth, setPendingPrefillAfterAuth] =
    useState<Partial<AtlasItem> | null>(null);

  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const [manifestModalOpen, setManifestModalOpen] = useState(false);
  const [addToStackModalOpen, setAddToStackModalOpen] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Stacks modals state
  const [stackEditorState, setStackEditorState] = useState<{
    open: boolean;
    editingStackId: string | null;
    preselectedIds: string[];
  }>({ open: false, editingStackId: null, preselectedIds: [] });
  const [exportStackId, setExportStackId] = useState<string | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<Array<{ id: string; message: string }>>([]);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const toast = useCallback((message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const apiFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      headers.set('X-Requested-With', 'TechAtlas');
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      if (authToken) {
        headers.set('Authorization', `Bearer ${authToken}`);
      }
      return fetch(url, {
        ...init,
        headers,
        credentials: 'include',
        cache: 'no-store',
      });
    },
    [authToken]
  );

  const refreshBootstrap = useCallback(async (overrideToken?: string) => {
    try {
      const headers: Record<string, string> = { 'X-Requested-With': 'TechAtlas' };
      if (overrideToken) {
        headers.Authorization = `Bearer ${overrideToken}`;
      }
      const res = await fetch('/api/atlas/bootstrap', {
        headers,
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        user?: UserPublic | null;
        items?: AtlasItem[];
        stacks?: TechStack[];
        sites?: HelpfulSite[];
        activities?: ActivityEntry[];
        forumThreads?: ForumThread[];
        userAvatars?: Record<string, string>;
        ownerRestrictions?: Record<string, boolean>;
      };
      if (data.user !== undefined) {
        setCurrentUser(data.user);
        if (data.user?.forumTheme && isValidForumTheme(data.user.forumTheme)) {
          setForumTheme(data.user.forumTheme);
          saveForumTheme(data.user.forumTheme);
        }
      }
      if (Array.isArray(data.items)) setItems(data.items);
      if (Array.isArray(data.stacks)) setStacks(data.stacks);
      if (Array.isArray(data.sites)) setSites(data.sites);
      if (Array.isArray(data.activities)) setActivities(data.activities);
      if (Array.isArray(data.forumThreads)) setForumThreads(data.forumThreads);
      if (data.userAvatars && typeof data.userAvatars === 'object') {
        setUserAvatars(data.userAvatars);
      }
      if (data.ownerRestrictions && typeof data.ownerRestrictions === 'object') {
        setOwnerRestrictions(data.ownerRestrictions);
      }
    } catch {
      // Retain current view data gracefully if offline
    }
  }, []);

  // Load theme, hardware profile, local retention state & server bootstrap on mount
  useEffect(() => {
    let active = true;
    const savedTheme = loadSavedTheme();
    const savedForumTheme = loadSavedForumTheme();
    const savedProfile = loadHardwareProfile();
    const savedRetention = loadLocalRetentionState();
    const currentDay = getTodayDateKey();
    const savedToken = loadSavedAuthToken();
    const timer = window.setTimeout(() => {
      if (!active) return;
      setTheme(savedTheme);
      setForumTheme(savedForumTheme);
      setHardwareProfile(savedProfile);
      setRetention(savedRetention);
      setTodayKey(currentDay);
      if (savedToken) setAuthToken(savedToken);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }, 0);

    const bootstrapHeaders: Record<string, string> = { 'X-Requested-With': 'TechAtlas' };
    if (savedToken) {
      bootstrapHeaders.Authorization = `Bearer ${savedToken}`;
    }

    fetch('/api/atlas/bootstrap', {
      headers: bootstrapHeaders,
      credentials: 'include',
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            user?: UserPublic | null;
            items?: AtlasItem[];
            stacks?: TechStack[];
            sites?: HelpfulSite[];
            activities?: ActivityEntry[];
            forumThreads?: ForumThread[];
            userAvatars?: Record<string, string>;
            ownerRestrictions?: Record<string, boolean>;
          } | null
        ) => {
          if (!active || !data) return;
          if (data.user !== undefined) {
            setCurrentUser(data.user);
            if (data.user?.forumTheme && isValidForumTheme(data.user.forumTheme)) {
              setForumTheme(data.user.forumTheme);
              saveForumTheme(data.user.forumTheme);
            }
            if (data.user === null && savedToken) {
              clearAuthToken();
              setAuthToken(null);
            }
          }
          if (Array.isArray(data.items)) setItems(data.items);
          if (Array.isArray(data.stacks)) setStacks(data.stacks);
          if (Array.isArray(data.sites)) setSites(data.sites);
          if (Array.isArray(data.activities)) setActivities(data.activities);
          if (Array.isArray(data.forumThreads)) setForumThreads(data.forumThreads);
          if (data.userAvatars && typeof data.userAvatars === 'object') {
            setUserAvatars(data.userAvatars);
          }
          if (data.ownerRestrictions && typeof data.ownerRestrictions === 'object') {
            setOwnerRestrictions(data.ownerRestrictions);
          }
        }
      )
      .catch(() => {
        // Retain current view data gracefully if offline
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  // '/' keyboard shortcut for search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  const handleUpdateHardwareProfile = (next: HardwareProfile) => {
    setHardwareProfile(next);
    saveHardwareProfile(next);
  };

  const updateRetention = useCallback(
    (updater: (prev: LocalRetentionState) => LocalRetentionState) => {
      setRetention((prev) => {
        const next = updater(prev);
        saveLocalRetentionState(next);
        return next;
      });
    },
    []
  );

  const recordRetentionReward = useCallback(
    (opts: {
      xpDelta: number;
      markChallengeSolved?: boolean;
      incrementPomodoro?: boolean;
      toolId?: string;
      successToast?: string;
    }) => {
      const currentDay = getTodayDateKey();
      const yesterday = getYesterdayDateKey();
      setTodayKey(currentDay);

      let unlockedList: string[] = [];
      let earned = 0;

      setRetention((prev) => {
        const { next, newlyUnlocked, awardedXp } = recordActivityUpdate(prev, {
          xpDelta: opts.xpDelta,
          todayKey: currentDay,
          yesterdayKey: yesterday,
          markChallengeSolved: opts.markChallengeSolved,
          incrementPomodoro: opts.incrementPomodoro,
          toolId: opts.toolId,
        });
        unlockedList = newlyUnlocked.map((b) => b.title);
        earned = awardedXp;
        saveLocalRetentionState(next);
        return next;
      });

      window.setTimeout(() => {
        if (opts.successToast && earned > 0) {
          toast(`${opts.successToast} (+${earned} XP)`);
        }
        unlockedList.forEach((badgeTitle) => {
          toast(`تهانينا! فتحت شارة جديدة: ${badgeTitle}`);
        });
      }, 0);
    },
    [toast]
  );

  const handleAddStudyNote = useCallback(
    (payload: {
      title: string;
      body: string;
      targetType: NoteTargetType;
      targetId?: string;
      targetName?: string;
    }) => {
      const newNote = createStudyNote(payload);
      const currentDay = getTodayDateKey();
      const yesterday = getYesterdayDateKey();
      setTodayKey(currentDay);

      let unlockedTitles: string[] = [];

      setRetention((prev) => {
        const withNote: LocalRetentionState = {
          ...prev,
          notes: [newNote, ...prev.notes],
        };
        const { next, newlyUnlocked } = recordActivityUpdate(withNote, {
          xpDelta: 15,
          todayKey: currentDay,
          yesterdayKey: yesterday,
        });
        const evaluated = evaluateUnlockedBadges(next);
        const extraBadges = evaluated.filter((id) => !prev.unlockedBadgeIds.includes(id));
        if (extraBadges.length > 0 && newlyUnlocked.length === 0) {
          // Badge evaluator inside recordActivityUpdate already handles note count
        }
        unlockedTitles = newlyUnlocked.map((b) => b.title);
        saveLocalRetentionState(next);
        return next;
      });

      toast('تم حفظ الملاحظة في مفكرة التعلم (+15 XP).');
      unlockedTitles.forEach((t) => toast(`شارة جديدة: ${t}`));
    },
    [toast]
  );

  const handleUpdateStudyNote = useCallback((id: string, title: string, body: string) => {
    updateRetention((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, title, body, updatedAt: Date.now() } : n
      ),
    }));
    toast('تم تحديث الملاحظة.');
  }, [toast, updateRetention]);

  const handleDeleteStudyNote = useCallback((id: string) => {
    updateRetention((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
    toast('تم حذف الملاحظة.');
  }, [toast, updateRetention]);

  const openItemDetailWithResume = useCallback(
    (id: string) => {
      setDetailItemId(id);
      const found = items.find((i) => i.id === id);
      if (found) {
        updateRetention((prev) => ({
          ...prev,
          resumeTarget: {
            view: 'catalog',
            title: found.name,
            subtitle: `${found.platform || found.category} · آخر مشروع تم استعراضه`,
            itemId: found.id,
            updatedAt: Date.now(),
          },
        }));
      }
    },
    [items, updateRetention]
  );

  const VIEW_RESUME_LABELS: Partial<Record<ViewName, [string, string]>> = {
    sites: ['معرض المواقع المساعدة', 'استكشاف دليل الـ 334 موقعاً لطلاب IT'],
    languages: ['مكتبة لغات البرمجة', 'مراجعة مسارات اللغات والأدوات'],
    lab: ['مختبر الأفكار', 'تطوير أفكار المشاريع العملية'],
    devtools: ['صندوق أدوات المطور اليومية', 'متابعة العمل على الأدوات المحلية'],
    notes: ['مفكرة التعلم والملاحظات', 'مراجعة ملاحظاتك الدراسية المحفوظة'],
    roadmap: ['المسار المهني والمهارات', 'إكمال خطة التطور المهني'],
    'daily-challenge': ['التحدي اليومي والكويز', 'متابعة التحديات التقنية اليومية'],
    'pomodoro-focus': ['مؤقت التركيز الدراسي', 'متابعة جلسات المذاكرة والمهام'],
    'ai-mentor': ['الموجه الذكي AI', 'متابعة الاستشارة التقنية الذكية'],
    stacks: ['بيئات العمل والقوالب', 'إدارة وتصدير قوالب البدء السريع'],
  };

  const isSettingsOwner = isSettingsPanelOwner(currentUser?.email);

  const isViewRestrictedForCurrentUser = useCallback(
    (view: ViewName): boolean => {
      if (view === 'owner-settings') {
        return !isSettingsOwner;
      }
      if (isSettingsOwner) {
        return false;
      }
      return Boolean(ownerRestrictions[view]);
    },
    [isSettingsOwner, ownerRestrictions]
  );

  useEffect(() => {
    if (isViewRestrictedForCurrentUser(activeView)) {
      const id = window.setTimeout(() => {
        setActiveView('dashboard');
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [activeView, isViewRestrictedForCurrentUser]);

  const handleSaveOwnerRestrictions = async (
    nextRestrictions: Record<string, boolean>,
    toastMsg: string
  ) => {
    if (!isSettingsOwner) {
      toast('هذه الصلاحية حصرية لحساب المالك الرسمي للإعدادات.');
      return;
    }
    setSavingOwnerSettings(true);
    try {
      const res = await apiFetch('/api/atlas/owner-settings', {
        method: 'PUT',
        body: JSON.stringify({ ownerRestrictions: nextRestrictions }),
      });
      const data = (await res.json()) as {
        ownerRestrictions?: Record<string, boolean>;
        error?: string;
      };
      if (!res.ok) {
        toast(data.error || 'تعذر حفظ إعدادات التقييد.');
        return;
      }
      setOwnerRestrictions(data.ownerRestrictions || nextRestrictions);
      toast(toastMsg);
    } catch {
      toast('حدث خطأ في الاتصال بالخادم أثناء حفظ الإعدادات.');
    } finally {
      setSavingOwnerSettings(false);
    }
  };

  const navigateTo = (view: ViewName) => {
    if (isViewRestrictedForCurrentUser(view)) {
      toast('هذه الميزة مقيدة ومخفية حالياً من قبل مالك المنصة.');
      setActiveView('dashboard');
      return;
    }

    setActiveView(view);
    if (view === 'projects') setCatalogCategory('project');
    else if (view === 'models') setCatalogCategory('model');
    else if (view === 'programs') setCatalogCategory('program');
    else if (view === 'catalog') setCatalogCategory('all');

    const resumeMeta = VIEW_RESUME_LABELS[view];
    if (resumeMeta) {
      updateRetention((prev) => ({
        ...prev,
        resumeTarget: {
          view,
          title: resumeMeta[0],
          subtitle: resumeMeta[1],
          updatedAt: Date.now(),
        },
      }));
    }
  };

  const requireAuth = (mode: 'login' | 'register' = 'login', msg?: string) => {
    setAuthModal({ open: true, mode });
    toast(msg || 'سجّل الدخول أو أنشئ حساباً للمشاركة والنشر في أطلس التقنية.');
  };

  const handleAuthenticated = (user: UserPublic, token: string) => {
    setCurrentUser(user);
    setAuthToken(token);
    saveAuthToken(token);
    if (user.forumTheme && isValidForumTheme(user.forumTheme)) {
      setForumTheme(user.forumTheme);
      saveForumTheme(user.forumTheme);
    }
    void refreshBootstrap(token);
    toast(`أهلاً بك في أطلس التقنية، ${user.name}!`);
    if (pendingPrefillAfterAuth) {
      setEditorState({ open: true, editingItem: null, prefill: pendingPrefillAfterAuth });
      setPendingPrefillAfterAuth(null);
    }
  };

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    clearAuthToken();
    setCurrentUser(null);
    setAuthToken(null);
    setDetailItemId(null);
    setUserSettingsState((prev) => ({ ...prev, open: false }));
    void refreshBootstrap();
    toast('تم تسجيل الخروج.');
  };

  const handleOpenUserSettings = (tab: 'profile' | 'password' | 'forum-theme' = 'profile') => {
    if (!currentUser) {
      requireAuth('login', 'سجّل الدخول أولاً للوصول لإعدادات الحساب.');
      return;
    }
    setUserSettingsState({ open: true, tab });
  };

  const handleChangeForumTheme = async (nextThemeId: ForumThemeId) => {
    setForumTheme(nextThemeId);
    saveForumTheme(nextThemeId);
    if (currentUser) {
      try {
        const res = await apiFetch('/api/auth/profile', {
          method: 'PATCH',
          body: JSON.stringify({ forumTheme: nextThemeId }),
        });
        const data = (await res.json()) as { user?: UserPublic; token?: string };
        if (res.ok && data.user) {
          setCurrentUser(data.user);
          if (data.token) setAuthToken(data.token);
        }
      } catch {
        // Keep local theme choice cleanly even if offline
      }
    }
    toast('تم تغيير ثيم المنتدى بنجاح.');
  };

  const handleSaveUserProfile = async (payload: {
    name: string;
    email?: string;
    roleTitle: string;
    avatarDataUrl: string | null;
  }): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const res = await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        user?: UserPublic;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.user) {
        toast(data.error || 'تعذر حفظ بيانات الحساب.');
        return false;
      }
      setCurrentUser(data.user);
      if (data.token) setAuthToken(data.token);
      setUserAvatars((prev) => {
        const next = { ...prev };
        if (data.user?.avatarDataUrl) {
          next[data.user.id] = data.user.avatarDataUrl;
        } else if (data.user) {
          delete next[data.user.id];
        }
        return next;
      });
      toast('تم تحديث الصورة الشخصية وبيانات الحساب.');
      return true;
    } catch {
      toast('حدث خطأ في الاتصال بالخادم.');
      return false;
    }
  };

  const handleChangeUserPassword = async (payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await apiFetch('/api/auth/password', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        user?: UserPublic;
        token?: string;
        error?: string;
      };
      if (!res.ok) {
        return { ok: false, error: data.error || 'تعذر تحديث كلمة المرور.' };
      }
      if (data.user) setCurrentUser(data.user);
      if (data.token) setAuthToken(data.token);
      toast('تم تغيير كلمة المرور بنجاح.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  };

  // Item CRUD
  const handleSaveItem = async (payload: ItemEditorPayload) => {
    if (!currentUser) {
      requireAuth('login');
      return;
    }

    const isEdit = Boolean(payload.id);
    const endpoint = isEdit ? `/api/atlas/items/${payload.id}` : '/api/atlas/items';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await apiFetch(endpoint, {
      method,
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { item?: AtlasItem; error?: string };

    if (!res.ok || !data.item) {
      toast(data.error || 'تعذر حفظ المشروع.');
      return;
    }

    setEditorState({ open: false, editingItem: null, prefill: null });
    await refreshBootstrap(authToken || undefined);
    toast(isEdit ? 'تم تحديث بيانات المشروع.' : 'تم نشر المشروع في أطلس التقنية.');
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!currentUser) {
      requireAuth('login');
      return;
    }

    const res = await apiFetch(`/api/atlas/items/${itemId}`, { method: 'DELETE' });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      toast(data.error || 'تعذر حذف العنصر.');
      return;
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(itemId);
      return next;
    });
    setDetailItemId(null);
    await refreshBootstrap(authToken || undefined);
    toast('تم حذف العنصر.');
  };

  const handleToggleFavorite = async (itemId: string) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    const nextFav = !target.favorite;
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, favorite: nextFav } : i))
    );

    if (currentUser && target.ownerId === currentUser.id) {
      await apiFetch(`/api/atlas/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ favorite: nextFav }),
      });
    }
    toast(nextFav ? 'تمت الإضافة للمفضلة.' : 'تمت الإزالة من المفضلة.');
  };

  const handleForkItem = async (itemId: string) => {
    if (!currentUser) {
      requireAuth('register', 'أنشئ حساباً أو سجّل الدخول لاستنساخ هذا المشروع لحسابك.');
      return;
    }
    const target = items.find((i) => i.id === itemId);
    if (!target) return;

    const isOwn = target.ownerId === currentUser.id;
    const payload: ItemEditorPayload = {
      category: target.category,
      visibility: 'public',
      name: isOwn ? `${target.name} — نسخة` : `${target.name} (نسختي)`,
      version: target.version,
      sizeMB: target.sizeMB,
      installType: target.installType,
      platform: target.platform,
      repoOrPath: target.repoOrPath,
      command: target.command,
      offlineReady: target.offlineReady,
      minRamGB: target.minRamGB,
      minVramGB: target.minVramGB,
      tags: target.tags,
      priority: target.priority,
      favorite: false,
      notes: target.notes,
      checklist: target.checklist?.map((s, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        text: s.text,
        done: false,
      })),
    };

    const res = await apiFetch('/api/atlas/items', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { item?: AtlasItem; error?: string };
    if (!res.ok || !data.item) {
      toast(data.error || 'تعذر استنساخ العنصر.');
      return;
    }

    setDetailItemId(null);
    await refreshBootstrap(authToken || undefined);
    toast('تم استنساخ المشروع وإضافته لحسابك بنجاح.');
  };

  const handleToggleChecklistStep = async (itemId: string, stepId: string) => {
    const target = items.find((i) => i.id === itemId);
    if (!target || !target.checklist) return;
    const normalizedEmail = currentUser?.email.trim().toLowerCase() || '';
    const isPlatformOwner = Boolean(
      currentUser &&
        (currentUser.isOwner ||
          normalizedEmail === 'thabtbdallhalshybs@gmail.com' ||
          normalizedEmail === 'a18286583@gmail.com')
    );
    if (!currentUser || (target.ownerId !== currentUser.id && !isPlatformOwner)) {
      toast('تعديل المراحل متاح لصاحب المشروع فقط (يمكنك استنساخه لحسابك).');
      return;
    }

    const updatedChecklist = target.checklist.map((step) =>
      step.id === stepId ? { ...step, done: !step.done } : step
    );
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, checklist: updatedChecklist } : i))
    );

    await apiFetch(`/api/atlas/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ checklist: updatedChecklist }),
    });
  };

  const handleAddChecklistStep = async (itemId: string, text: string) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    const normalizedEmail = currentUser?.email.trim().toLowerCase() || '';
    const isPlatformOwner = Boolean(
      currentUser &&
        (currentUser.isOwner ||
          normalizedEmail === 'thabtbdallhalshybs@gmail.com' ||
          normalizedEmail === 'a18286583@gmail.com')
    );
    if (!currentUser || (target.ownerId !== currentUser.id && !isPlatformOwner)) {
      toast('إضافة خطوات للمراحل متاحة لصاحب المشروع فقط.');
      return;
    }

    const updatedChecklist = [
      ...(target.checklist || []),
      { id: `chk-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`, text, done: false },
    ];
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, checklist: updatedChecklist } : i))
    );

    const res = await apiFetch(`/api/atlas/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ checklist: updatedChecklist }),
    });
    if (res.ok) {
      toast('تمت إضافة الخطوة للمرحلة.');
    }
  };

  // Selection batch actions
  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllVisible = (ids: string[]) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
    toast(`تم تحديد ${ids.length} عنصر.`);
  };

  const downloadQuickScript = () => {
    if (selectedIds.size === 0) return;
    const chosen = items.filter((i) => selectedIds.has(i.id));
    const content = `# TechAtlas Quick Setup Script\r\n${chosen
      .map((i) => `# ${i.name}\r\n${i.command ? i.command : `# Source: ${i.repoOrPath || '-'}`}`)
      .join('\r\n')}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'TechAtlas-Quick-Setup.ps1';
    link.click();
    URL.revokeObjectURL(link.href);
    toast('تم تنزيل سكريبت التشغيل السريع.');
  };

  // Stacks CRUD
  const handleSaveStack = async (stackData: {
    id?: string;
    name: string;
    version: string;
    targetOs: StackTargetOs;
    theme: StackTheme;
    visibility: ItemVisibility;
    description: string;
    itemIds: string[];
  }) => {
    if (!currentUser) {
      requireAuth('login');
      return;
    }

    const isEdit = Boolean(stackData.id);
    const endpoint = isEdit ? `/api/atlas/stacks/${stackData.id}` : '/api/atlas/stacks';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await apiFetch(endpoint, {
      method,
      body: JSON.stringify(stackData),
    });
    const data = (await res.json()) as { stack?: TechStack; error?: string };
    if (!res.ok || !data.stack) {
      toast(data.error || 'تعذر حفظ بيئة العمل.');
      return;
    }

    setStackEditorState({ open: false, editingStackId: null, preselectedIds: [] });
    await refreshBootstrap(authToken || undefined);
    toast(isEdit ? 'تم تحديث بيئة العمل.' : 'تم إنشاء بيئة العمل الجديدة.');
  };

  const handleDeleteStack = async (stackId: string) => {
    if (!currentUser) {
      requireAuth('login');
      return;
    }
    const res = await apiFetch(`/api/atlas/stacks/${stackId}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast(data.error || 'تعذر حذف بيئة العمل.');
      return;
    }
    await refreshBootstrap(authToken || undefined);
    toast('تم حذف بيئة العمل.');
  };

  const handleAddSelectionToStack = async (stackId: string) => {
    const stack = stacks.find((s) => s.id === stackId);
    if (!stack || !currentUser || stack.ownerId !== currentUser.id) return;
    const merged = Array.from(new Set([...stack.itemIds, ...selectedIds]));
    const res = await apiFetch(`/api/atlas/stacks/${stackId}`, {
      method: 'PATCH',
      body: JSON.stringify({ itemIds: merged }),
    });
    if (!res.ok) {
      toast('تعذر تحديث بيئة العمل.');
      return;
    }
    setAddToStackModalOpen(false);
    await refreshBootstrap(authToken || undefined);
    toast('تمت إضافة المكونات المحددة إلى بيئة العمل.');
  };

  // Lab & Languages conversions
  const openEditorWithPrefill = (prefill: Partial<AtlasItem>) => {
    if (!currentUser) {
      setPendingPrefillAfterAuth(prefill);
      requireAuth('register', 'سجّل الدخول أو أنشئ حساباً لحفظ مشروعك الجديد.');
      return;
    }
    setEditorState({ open: true, editingItem: null, prefill });
  };

  const handleConvertIdeaToProject = (idea: LabIdea) => {
    openEditorWithPrefill({
      category: 'project',
      visibility: 'public',
      name: idea.title,
      installType: 'source',
      platform: idea.language,
      offlineReady: idea.category === 'offline',
      tags: [idea.category, 'مختبر الأفكار', idea.language],
      priority: 5,
      notes: idea.description,
      checklist: idea.stages.map((stage, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        text: stage,
        done: false,
      })),
    });
  };

  const handleCreateProjectFromLanguage = (lang: ProgrammingLanguage) => {
    openEditorWithPrefill({
      category: 'project',
      visibility: 'public',
      name: lang.projects[0] || `مشروع ${lang.name}`,
      installType: 'source',
      platform: lang.name,
      tags: [lang.name, 'مشروع مقترح'],
      notes: `مشروع عملي بلغة ${lang.name}. الأدوات المقترحة: ${lang.tools}.`,
    });
  };

  const handleImportManifestCandidates = async (candidates: ParsedManifestCandidate[]) => {
    if (!currentUser) {
      requireAuth('login');
      return;
    }

    let importedCount = 0;
    for (const c of candidates.slice(0, 15)) {
      const res = await apiFetch('/api/atlas/items', {
        method: 'POST',
        body: JSON.stringify({
          category: c.category,
          visibility: 'public',
          name: c.name,
          version: c.version,
          sizeMB: 0,
          installType: c.installType,
          platform: c.platform,
          repoOrPath: '',
          command: c.command,
          offlineReady: false,
          tags: c.tags,
          priority: 3,
          notes: c.notes,
        }),
      });
      if (res.ok) importedCount++;
    }

    setManifestModalOpen(false);
    await refreshBootstrap(authToken || undefined);
    toast(`تم استيراد ${importedCount} عنصر إلى حسابك.`);
  };

  // Forum actions
  const handleLikeThread = async (threadId: string) => {
    if (!currentUser) {
      requireAuth('login', 'سجّل الدخول للتفاعل مع مواضيع المنتدى.');
      return;
    }
    const res = await apiFetch(`/api/atlas/forum/threads/${threadId}/like`, {
      method: 'POST',
    });
    const data = (await res.json()) as { thread?: ForumThread; error?: string };
    if (!res.ok || !data.thread) {
      toast(data.error || 'تعذر تسجيل الإعجاب.');
      return;
    }
    setForumThreads((prev) =>
      prev.map((t) => (t.id === threadId ? data.thread! : t))
    );
  };

  const handleMarkThreadViewed = (threadId: string) => {
    setForumThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, unread: false, views: t.views + 1 } : t
      )
    );
  };

  const handleAddReply = async (threadId: string, body: string) => {
    if (!currentUser) {
      requireAuth('login', 'سجّل الدخول لإضافة رد في المنتدى.');
      return;
    }
    const res = await apiFetch(`/api/atlas/forum/threads/${threadId}/replies`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
    const data = (await res.json()) as { thread?: ForumThread; error?: string };
    if (!res.ok || !data.thread) {
      toast(data.error || 'تعذر إرسال الرد.');
      return;
    }
    setForumThreads((prev) =>
      prev.map((t) => (t.id === threadId ? data.thread! : t))
    );
    toast('تم نشر ردك بنجاح.');
  };

  const handleCreateThread = async (payload: {
    title: string;
    category: Exclude<ForumCategory, 'all'>;
    tag: string;
    body: string;
  }) => {
    if (!currentUser) {
      requireAuth('login', 'سجّل الدخول لنشر موضوع جديد في المنتدى.');
      return;
    }
    const res = await apiFetch('/api/atlas/forum/threads', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { thread?: ForumThread; error?: string };
    if (!res.ok || !data.thread) {
      toast(data.error || 'تعذر نشر الموضوع.');
      return;
    }
    await refreshBootstrap(authToken || undefined);
    toast('تم نشر موضوعك في المنتدى.');
  };

  const handleAddSite = async (payload: {
    name: string;
    url: string;
    category: SiteCategory;
    audience: SiteAudience;
    pricing: HelpfulSite['pricing'];
    summary: string;
  }): Promise<boolean> => {
    if (!currentUser) {
      requireAuth('login', 'سجّل الدخول بحساب مدير المنتج الرسمي لإضافة موقع جديد.');
      return false;
    }
    if (!currentUser.isOwner) {
      toast('إضافة المواقع للمعرض محصورة بمدير المنتج والمالك الرسمي فقط.');
      return false;
    }
    const res = await apiFetch('/api/atlas/sites', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { site?: HelpfulSite; error?: string };
    if (!res.ok || !data.site) {
      toast(data.error || 'تعذر إضافة الموقع.');
      return false;
    }
    await refreshBootstrap(authToken || undefined);
    toast('تمت إضافة الموقع لمعرض أطلس التقنية.');
    return true;
  };

  const exportWorkspaceJson = () => {
    const payload = {
      platform: 'TechAtlas (أطلس التقنية)',
      exportedAt: new Date().toISOString(),
      items,
      stacks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `TechAtlas-Catalog-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast('تم تنزيل فهرس أطلس التقنية (JSON).');
  };

  const myOwnedStacks = currentUser
    ? stacks.filter((s) => s.ownerId === currentUser.id)
    : [];

  const isCatalogFamily =
    activeView === 'catalog' ||
    activeView === 'projects' ||
    activeView === 'models' ||
    activeView === 'programs';

  const detailItem = detailItemId ? items.find((i) => i.id === detailItemId) || null : null;

  return (
    <>
      <LaunchScreen open={showIntro} onFinish={handleCloseIntro} />

      <div className="relative min-h-screen flex flex-col bg-[#f4f6fb] dark:bg-[#10121c]">
        {/* Subtle ambient glass backdrop glow */}
        <div
          className="pointer-events-none fixed inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -top-24 right-[10%] h-80 w-80 rounded-full bg-indigo-500/12 dark:bg-[#8c94ff]/12 blur-3xl" />
          <div className="absolute top-[35%] left-[8%] h-72 w-72 rounded-full bg-cyan-400/10 dark:bg-cyan-500/8 blur-3xl" />
        </div>

        <Topbar
          activeView={activeView}
          currentUser={currentUser}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => navigateTo('catalog')}
          searchInputRef={searchInputRef}
          unreadForumCount={forumThreads.filter((t) => t.unread).length}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigateTo}
        />

        <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-[254px_minmax(0,1fr)] xl:grid-cols-[254px_minmax(0,1fr)_232px]">
          <Sidebar
            activeView={activeView}
            onSelectView={navigateTo}
            counts={{
              all: items.length,
              project: items.filter((i) => i.category === 'project').length,
              model: items.filter((i) => i.category === 'model').length,
              program: items.filter((i) => i.category === 'program').length,
              sites: sites.length,
              stacks: stacks.length,
              lab: LAB_IDEAS.length,
              forum: forumThreads.length,
              unreadForum: forumThreads.filter((t) => t.unread).length,
              notes: retention.notes.length,
            }}
            currentUser={currentUser}
            ownerRestrictions={ownerRestrictions}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenLeftTools={() => setLeftToolsMobileOpen(true)}
            onOpenUserSettings={handleOpenUserSettings}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onExportWorkspace={exportWorkspaceJson}
            onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
            onLogout={() => void handleLogout()}
          />

          <main className="min-w-0 px-4 sm:px-6 pt-6 pb-28 lg:pb-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
              {activeView === 'dashboard' && (
                <DashboardView
                  items={items}
                  stacks={stacks}
                  sites={sites}
                  forumThreads={forumThreads}
                  activities={activities}
                  currentUser={currentUser}
                  hardwareProfile={hardwareProfile}
                  retention={retention}
                  todayKey={todayKey}
                  ownerRestrictions={ownerRestrictions}
                  isSettingsOwner={isSettingsOwner}
                  onNavigate={navigateTo}
                  onOpenNewItem={() => openEditorWithPrefill({ category: 'project', visibility: 'public' })}
                  onOpenItemDetail={openItemDetailWithResume}
                  onToggleFavorite={(id) => void handleToggleFavorite(id)}
                  onOpenExportStack={(stackId) => {
                    navigateTo('stacks');
                    setExportStackId(stackId);
                  }}
                  onResumeLastWork={() => {
                    const target = retention.resumeTarget;
                    if (!target) {
                      navigateTo(isViewRestrictedForCurrentUser('roadmap') ? 'catalog' : 'roadmap');
                      return;
                    }
                    if (isViewRestrictedForCurrentUser(target.view)) {
                      navigateTo('catalog');
                      return;
                    }
                    navigateTo(target.view);
                    if (target.itemId) {
                      setDetailItemId(target.itemId);
                    }
                  }}
                  onToggleSiteBookmark={(siteId) => {
                    updateRetention((prev) => ({
                      ...prev,
                      siteBookmarks: prev.siteBookmarks.includes(siteId)
                        ? prev.siteBookmarks.filter((x) => x !== siteId)
                        : [...prev.siteBookmarks, siteId],
                    }));
                    toast('تم تحديث المواقع المحفوظة.');
                  }}
                />
              )}

              {isCatalogFamily && (
                <CatalogView
                  items={items}
                  currentUser={currentUser}
                  hardwareProfile={hardwareProfile}
                  categoryFilter={catalogCategory}
                  onCategoryChange={(cat) => {
                    setCatalogCategory(cat);
                    setActiveView(
                      cat === 'all'
                        ? 'catalog'
                        : cat === 'project'
                          ? 'projects'
                          : cat === 'model'
                            ? 'models'
                            : 'programs'
                    );
                  }}
                  searchQuery={searchQuery}
                  selectedIds={selectedIds}
                  onToggleSelect={toggleSelectId}
                  onSelectAllVisible={selectAllVisible}
                  onClearSelection={() => setSelectedIds(new Set())}
                  onOpenDetail={openItemDetailWithResume}
                  onEditItem={(id) => {
                    const target = items.find((i) => i.id === id) || null;
                    if (!target || !currentUser || target.ownerId !== currentUser.id) {
                      requireAuth('login');
                      return;
                    }
                    setEditorState({ open: true, editingItem: target, prefill: null });
                  }}
                  onForkItem={(id) => void handleForkItem(id)}
                  onToggleFavorite={(id) => void handleToggleFavorite(id)}
                  onCreateStackFromSelection={() => {
                    if (!currentUser) {
                      requireAuth('login');
                      return;
                    }
                    navigateTo('stacks');
                    setStackEditorState({
                      open: true,
                      editingStackId: null,
                      preselectedIds: Array.from(selectedIds),
                    });
                  }}
                  onAddSelectionToExistingStack={() => {
                    if (!currentUser) {
                      requireAuth('login');
                      return;
                    }
                    if (myOwnedStacks.length === 0) {
                      navigateTo('stacks');
                      setStackEditorState({
                        open: true,
                        editingStackId: null,
                        preselectedIds: Array.from(selectedIds),
                      });
                      toast('أنشئ بيئة عمل جديدة لحسابك الآن.');
                    } else {
                      setAddToStackModalOpen(true);
                    }
                  }}
                  onDownloadQuickScript={downloadQuickScript}
                  onOpenManifestImport={() => {
                    if (!currentUser) {
                      requireAuth('login');
                      return;
                    }
                    setManifestModalOpen(true);
                  }}
                  onCompareSelection={() => setCompareModalOpen(true)}
                />
              )}

              {activeView === 'languages' && (
                <LanguagesView
                  bookmarkedIds={retention.languageBookmarks}
                  onToggleBookmark={(langId) => {
                    updateRetention((prev) => ({
                      ...prev,
                      languageBookmarks: prev.languageBookmarks.includes(langId)
                        ? prev.languageBookmarks.filter((x) => x !== langId)
                        : [...prev.languageBookmarks, langId],
                    }));
                    toast('تم تحديث مفضلة اللغات.');
                  }}
                  onCreateProjectFromLanguage={handleCreateProjectFromLanguage}
                  onAddNote={isViewRestrictedForCurrentUser('notes') ? undefined : handleAddStudyNote}
                />
              )}

              {activeView === 'sites' && (
                <SitesView
                  sites={sites}
                  currentUser={currentUser}
                  bookmarkedIds={retention.siteBookmarks}
                  onToggleBookmark={(siteId) => {
                    updateRetention((prev) => ({
                      ...prev,
                      siteBookmarks: prev.siteBookmarks.includes(siteId)
                        ? prev.siteBookmarks.filter((x) => x !== siteId)
                        : [...prev.siteBookmarks, siteId],
                    }));
                    toast('تم تحديث المواقع المحفوظة.');
                  }}
                  onRequireOwnerAuth={() =>
                    requireAuth('login', 'سجّل الدخول بحساب مدير المنتج لإضافة موقع جديد.')
                  }
                  onAddSite={handleAddSite}
                  onAddNote={isViewRestrictedForCurrentUser('notes') ? undefined : handleAddStudyNote}
                />
              )}

              {activeView === 'lab' && !isViewRestrictedForCurrentUser('lab') && (
                <LabView
                  favoriteIds={labFavoriteIds}
                  onToggleFavorite={(ideaId) => {
                    setLabFavoriteIds((prev) =>
                      prev.includes(ideaId) ? prev.filter((x) => x !== ideaId) : [...prev, ideaId]
                    );
                  }}
                  onConvertToProject={handleConvertIdeaToProject}
                  onViewProjects={() => navigateTo('projects')}
                  onNewBlankProject={() =>
                    openEditorWithPrefill({ category: 'project', visibility: 'public' })
                  }
                  onToast={toast}
                />
              )}

              {activeView === 'forum' && (
                <ForumView
                  threads={forumThreads}
                  currentUser={currentUser}
                  forumTheme={forumTheme}
                  userAvatars={userAvatars}
                  onChangeForumTheme={(id) => void handleChangeForumTheme(id)}
                  onOpenUserSettings={handleOpenUserSettings}
                  onLikeThread={(id) => void handleLikeThread(id)}
                  onMarkThreadViewed={handleMarkThreadViewed}
                  onAddReply={(id, body) => void handleAddReply(id, body)}
                  onCreateThread={(p) => void handleCreateThread(p)}
                  onRequireAuth={() =>
                    requireAuth('login', 'سجّل الدخول للمشاركة وفتح مواضيع جديدة في المنتدى.')
                  }
                />
              )}

              {activeView === 'stacks' && (
                <StacksView
                  stacks={stacks}
                  items={items}
                  currentUser={currentUser}
                  editingStackId={stackEditorState.editingStackId}
                  preselectedIds={stackEditorState.preselectedIds}
                  isStackModalOpen={stackEditorState.open}
                  exportStackId={exportStackId}
                  onOpenNewStack={() => {
                    if (!currentUser) {
                      requireAuth('login');
                      return;
                    }
                    setStackEditorState({
                      open: true,
                      editingStackId: null,
                      preselectedIds: Array.from(selectedIds),
                    });
                  }}
                  onEditStack={(id) =>
                    setStackEditorState({ open: true, editingStackId: id, preselectedIds: [] })
                  }
                  onCloseStackModal={() =>
                    setStackEditorState({ open: false, editingStackId: null, preselectedIds: [] })
                  }
                  onSaveStack={(stackData) => void handleSaveStack(stackData)}
                  onDeleteStack={(id) => void handleDeleteStack(id)}
                  onOpenExport={(id) => setExportStackId(id)}
                  onCloseExport={() => setExportStackId(null)}
                  onToast={toast}
                />
              )}

              {activeView === 'readiness' && !isViewRestrictedForCurrentUser('readiness') && (
                <ReadinessView
                  items={items}
                  currentUser={currentUser}
                  hardwareProfile={hardwareProfile}
                  onUpdateHardwareProfile={handleUpdateHardwareProfile}
                  onOpenDetail={(id) => setDetailItemId(id)}
                  onEditItem={(id) => {
                    const target = items.find((i) => i.id === id) || null;
                    if (!target) return;
                    setEditorState({ open: true, editingItem: target, prefill: null });
                  }}
                />
              )}

              {activeView === 'ai-mentor' && !isViewRestrictedForCurrentUser('ai-mentor') && (
                <AiMentorView onToast={toast} />
              )}

              {activeView === 'devtools' && (
                <DevToolsView
                  activeTool={activeDevTool}
                  onSelectTool={setActiveDevTool}
                  favoriteToolIds={retention.favoriteToolIds}
                  recentToolIds={retention.recentToolIds}
                  usedToolIdsToday={
                    retention.lastToolXpDate === todayKey ? retention.usedToolIdsToday : []
                  }
                  toolUsageCounts={retention.toolUsageCounts}
                  onToggleFavoriteTool={(toolId) => {
                    updateRetention((prev) => {
                      const exists = prev.favoriteToolIds.includes(toolId);
                      return {
                        ...prev,
                        favoriteToolIds: exists
                          ? prev.favoriteToolIds.filter((id) => id !== toolId)
                          : [toolId, ...prev.favoriteToolIds],
                      };
                    });
                    toast('تم تحديث قائمة الأدوات المفضلة.');
                  }}
                  onToolUsed={(toolId, label) => {
                    recordRetentionReward({
                      xpDelta: 10,
                      toolId,
                      successToast: `تم تشغيل ${label}`,
                    });
                  }}
                  onToast={toast}
                />
              )}

              {activeView === 'notes' && !isViewRestrictedForCurrentUser('notes') && (
                <NotesView
                  notes={retention.notes}
                  onAddNote={handleAddStudyNote}
                  onUpdateNote={handleUpdateStudyNote}
                  onDeleteNote={handleDeleteStudyNote}
                  onOpenLinkedTarget={(note: StudyNote) => {
                    if (note.targetType === 'item' && note.targetId) {
                      navigateTo('catalog');
                      setDetailItemId(note.targetId);
                    } else if (note.targetType === 'site') {
                      navigateTo('sites');
                    } else if (note.targetType === 'language') {
                      navigateTo('languages');
                    }
                  }}
                  onToast={toast}
                />
              )}

              {activeView === 'daily-challenge' && !isViewRestrictedForCurrentUser('daily-challenge') && (
                <DailyChallengeView
                  totalXp={retention.xp}
                  streakDays={retention.streakDays}
                  todayKey={todayKey}
                  solvedChallengeDates={retention.solvedChallengeDates}
                  onAwardChallengeXp={(xpDelta, solvedRound) => {
                    recordRetentionReward({
                      xpDelta,
                      markChallengeSolved: solvedRound,
                      successToast: solvedRound ? 'أتممت جولة التحدي اليومي' : 'إجابة صحيحة',
                    });
                  }}
                />
              )}

              {activeView === 'pomodoro-focus' && !isViewRestrictedForCurrentUser('pomodoro-focus') && (
                <PomodoroFocusView
                  completedSessions={retention.pomodoroSessions}
                  tasks={retention.studyTasks}
                  onCompleteSession={() => {
                    recordRetentionReward({
                      xpDelta: 30,
                      incrementPomodoro: true,
                      successToast: 'أتممت جلسة تركيز بومودورو',
                    });
                  }}
                  onAddTask={(title) => {
                    updateRetention((prev) => ({
                      ...prev,
                      studyTasks: [
                        ...prev.studyTasks,
                        { id: `task-${Date.now()}`, title, done: false },
                      ],
                    }));
                    toast('تمت إضافة المهمة الدراسية.');
                  }}
                  onToggleTask={(taskId) => {
                    updateRetention((prev) => ({
                      ...prev,
                      studyTasks: prev.studyTasks.map((t) =>
                        t.id === taskId ? { ...t, done: !t.done } : t
                      ),
                    }));
                  }}
                  onDeleteTask={(taskId) => {
                    updateRetention((prev) => ({
                      ...prev,
                      studyTasks: prev.studyTasks.filter((t) => t.id !== taskId),
                    }));
                  }}
                />
              )}

              {activeView === 'roadmap' && !isViewRestrictedForCurrentUser('roadmap') && (
                <CareerRoadmapView onToast={toast} />
              )}

              {activeView === 'owner-settings' && isSettingsOwner && (
                <OwnerSettingsView
                  currentUser={currentUser}
                  ownerRestrictions={ownerRestrictions}
                  saving={savingOwnerSettings}
                  onSaveRestrictions={(next, msg) => void handleSaveOwnerRestrictions(next, msg)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <LeftToolsBar
          activeView={activeView}
          activeTool={activeDevTool}
          favoriteToolIds={retention.favoriteToolIds}
          usedToolIdsToday={
            retention.lastToolXpDate === todayKey ? retention.usedToolIdsToday : []
          }
          xp={retention.xp}
          streakDays={retention.streakDays}
          notesCount={retention.notes.length}
          ownerRestrictions={ownerRestrictions}
          isSettingsOwner={isSettingsOwner}
          mobileOpen={leftToolsMobileOpen}
          onCloseMobile={() => setLeftToolsMobileOpen(false)}
          onSelectTool={(toolId) => {
            setActiveDevTool(toolId);
            navigateTo('devtools');
          }}
          onNavigate={navigateTo}
        />
        </div>

        <MobileArcNav
          activeView={activeView}
          onSelectView={navigateTo}
          currentUser={currentUser}
          ownerRestrictions={ownerRestrictions}
          unreadForumCount={forumThreads.filter((t) => t.unread).length}
        />
      </div>

      {/* Global Modals */}
      {authModal.open && (
        <AuthModal
          initialMode={authModal.mode}
          onClose={() => {
            setAuthModal((prev) => ({ ...prev, open: false }));
            setPendingPrefillAfterAuth(null);
          }}
          onAuthenticated={handleAuthenticated}
        />
      )}

      {userSettingsState.open && currentUser && (
        <UserSettingsModal
          open={userSettingsState.open}
          currentUser={currentUser}
          forumTheme={forumTheme}
          initialTab={userSettingsState.tab}
          onClose={() => setUserSettingsState((prev) => ({ ...prev, open: false }))}
          onSaveProfile={handleSaveUserProfile}
          onChangePassword={handleChangeUserPassword}
          onChangeForumTheme={handleChangeForumTheme}
        />
      )}

      {editorState.open && (
        <ItemEditorModal
          initialItem={editorState.editingItem}
          prefill={editorState.prefill}
          onClose={() => setEditorState({ open: false, editingItem: null, prefill: null })}
          onSave={(payload) => void handleSaveItem(payload)}
        />
      )}

      {detailItem && (
        <ItemDetailModal
          item={detailItem}
          currentUser={currentUser}
          hardwareProfile={hardwareProfile}
          onClose={() => setDetailItemId(null)}
          onToggleChecklistStep={(itemId, stepId) =>
            void handleToggleChecklistStep(itemId, stepId)
          }
          onAddChecklistStep={(itemId, text) =>
            void handleAddChecklistStep(itemId, text)
          }
          onToggleFavorite={(itemId) => void handleToggleFavorite(itemId)}
          onFork={(itemId) => void handleForkItem(itemId)}
          onEdit={(id) => {
            setDetailItemId(null);
            const target = items.find((i) => i.id === id) || null;
            setEditorState({ open: true, editingItem: target, prefill: null });
          }}
          onDelete={(id) => void handleDeleteItem(id)}
          onAddNote={isViewRestrictedForCurrentUser('notes') ? undefined : handleAddStudyNote}
        />
      )}

      {compareModalOpen && (
        <CompareModal
          items={items.filter((i) => selectedIds.has(i.id))}
          hardwareProfile={hardwareProfile}
          onClose={() => setCompareModalOpen(false)}
          onOpenDetail={openItemDetailWithResume}
        />
      )}

      {manifestModalOpen && (
        <ManifestImportModal
          onClose={() => setManifestModalOpen(false)}
          onImportCandidates={(c) => void handleImportManifestCandidates(c)}
        />
      )}

      {addToStackModalOpen && (
        <AddToStackModal
          stacks={myOwnedStacks}
          onClose={() => setAddToStackModalOpen(false)}
          onSelectStack={(id) => void handleAddSelectionToStack(id)}
        />
      )}

      {/* Toasts */}
      <div
        className="fixed top-20 left-4 z-50 flex flex-col gap-2 pointer-events-none"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="pointer-events-auto rounded-2xl border border-[#8c94ff]/40 bg-white/85 dark:bg-[#1c2030]/85 backdrop-blur-xl px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white shadow-lg"
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
