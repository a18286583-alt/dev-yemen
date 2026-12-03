'use client';

import { X, CheckCircle2, AlertTriangle, WifiOff, Cpu } from 'lucide-react';
import {
  categoryMeta,
  estimateModelMemory,
  evaluateHardwareCompatibility,
  evaluateItemReadiness,
  formatBytesFromMB,
  installTypeLabel,
} from '@/lib/format';
import type { AtlasItem, HardwareProfile } from '@/lib/types';

interface CompareModalProps {
  items: AtlasItem[];
  hardwareProfile: HardwareProfile;
  onClose: () => void;
  onOpenDetail: (id: string) => void;
}

export default function CompareModal({
  items,
  hardwareProfile,
  onClose,
  onOpenDetail,
}: CompareModalProps) {
  const compared = items.slice(0, 3);
  if (compared.length < 2) return null;

  const scored = compared.map((item) => {
    const compat = evaluateHardwareCompatibility(item, hardwareProfile);
    const readiness = evaluateItemReadiness(item);
    const compatPoints =
      compat.status === 'optimal' ? 30 : compat.status === 'caution' ? 15 : 0;
    return {
      item,
      compat,
      readiness,
      vram: estimateModelMemory(item),
      totalScore: readiness.score + compatPoints,
    };
  });

  const bestWinner = [...scored].sort((a, b) => b.totalScore - a.totalScore)[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-white/[0.06] px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              مقارنة العناصر جنباً إلى جنب ({compared.length} عناصر)
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#838ba7] mt-0.5 tabular-nums">
              مقاس التوافق محسوب حسب جهازك الحالي: {hardwareProfile.ramGB} GB RAM · {hardwareProfile.vramGB} GB VRAM · {hardwareProfile.os}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5 space-y-4">
          {/* Best Recommendation Banner */}
          <div className="rounded-xl border border-indigo-400/30 bg-indigo-50/70 dark:bg-indigo-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200">
              <Cpu className="w-4 h-4 text-[#8c94ff] shrink-0" />
              <span>
                الأنسب لجهازك الحالي بناءً على التوافق والجاهزية:{' '}
                <strong>{bestWinner.item.name}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDetail(bestWinner.item.id);
              }}
              className="font-bold text-indigo-700 dark:text-[#8c94ff] hover:underline cursor-pointer"
            >
              فتح تفاصيل الأفضل
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/[0.08]">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 dark:bg-[#151928] text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-white/[0.06]">
                <tr>
                  <th className="p-3 font-semibold w-40">المعيار</th>
                  {scored.map(({ item }) => (
                    <th key={item.id} className="p-3 font-bold text-slate-900 dark:text-white min-w-[180px]">
                      {item.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                <tr>
                  <td className="p-3 font-semibold text-slate-500 dark:text-slate-400">التصنيف والنوع</td>
                  {scored.map(({ item }) => (
                    <td key={item.id} className="p-3 text-slate-800 dark:text-slate-200">
                      {categoryMeta(item.category).name} · {installTypeLabel(item.installType)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-500 dark:text-slate-400">البيئة / المنصة</td>
                  {scored.map(({ item }) => (
                    <td key={item.id} className="p-3 text-slate-800 dark:text-slate-200">
                      {item.platform || '-'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-500 dark:text-slate-400">الحجم التقديري</td>
                  {scored.map(({ item }) => (
                    <td key={item.id} className="p-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {formatBytesFromMB(item.sizeMB)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-500 dark:text-slate-400">RAM / VRAM</td>
                  {scored.map(({ item, vram }) => (
                    <td key={item.id} className="p-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {vram
                        ? `${vram.minRamGB} GB RAM · ${vram.recommendedVramGB} GB VRAM`
                        : `${item.minRamGB || 4} GB RAM · ${item.minVramGB || 0} GB VRAM`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-500 dark:text-slate-400">التوافق مع جهازك</td>
                  {scored.map(({ item, compat }) => (
                    <td key={item.id} className="p-3">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          compat.status === 'optimal'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : compat.status === 'caution'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {compat.status === 'optimal' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        <span>{compat.label}</span>
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-500 dark:text-slate-400">مؤشر الجاهزية</td>
                  {scored.map(({ item, readiness }) => (
                    <td key={item.id} className="p-3 font-bold tabular-nums text-indigo-600 dark:text-[#8c94ff]">
                      {readiness.score}% ({readiness.grade})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-500 dark:text-slate-400">العمل أوفلاين</td>
                  {scored.map(({ item }) => (
                    <td key={item.id} className="p-3 text-slate-700 dark:text-slate-300">
                      {item.offlineReady ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                          <WifiOff className="w-3.5 h-3.5" />
                          <span>نعم، يعمل محلياً</span>
                        </span>
                      ) : (
                        'يتطلب اتصالاً'
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-500 dark:text-slate-400">الوسوم</td>
                  {scored.map(({ item }) => (
                    <td key={item.id} className="p-3 text-slate-500 dark:text-slate-400">
                      {item.tags.slice(0, 4).join(' · ') || '-'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
