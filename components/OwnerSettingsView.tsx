'use client';

import {
  ShieldCheck,
  Lock,
  Unlock,
  Settings,
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  Eye,
  Layers,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import {
  FIVE_TARGET_VIEWS,
  isSettingsPanelOwner,
  OWNER_MANAGED_FEATURES,
  PRIMARY_SETTINGS_OWNER_EMAIL,
  type ManagedFeatureGroup,
} from '@/lib/owner-settings';
import type { UserPublic } from '@/lib/types';

interface OwnerSettingsViewProps {
  currentUser: UserPublic | null;
  ownerRestrictions: Record<string, boolean>;
  saving?: boolean;
  onSaveRestrictions: (next: Record<string, boolean>, toastMsg: string) => void;
}

const GROUP_META: Array<{
  id: ManagedFeatureGroup;
  title: string;
  subtitle: string;
  Icon: typeof Layers;
}> = [
  {
    id: 'core-views',
    title: 'الواجهات الأساسية الخمس المحددة',
    subtitle: 'التحكم المباشر بإخفاء أو إظهار واجهات التعلّم والتحديات والتركيز والمسار المهني والجاهزية.',
    Icon: Layers,
  },
  {
    id: 'ideas-and-ai',
    title: 'الأفكار والأقسام الإضافية',
    subtitle: 'تقييد الوصول إلى مختبر الأفكار أو الموجه الذكي AI للمستخدمين والضيوف.',
    Icon: Sparkles,
  },
  {
    id: 'buttons-and-widgets',
    title: 'الأزرار وعناصر الواجهة',
    subtitle: 'إخفاء أزرار الإنشاء والتصدير وبطاقات الإحصائيات من لوحة التحكم والقوائم.',
    Icon: SlidersHorizontal,
  },
];

export default function OwnerSettingsView({
  currentUser,
  ownerRestrictions,
  saving = false,
  onSaveRestrictions,
}: OwnerSettingsViewProps) {
  const canAccess = isSettingsPanelOwner(currentUser?.email);

  if (!canAccess) {
    return (
      <div className="mx-auto max-w-2xl py-16 px-4 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          منطقة محمية بصلاحيات المالك
        </h2>
        <p className="text-sm text-slate-500 dark:text-[#838ba7]">
          هذه اللوحة تظهر وتعمل حصرياً لحساب المالك ({PRIMARY_SETTINGS_OWNER_EMAIL}). يرجى تسجيل الدخول بهذا الحساب للتحكم في تقييد الواجهات والأزرار والأفكار.
        </p>
      </div>
    );
  }

  const restrictions = ownerRestrictions || {};
  const restrictedCount = Object.values(restrictions).filter(Boolean).length;

  const handleToggle = (featureId: string, label: string) => {
    const currentlyRestricted = Boolean(restrictions[featureId]);
    const next = { ...restrictions };
    if (currentlyRestricted) {
      delete next[featureId];
    } else {
      next[featureId] = true;
    }
    onSaveRestrictions(
      next,
      currentlyRestricted
        ? `تم إتاحة وإظهار «${label}» للجميع.`
        : `تم تقييد وإخفاء «${label}» عن المستخدمين.`
    );
  };

  const handleRestrictFiveTargets = () => {
    const next = { ...restrictions };
    for (const id of FIVE_TARGET_VIEWS) {
      next[id] = true;
    }
    onSaveRestrictions(next, 'تم تقييد الواجهات الخمس المحددة بنجاح.');
  };

  const handleRestrictAll = () => {
    const next: Record<string, boolean> = {};
    for (const f of OWNER_MANAGED_FEATURES) {
      next[f.id] = true;
    }
    onSaveRestrictions(next, 'تم تقييد جميع الواجهات والأزرار والأفكار الخاضعة للتحكم.');
  };

  const handleResetAll = () => {
    onSaveRestrictions({}, 'تم إلغاء جميع القيود وإظهار كافة الواجهات والأزرار.');
  };

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  لوحة إعدادات وصلاحيات المالك الخاصة
                </h1>
                <span className="rounded-md bg-indigo-500/10 border border-indigo-500/25 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:text-[#a8afff]">
                  صلاحية حصرية · {restrictedCount} مقيد
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-[#838ba7] mt-1">
                تُحفظ الإعدادات على الخادم وتُطبق فوراً لإخفاء الواجهات والأزرار والأفكار المختارة عن الزوار وبقية الحسابات، مع بقائها متاحة لحسابك للمعاينة.
              </p>
            </div>
          </div>

          <div
            dir="ltr"
            className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#141724] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/[0.06]"
          >
            <Settings className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>{currentUser?.email}</span>
          </div>
        </div>

        {/* Quick Batch Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleRestrictFiveTargets}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] disabled:opacity-60 px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>تقييد الواجهات الـ 5 المحددة</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleRestrictAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 cursor-pointer transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>تقييد الكل</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] hover:border-emerald-500/50 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-emerald-500" />
              <span>إظهار الكل (إلغاء القيود)</span>
            </button>
          </div>

          {saving && (
            <span className="text-xs font-semibold text-indigo-600 dark:text-[#8c94ff]">
              جارٍ الحفظ في الخادم...
            </span>
          )}
        </div>
      </section>

      {/* Grouped Feature Controls */}
      <div className="space-y-6">
        {GROUP_META.map((group) => {
          const GroupIcon = group.Icon;
          const groupFeatures = OWNER_MANAGED_FEATURES.filter((f) => f.group === group.id);
          return (
            <section key={group.id} className="space-y-3">
              <div className="flex items-start gap-2.5 px-1">
                <GroupIcon className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {group.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#838ba7]">{group.subtitle}</p>
                </div>
              </div>

              <div className="grid gap-3">
                {groupFeatures.map((feat) => {
                  const isRestricted = Boolean(restrictions[feat.id]);
                  return (
                    <div
                      key={feat.id}
                      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5 transition-all ${
                        isRestricted
                          ? 'border-amber-500/35 bg-amber-500/[0.06] dark:bg-amber-500/[0.04]'
                          : 'border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030]'
                      }`}
                    >
                      <div className="space-y-1 max-w-2xl min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {feat.titleAr}
                          </h3>
                          <span
                            dir="ltr"
                            className="font-mono text-[11px] text-slate-400 dark:text-[#7c849f]"
                          >
                            ({feat.titleEn})
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold border ${
                              isRestricted
                                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25'
                                : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                            }`}
                          >
                            {isRestricted ? (
                              <>
                                <Lock className="w-3 h-3" />
                                <span>مقيد ومخفي</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                <span>متاح للجميع</span>
                              </>
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-[#838ba7]">
                          {feat.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleToggle(feat.id, feat.titleAr)}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                          isRestricted
                            ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                            : 'border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#151928] text-slate-700 dark:text-slate-300 hover:border-indigo-500'
                        }`}
                      >
                        {isRestricted ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            <span>إلغاء القيد (إظهار)</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>تقييد وإخفاء</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
