import type {
  AtlasItem,
  ForumThread,
  HelpfulSite,
  LocalRetentionState,
  NoteTargetType,
  StudyNote,
  UserPublic,
} from './types';

const RETENTION_STORAGE_KEY = 'techAtlasRetentionV1';

export interface RankInfo {
  title: string;
  level: number;
  currentXp: number;
  nextThreshold: number;
  progressPercent: number;
}

export interface BadgeMeta {
  id: string;
  title: string;
  description: string;
  hint: string;
}

export const BADGE_CATALOG: BadgeMeta[] = [
  {
    id: 'first-spark',
    title: 'الشرارة الأولى',
    description: 'تسجيل أول نشاط تقني داخل المنصة.',
    hint: 'أنجز أي تحدٍ أو أداة أو جلسة تركيز',
  },
  {
    id: 'streak-3',
    title: 'التزام 3 أيام',
    description: 'العودة والتفاعل 3 أيام متتالية.',
    hint: 'حافظ على سلسلة الالتزام لمدة 3 أيام',
  },
  {
    id: 'focus-master',
    title: 'سيد التركيز',
    description: 'إتمام 5 جلسات بومودورو بنجاح.',
    hint: 'أكمل 5 جلسات دراسة عبر المؤقت',
  },
  {
    id: 'quiz-solver',
    title: 'متحدي البرمجة',
    description: 'إتمام تحدي تقني يومي بنجاح.',
    hint: 'أكمل جولة التحدي اليومي',
  },
  {
    id: 'note-archivist',
    title: 'مدوّن المعرفة',
    description: 'حفظ 3 ملاحظات تعليمية في المفكرة.',
    hint: 'أضف 3 ملاحظات تعلم مرتبطة بالمحتوى',
  },
  {
    id: 'atlas-builder',
    title: 'خبير الأدوات',
    description: 'جمع 250 نقطة خبرة XP فأكثر.',
    hint: 'اجمع 250 XP عبر الأنشطة المتنوعة',
  },
];

export const DEFAULT_RETENTION_STATE: LocalRetentionState = {
  xp: 0,
  streakDays: 0,
  lastActiveDate: null,
  activityCounts: {},
  unlockedBadgeIds: [],
  solvedChallengeDates: [],
  usedToolIdsToday: [],
  lastToolXpDate: null,
  favoriteToolIds: ['json-formatter', 'jwt-decoder', 'regex-tester', 'http-tester'],
  recentToolIds: [],
  toolUsageCounts: {},
  pomodoroSessions: 0,
  studyTasks: [
    { id: 'task-1', title: 'مراجعة خوارزميات هياكل البيانات', done: false },
    { id: 'task-2', title: 'تطبيق مشروع Next.js عملي', done: true },
    { id: 'task-3', title: 'قراءة ملخص أمن الويب OWASP', done: false },
  ],
  notes: [],
  resumeTarget: null,
  siteBookmarks: [],
  languageBookmarks: [],
};

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDateKey(): string {
  return formatDateKey(new Date());
}

export function getYesterdayDateKey(baseDate = new Date()): string {
  const prev = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - 1);
  return formatDateKey(prev);
}

export function loadLocalRetentionState(): LocalRetentionState {
  if (typeof window === 'undefined') return DEFAULT_RETENTION_STATE;
  try {
    const raw = localStorage.getItem(RETENTION_STORAGE_KEY);
    if (!raw) return DEFAULT_RETENTION_STATE;
    const parsed = JSON.parse(raw) as Partial<LocalRetentionState>;
    return {
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      streakDays:
        typeof parsed.streakDays === 'number' && parsed.streakDays >= 0
          ? parsed.streakDays
          : 0,
      lastActiveDate:
        typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      activityCounts:
        parsed.activityCounts && typeof parsed.activityCounts === 'object'
          ? parsed.activityCounts
          : {},
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds)
        ? parsed.unlockedBadgeIds
        : [],
      solvedChallengeDates: Array.isArray(parsed.solvedChallengeDates)
        ? parsed.solvedChallengeDates
        : [],
      usedToolIdsToday: Array.isArray(parsed.usedToolIdsToday)
        ? parsed.usedToolIdsToday
        : [],
      lastToolXpDate:
        typeof parsed.lastToolXpDate === 'string' ? parsed.lastToolXpDate : null,
      favoriteToolIds: Array.isArray(parsed.favoriteToolIds)
        ? parsed.favoriteToolIds.filter((x): x is string => typeof x === 'string')
        : DEFAULT_RETENTION_STATE.favoriteToolIds,
      recentToolIds: Array.isArray(parsed.recentToolIds)
        ? parsed.recentToolIds.filter((x): x is string => typeof x === 'string').slice(0, 12)
        : [],
      toolUsageCounts:
        parsed.toolUsageCounts && typeof parsed.toolUsageCounts === 'object'
          ? (Object.fromEntries(
              Object.entries(parsed.toolUsageCounts).filter(
                ([k, v]) => typeof k === 'string' && typeof v === 'number' && v >= 0
              )
            ) as Record<string, number>)
          : {},
      pomodoroSessions:
        typeof parsed.pomodoroSessions === 'number' && parsed.pomodoroSessions >= 0
          ? parsed.pomodoroSessions
          : 0,
      studyTasks: Array.isArray(parsed.studyTasks)
        ? parsed.studyTasks
        : DEFAULT_RETENTION_STATE.studyTasks,
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      resumeTarget: parsed.resumeTarget || null,
      siteBookmarks: Array.isArray(parsed.siteBookmarks) ? parsed.siteBookmarks : [],
      languageBookmarks: Array.isArray(parsed.languageBookmarks)
        ? parsed.languageBookmarks
        : [],
    };
  } catch {
    return DEFAULT_RETENTION_STATE;
  }
}

export function saveLocalRetentionState(state: LocalRetentionState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(RETENTION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function getRankInfo(xp: number): RankInfo {
  const ranks = [
    { level: 1, title: 'مستكشف تقني', min: 0, next: 100 },
    { level: 2, title: 'مطور ناشئ', min: 100, next: 250 },
    { level: 3, title: 'مهندس مشاريع', min: 250, next: 500 },
    { level: 4, title: 'معماري حلول', min: 500, next: 1000 },
    { level: 5, title: 'خبير أطلس التقنية', min: 1000, next: 2000 },
  ];

  const found =
    ranks.find((r) => xp < r.next) || ranks[ranks.length - 1];
  const span = Math.max(1, found.next - found.min);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((xp - found.min) / span) * 100))
  );

  return {
    title: found.title,
    level: found.level,
    currentXp: xp,
    nextThreshold: found.next,
    progressPercent,
  };
}

export function evaluateUnlockedBadges(state: LocalRetentionState): string[] {
  const unlocked = new Set(state.unlockedBadgeIds);
  const totalActions = Object.values(state.activityCounts).reduce((a, b) => a + b, 0);

  if (totalActions >= 1 || state.xp > 0) unlocked.add('first-spark');
  if (state.streakDays >= 3) unlocked.add('streak-3');
  if (state.pomodoroSessions >= 5) unlocked.add('focus-master');
  if (state.solvedChallengeDates.length >= 1) unlocked.add('quiz-solver');
  if (state.notes.length >= 3) unlocked.add('note-archivist');
  if (state.xp >= 250) unlocked.add('atlas-builder');

  return Array.from(unlocked);
}

export function recordActivityUpdate(
  prev: LocalRetentionState,
  opts: {
    xpDelta: number;
    todayKey: string;
    yesterdayKey: string;
    incrementCount?: boolean;
    markChallengeSolved?: boolean;
    incrementPomodoro?: boolean;
    toolId?: string;
  }
): { next: LocalRetentionState; newlyUnlocked: BadgeMeta[]; awardedXp: number } {
  const { todayKey, yesterdayKey } = opts;

  // Tool XP guard: allow once per tool per day to prevent empty spam
  let awardedXp = opts.xpDelta;
  let usedToolIdsToday =
    prev.lastToolXpDate === todayKey ? [...prev.usedToolIdsToday] : [];
  let lastToolXpDate = todayKey;

  let recentToolIds = [...prev.recentToolIds];
  const toolUsageCounts = { ...prev.toolUsageCounts };
  if (opts.toolId) {
    recentToolIds = [opts.toolId, ...recentToolIds.filter((id) => id !== opts.toolId)].slice(0, 12);
    toolUsageCounts[opts.toolId] = (toolUsageCounts[opts.toolId] || 0) + 1;
    if (usedToolIdsToday.includes(opts.toolId)) {
      awardedXp = 0;
    } else {
      usedToolIdsToday = [...usedToolIdsToday, opts.toolId];
    }
  } else {
    lastToolXpDate = prev.lastToolXpDate || todayKey;
  }

  let nextStreak = prev.streakDays;
  if (prev.lastActiveDate !== todayKey) {
    if (prev.lastActiveDate === yesterdayKey) {
      nextStreak = Math.max(1, prev.streakDays + 1);
    } else {
      nextStreak = 1;
    }
  } else if (nextStreak === 0) {
    nextStreak = 1;
  }

  const shouldIncrementHeatmap = opts.incrementCount !== false && awardedXp > 0;
  const activityCounts = { ...prev.activityCounts };
  if (shouldIncrementHeatmap) {
    activityCounts[todayKey] = (activityCounts[todayKey] || 0) + 1;
  }

  const solvedChallengeDates =
    opts.markChallengeSolved && !prev.solvedChallengeDates.includes(todayKey)
      ? [...prev.solvedChallengeDates, todayKey]
      : prev.solvedChallengeDates;

  const pomodoroSessions = opts.incrementPomodoro
    ? prev.pomodoroSessions + 1
    : prev.pomodoroSessions;

  const candidate: LocalRetentionState = {
    ...prev,
    xp: prev.xp + awardedXp,
    streakDays: nextStreak,
    lastActiveDate: todayKey,
    activityCounts,
    solvedChallengeDates,
    usedToolIdsToday,
    lastToolXpDate,
    recentToolIds,
    toolUsageCounts,
    pomodoroSessions,
  };

  const nextBadges = evaluateUnlockedBadges(candidate);
  const newlyUnlocked = BADGE_CATALOG.filter(
    (b) => nextBadges.includes(b.id) && !prev.unlockedBadgeIds.includes(b.id)
  );

  return {
    next: { ...candidate, unlockedBadgeIds: nextBadges },
    newlyUnlocked,
    awardedXp,
  };
}

export function getDailySpotlightSite(
  sites: HelpfulSite[],
  dateKey: string
): HelpfulSite | null {
  if (!sites.length) return null;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return sites[hash % sites.length] || sites[0];
}

export interface HeatmapCell {
  dateKey: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function buildActivityHeatmap(
  activityCounts: Record<string, number>,
  totalDays = 84,
  anchorDate = new Date()
): HeatmapCell[] {
  const cells: HeatmapCell[] = [];
  for (let offset = totalDays - 1; offset >= 0; offset -= 1) {
    const d = new Date(
      anchorDate.getFullYear(),
      anchorDate.getMonth(),
      anchorDate.getDate() - offset
    );
    const key = formatDateKey(d);
    const count = activityCounts[key] || 0;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    cells.push({ dateKey: key, count, level });
  }
  return cells;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  roleTitle: string;
  points: number;
  projectsCount: number;
  forumContributions: number;
  isCurrentUser: boolean;
}

export function buildWeeklyLeaderboard(
  items: AtlasItem[],
  forumThreads: ForumThread[],
  currentUser: UserPublic | null,
  localXp: number
): LeaderboardEntry[] {
  const map = new Map<string, LeaderboardEntry>();

  const ensureEntry = (id: string, name: string, initials: string, roleTitle: string) => {
    const existing = map.get(id);
    if (existing) return existing;
    const entry: LeaderboardEntry = {
      id,
      name,
      initials: initials || name.trim().slice(0, 2) || 'أط',
      roleTitle,
      points: 0,
      projectsCount: 0,
      forumContributions: 0,
      isCurrentUser: Boolean(currentUser && currentUser.id === id),
    };
    map.set(id, entry);
    return entry;
  };

  items.forEach((item) => {
    const entry = ensureEntry(
      item.ownerId || item.ownerName,
      item.ownerName,
      item.ownerName.trim().slice(0, 2),
      'عضو مساهم'
    );
    entry.projectsCount += 1;
    entry.points += 45 + (item.favorite ? 10 : 0);
  });

  forumThreads.forEach((thread) => {
    const entry = ensureEntry(
      thread.authorId || thread.author,
      thread.author,
      thread.initials,
      thread.role
    );
    entry.forumContributions += 1;
    entry.points += 35 + thread.likes * 4;

    thread.replies.forEach((reply) => {
      const rEntry = ensureEntry(
        reply.authorId || reply.author,
        reply.author,
        reply.initials,
        reply.role
      );
      rEntry.forumContributions += 1;
      rEntry.points += 20;
    });
  });

  const activeUserKey = currentUser ? currentUser.id : 'local-guest';
  const activeUserEntry = ensureEntry(
    activeUserKey,
    currentUser ? currentUser.name : 'أنت (جلستك المحلية)',
    currentUser ? currentUser.initials : 'أن',
    currentUser ? currentUser.roleTitle : 'مستكشف نشط'
  );
  activeUserEntry.isCurrentUser = true;
  activeUserEntry.points += localXp;

  return Array.from(map.values())
    .sort((a, b) => b.points - a.points)
    .slice(0, 5);
}

export function createStudyNote(params: {
  title: string;
  body: string;
  targetType: NoteTargetType;
  targetId?: string;
  targetName?: string;
}): StudyNote {
  const now = Date.now();
  return {
    id: `note-${now}-${Math.random().toString(16).slice(2, 8)}`,
    title: params.title.trim(),
    body: params.body.trim(),
    targetType: params.targetType,
    targetId: params.targetId,
    targetName: params.targetName,
    createdAt: now,
    updatedAt: now,
  };
}
