export const PRIMARY_SETTINGS_OWNER_EMAIL = 'a18286583@gmail.com';

export function isSettingsPanelOwner(email?: string | null): boolean {
  if (!email || typeof email !== 'string') return false;
  return email.trim().toLowerCase() === PRIMARY_SETTINGS_OWNER_EMAIL;
}

export type ManagedFeatureGroup = 'core-views' | 'ideas-and-ai' | 'buttons-and-widgets';

export interface ManagedFeatureMeta {
  id: string;
  group: ManagedFeatureGroup;
  titleAr: string;
  titleEn: string;
  description: string;
}

export const OWNER_MANAGED_FEATURES: ManagedFeatureMeta[] = [
  {
    id: 'notes',
    group: 'core-views',
    titleAr: 'مفكرة التعلم والملاحظات',
    titleEn: 'Learning Notebook',
    description: 'تقييد صفحة مفكرة التعلم وإخفاء أزرار حفظ الملاحظات من البطاقات والشريط الجانبي.',
  },
  {
    id: 'daily-challenge',
    group: 'core-views',
    titleAr: 'التحدي اليومي والكويز',
    titleEn: 'Daily challenge and quiz',
    description: 'تقييد صفحة التحديات البرمجية اليومية وزر بدء تحدي اليوم في لوحة التحكم.',
  },
  {
    id: 'pomodoro-focus',
    group: 'core-views',
    titleAr: 'مؤقت التركيز والدراسة',
    titleEn: 'Focus and study timer',
    description: 'تقييد مؤقت بومودورو وإخفاء أزرار بدء جلسات التركيز والمهام الدراسية.',
  },
  {
    id: 'roadmap',
    group: 'core-views',
    titleAr: 'المسار المهني والمهارات',
    titleEn: 'Career path and skills',
    description: 'تقييد خريطة المهارات والمسارات التعليمية لطلاب تقنية المعلومات.',
  },
  {
    id: 'readiness',
    group: 'core-views',
    titleAr: 'الجاهزية وتوافق الجهاز',
    titleEn: 'Readiness and device compatibility',
    description: 'تقييد مركز فحص المواصفات وإخفاء أزراره من الشريط العلوي والبطاقة الجانبية.',
  },
  {
    id: 'lab',
    group: 'ideas-and-ai',
    titleAr: 'مختبر الأفكار',
    titleEn: 'Ideas Lab',
    description: 'تقييد عرض واجهة أفكار المشاريع وتحويل الأفكار في القائمة الجانبية.',
  },
  {
    id: 'ai-mentor',
    group: 'ideas-and-ai',
    titleAr: 'الموجه الذكي AI',
    titleEn: 'AI Mentor',
    description: 'تقييد الوصول إلى مساعد الذكاء الاصطناعي لطلاب IT في القائمة الجانبية.',
  },
  {
    id: 'btn:add-project',
    group: 'buttons-and-widgets',
    titleAr: 'أزرار إضافة المشاريع',
    titleEn: 'Add Project Buttons',
    description: 'إخفاء أزرار «إضافة مشروع» و«إضافة عنصر جديد» من لوحة التحكم للمستخدمين.',
  },
  {
    id: 'btn:export-workspace',
    group: 'buttons-and-widgets',
    titleAr: 'زر تنزيل فهرس الأطلس (JSON)',
    titleEn: 'Export Workspace Button',
    description: 'إخفاء زر تصدير قاعدة المعرفة JSON من القائمة الجانبية.',
  },
  {
    id: 'dashboard:heatmap',
    group: 'buttons-and-widgets',
    titleAr: 'خريطة النشاط اليومي والشارات',
    titleEn: 'Activity Heatmap & Badges',
    description: 'إخفاء خريطة النشاط (12 أسبوعاً) وشارات الإنجاز من لوحة التحكم.',
  },
  {
    id: 'dashboard:leaderboard',
    group: 'buttons-and-widgets',
    titleAr: 'لوحة الصدارة الأسبوعية',
    titleEn: 'Weekly Leaderboard Card',
    description: 'إخفاء بطاقة ترتيب الأعضاء الأسبوعي من العمود الجانبي بلوحة التحكم.',
  },
];

export const FIVE_TARGET_VIEWS = [
  'notes',
  'daily-challenge',
  'pomodoro-focus',
  'roadmap',
  'readiness',
] as const;

export const ALLOWED_RESTRICTION_KEYS = new Set(OWNER_MANAGED_FEATURES.map((f) => f.id));

export function sanitizeOwnerRestrictions(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const clean: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (ALLOWED_RESTRICTION_KEYS.has(key) && value === true) {
      clean[key] = true;
    }
  }
  return clean;
}
