export type ItemCategory = 'project' | 'model' | 'program';

export type InstallType = 'web-app' | 'cli-tool' | 'desktop' | 'ai-model' | 'source';

export type ItemVisibility = 'public' | 'private';

export type ViewName =
  | 'dashboard'
  | 'catalog'
  | 'projects'
  | 'models'
  | 'programs'
  | 'languages'
  | 'sites'
  | 'lab'
  | 'forum'
  | 'stacks'
  | 'readiness'
  | 'ai-mentor'
  | 'roadmap'
  | 'daily-challenge'
  | 'pomodoro-focus'
  | 'devtools'
  | 'notes'
  | 'owner-settings';

export type NoteTargetType = 'general' | 'item' | 'site' | 'language';

export interface StudyNote {
  id: string;
  title: string;
  body: string;
  targetType: NoteTargetType;
  targetId?: string;
  targetName?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ResumeTarget {
  view: ViewName;
  title: string;
  subtitle: string;
  itemId?: string;
  updatedAt: number;
}

export interface StudyTask {
  id: string;
  title: string;
  done: boolean;
}

export interface LocalRetentionState {
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  activityCounts: Record<string, number>;
  unlockedBadgeIds: string[];
  solvedChallengeDates: string[];
  usedToolIdsToday: string[];
  lastToolXpDate: string | null;
  favoriteToolIds: string[];
  recentToolIds: string[];
  toolUsageCounts: Record<string, number>;
  pomodoroSessions: number;
  studyTasks: StudyTask[];
  notes: StudyNote[];
  resumeTarget: ResumeTarget | null;
  siteBookmarks: string[];
  languageBookmarks: string[];
}

export type SiteCategory =
  | 'learning'
  | 'docs'
  | 'ui-design'
  | 'tools'
  | 'practice'
  | 'ai-dev'
  | 'forums'
  | 'security-alt';

export type SiteAudience = 'all' | 'beginner' | 'developer';

export interface HelpfulSite {
  id: string;
  name: string;
  url: string;
  domain: string;
  category: SiteCategory;
  audience: SiteAudience;
  pricing: 'مجاني' | 'مجاني مع خطط' | 'مفتوح المصدر';
  summary: string;
  gradient: string;
  addedByName: string;
  addedById: string;
  createdAt: number;
}

export type StackTheme = 'cyan' | 'amber' | 'purple' | 'emerald';

export type StackTargetOs = 'Windows' | 'Linux' | 'Cross-Platform';

export type StackExportTab = 'readme' | 'ps1' | 'sh' | 'env' | 'blueprint' | 'html';

export type ForumThemeId =
  | 'obsidian-solid'
  | 'sandstone-solid'
  | 'aurora-gradient'
  | 'sunset-gradient'
  | 'ocean-gradient';

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  initials: string;
  avatarDataUrl?: string;
  forumTheme?: ForumThemeId;
  isOwner?: boolean;
  createdAt: number;
}

export interface ChecklistStep {
  id: string;
  text: string;
  done: boolean;
}

export interface AtlasItem {
  id: string;
  ownerId: string;
  ownerName: string;
  visibility: ItemVisibility;
  category: ItemCategory;
  name: string;
  version: string;
  sizeMB: number;
  installType: InstallType;
  platform: string;
  repoOrPath: string;
  command: string;
  offlineReady: boolean;
  minRamGB?: number;
  minVramGB?: number;
  tags: string[];
  priority: number;
  favorite: boolean;
  notes: string;
  createdAt: number;
  checklist?: ChecklistStep[];
}

export interface TechStack {
  id: string;
  ownerId: string;
  ownerName: string;
  visibility: ItemVisibility;
  name: string;
  version: string;
  targetOs: StackTargetOs;
  theme: StackTheme;
  description: string;
  itemIds: string[];
  createdAt: number;
}

export interface HardwareProfile {
  ramGB: number;
  vramGB: number;
  os: 'Windows' | 'Linux' | 'macOS';
  offlineMode: boolean;
}

export interface ActivityEntry {
  id: string;
  text: string;
  actorName: string;
  time: string;
  createdAt: number;
}

export interface ForumReply {
  id: string;
  authorId: string;
  author: string;
  initials: string;
  role: string;
  time: string;
  body: string;
  createdAt: number;
}

export type ForumCategory = 'all' | 'general' | 'projects' | 'help' | 'showcase';

export interface ForumThread {
  id: string;
  authorId: string;
  category: Exclude<ForumCategory, 'all'>;
  title: string;
  author: string;
  initials: string;
  role: string;
  time: string;
  tag: string;
  body: string;
  likes: number;
  likedByUserIds: string[];
  comments: number;
  views: number;
  hot: number;
  unread: boolean;
  replies: ForumReply[];
}

export interface ProgrammingLanguage {
  id: string;
  name: string;
  symbol: string;
  category: 'web' | 'data' | 'systems' | 'mobile' | 'games';
  color: string;
  level: string;
  tools: string;
  projects: string[];
}

export interface LanguageResource {
  name: string;
  for: string;
  icon: string;
  link: string;
  description: string;
}

export interface LanguageIdea {
  title: string;
  language: string;
  level: string;
  text: string;
}

export interface DeveloperTool {
  name: string;
  icon: string;
  category: string;
  detail: string;
}

export interface LabIdea {
  id: string;
  title: string;
  category: 'offline' | 'ai' | 'system' | 'security' | 'web' | 'games' | 'tools';
  language: string;
  difficulty: 'مبتدئ' | 'متوسط' | 'متقدم';
  duration: string;
  description: string;
  tools: string[];
  stages: string[];
}
