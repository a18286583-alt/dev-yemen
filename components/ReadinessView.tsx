'use client';

import { useState } from 'react';
import {
  Gauge,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  WifiOff,
  Eye,
  Pencil,
  Sparkles,
} from 'lucide-react';
import {
  categoryMeta,
  evaluateHardwareCompatibility,
  evaluateItemReadiness,
} from '@/lib/format';
import type { AtlasItem, HardwareProfile, UserPublic } from '@/lib/types';

interface ReadinessViewProps {
  items: AtlasItem[];
  currentUser: UserPublic | null;
  hardwareProfile: HardwareProfile;
  onUpdateHardwareProfile: (next: HardwareProfile) => void;
  onOpenDetail: (id: string) => void;
  onEditItem: (id: string) => void;
}

export default function ReadinessView({
  items,
  currentUser,
  hardwareProfile,
  onUpdateHardwareProfile,
  onOpenDetail,
  onEditItem,
}: ReadinessViewProps) {
  const [activeTab, setActiveTab] = useState<'compatibility' | 'audit'>('compatibility');
  const [scope, setScope] = useState<'all' | 'mine' | 'needs-work'>('all');

  const compatItems = items.map((item) => ({
    item,
    compat: evaluateHardwareCompatibility(item, hardwareProfile),
    readiness: evaluateItemReadiness(item),
  }));

  const optimalCount = compatItems.filter((x) => x.compat.status === 'optimal').length;
  const cautionCount = compatItems.filter((x) => x.compat.status === 'caution').length;
  const upgradeCount = compatItems.filter((x) => x.compat.status === 'upgrade').length;

  const avgReadiness = compatItems.length
    ? Math.round(
        compatItems.reduce((sum, x) => sum + x.readiness.score, 0) / compatItems.length
      )
    : 0;

  const filteredAudit = compatItems.filter(({ item, readiness }) => {
    if (scope === 'mine' && (!currentUser || item.ownerId !== currentUser.id)) return false;
    if (scope === 'needs-work' && readiness.score >= 80) return false;
    return true;
  });

  return (
    <div className="space-y-5 pb-10">
      {/* Hero */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-300/40 dark:border-indigo-500/25 bg-gradient-to-l from-indigo-50 via-white to-white dark:from-indigo-500/10 dark:via-[#1c2030] dark:to-[#1c2030] p-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            بديل ذكي للفحص التقليدي · أطلس التقنية
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            مركز الجاهزية وتوافق الجهاز
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            اضبط مواصفات جهازك لترى فوراً أي المشاريع والنماذج تعمل بسلاسة لديك، وافحص مستوى توثيق وجودة المشاريع المنشورة في المجتمع.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#151928] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('compatibility')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'compatibility'
                ? 'bg-[#8c94ff] text-[#111322]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>مطابقة جهازك</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'audit'
                ? 'bg-[#8c94ff] text-[#111322]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>مدقق جودة المشاريع</span>
          </button>
        </div>
      </section>

      {activeTab === 'compatibility' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-4 items-start">
          {/* Hardware Profile Controls */}
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-white/[0.06] pb-3">
              <Cpu className="w-4 h-4 text-[#8c94ff]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                مواصفات جهازك الحالية
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    الذاكرة العشوائية (RAM)
                  </span>
                  <span className="font-mono font-bold text-indigo-600 dark:text-[#8c94ff] tabular-nums">
                    {hardwareProfile.ramGB} GB
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={128}
                  step={4}
                  value={hardwareProfile.ramGB}
                  onChange={(e) =>
                    onUpdateHardwareProfile({
                      ...hardwareProfile,
                      ramGB: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#8c94ff] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    ذاكرة الرسوميات (VRAM)
                  </span>
                  <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
                    {hardwareProfile.vramGB} GB
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={48}
                  step={2}
                  value={hardwareProfile.vramGB}
                  onChange={(e) =>
                    onUpdateHardwareProfile({
                      ...hardwareProfile,
                      vramGB: Number(e.target.value),
                    })
                  }
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  نظام التشغيل
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Windows', 'Linux', 'macOS'] as const).map((os) => (
                    <button
                      key={os}
                      type="button"
                      onClick={() => onUpdateHardwareProfile({ ...hardwareProfile, os })}
                      className={`rounded-lg py-2 font-mono text-[11px] font-bold cursor-pointer border transition-colors ${
                        hardwareProfile.os === os
                          ? 'border-[#8c94ff] bg-[#8c94ff]/15 text-indigo-700 dark:text-[#a8afff]'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {os}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-3 py-2.5 cursor-pointer">
                <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                  <WifiOff className="w-4 h-4 text-cyan-500" />
                  <span>العمل أوفلاين (بدون إنترنت)</span>
                </span>
                <input
                  type="checkbox"
                  checked={hardwareProfile.offlineMode}
                  onChange={(e) =>
                    onUpdateHardwareProfile({
                      ...hardwareProfile,
                      offlineMode: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#8c94ff]"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-white/[0.06] pt-3 text-center text-xs tabular-nums">
              <div className="rounded-lg bg-emerald-500/10 p-2">
                <strong className="block text-base text-emerald-500">{optimalCount}</strong>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">متوافق</span>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-2">
                <strong className="block text-base text-amber-500">{cautionCount}</strong>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">جزئي</span>
              </div>
              <div className="rounded-lg bg-rose-500/10 p-2">
                <strong className="block text-base text-rose-500">{upgradeCount}</strong>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">ترقية</span>
              </div>
            </div>
          </section>

          {/* Compatibility Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {compatItems.map(({ item, compat }) => {
              const meta = categoryMeta(item.category);
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {meta.name} · {item.ownerName}
                        </p>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                          {item.name}
                        </h4>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shrink-0 ${
                          compat.status === 'optimal'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : compat.status === 'caution'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                        }`}
                      >
                        {compat.status === 'optimal' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        <span>{compat.label}</span>
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {compat.reason}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/[0.05] pt-2.5 text-[11px]">
                    <span className="font-mono text-slate-400">{item.platform || '-'}</span>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(item.id)}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-[#8c94ff] hover:underline cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>التفاصيل</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: 'جميع عناصر المجتمع' },
                ...(currentUser ? [{ id: 'mine' as const, label: 'مشاريعي فقط' }] : []),
                { id: 'needs-work' as const, label: 'تحتاج إكمال التوثيق' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setScope(btn.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    scope === btn.id
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-[#8c94ff] tabular-nums">
              <Sparkles className="w-4 h-4" />
              <span>متوسط جاهزية الأطلس: {avgReadiness}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredAudit.map(({ item, readiness }) => {
              const isOwner = Boolean(currentUser && currentUser.id === item.ownerId);
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.ownerName}
                      </p>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {item.name}
                      </h4>
                    </div>
                    <span
                      className={`rounded-lg px-2 py-1 text-xs font-bold tabular-nums ${
                        readiness.score >= 80
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : readiness.score >= 60
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {readiness.score}% · {readiness.grade}
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-xs flex-1">
                    {readiness.checks.map((chk) => (
                      <li
                        key={chk.label}
                        className="flex items-center gap-2 text-slate-600 dark:text-slate-300"
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            chk.passed ? 'text-emerald-400' : 'text-slate-500/40'
                          }`}
                        />
                        <span className={chk.passed ? '' : 'text-slate-400 line-through'}>
                          {chk.label}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 dark:border-white/[0.05] pt-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(item.id)}
                      className="font-semibold text-indigo-600 dark:text-[#8c94ff] hover:underline cursor-pointer"
                    >
                      عرض البطاقة
                    </button>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => onEditItem(item.id)}
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-[#8c94ff] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>تحسين</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
