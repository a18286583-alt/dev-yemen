'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface LaunchScreenProps {
  open: boolean;
  onFinish: () => void;
}

const STEPS: Array<[number, string]> = [
  [18, 'تهيئة منصة أطلس التقنية...'],
  [43, 'مزامنة مشاريع المجتمع وبيئات العمل...'],
  [67, 'تشغيل محرك الجاهزية وتوافق الأجهزة...'],
  [88, 'تحميل مكتبة اللغات ومختبر الأفكار...'],
  [100, 'أطلس التقنية جاهز — مرحباً بك'],
];

export default function LaunchScreen({ open, onFinish }: LaunchScreenProps) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('تهيئة منصة أطلس التقنية...');
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (!open) return;
    let value = 0;
    let stepIndex = 0;
    let closeTimer: number | null = null;

    const resetTimer = window.setTimeout(() => {
      setProgress(0);
      setStatusText(STEPS[0][1]);
    }, 0);

    const intervalId = window.setInterval(() => {
      const target = STEPS[stepIndex]?.[0] ?? 100;
      value = Math.min(target, value + 3);
      setProgress(value);

      if (value >= target) {
        setStatusText(STEPS[stepIndex]?.[1] || 'أطلس التقنية جاهز');
        stepIndex += 1;
      }

      if (value >= 100) {
        window.clearInterval(intervalId);
        closeTimer = window.setTimeout(() => {
          onFinishRef.current();
        }, 420);
      }
    }, 45);

    return () => {
      window.clearTimeout(resetTimer);
      window.clearInterval(intervalId);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.025 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="tech-loading-screen fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden text-slate-50 px-6"
          role="status"
          aria-label="جارٍ تهيئة أطلس التقنية"
        >
          <button
            type="button"
            onClick={onFinish}
            className="absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>تخطي</span>
          </button>

          <div className="loading-grid" aria-hidden="true" />
          <div className="loading-horizon" aria-hidden="true">
            <span />
          </div>

          <div className="loading-orb mb-6 relative z-10" aria-hidden="true">
            <div className="loading-orb-core">
              <span className="text-base font-black tracking-wider text-white">ATLAS</span>
            </div>
            <div className="loading-earth">
              <div className="earth-atmosphere" />
              <div className="earth-grid-horizontal" />
              <div className="earth-grid-vertical" />
              <div className="earth-land land-one" />
              <div className="earth-land land-two" />
              <div className="earth-land land-three" />
              <div className="earth-light earth-light-one" />
              <div className="earth-light earth-light-two" />
              <div className="earth-light earth-light-three" />
              <div className="earth-node node-one" />
              <div className="earth-node node-two" />
              <div className="earth-node node-three" />
            </div>
            <span className="loading-ring ring-one" />
            <span className="loading-ring ring-two" />
            <span className="loading-ring ring-three" />
            <span className="loading-satellite satellite-one" />
            <span className="loading-satellite satellite-two" />
            <span className="data-arc arc-one" />
            <span className="data-arc arc-two" />
            <span className="data-arc arc-three" />
          </div>

          <div className="relative z-10 text-center">
            <div className="mb-2 flex items-center justify-center gap-2.5 font-mono text-[11px] tracking-[0.16em] text-indigo-300">
              <span className="h-px w-6 bg-gradient-to-r from-transparent to-indigo-400" />
              <span>TECH ATLAS · COMMUNITY</span>
              <span className="h-px w-6 bg-gradient-to-l from-transparent to-indigo-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              مرحباً بك في{' '}
              <span className="bg-gradient-to-r from-[#8c94ff] to-cyan-300 bg-clip-text text-transparent">
                أطلس التقنية
              </span>
            </h2>
            <p className="mt-2 min-h-6 text-sm text-slate-400">{statusText}</p>
          </div>

          <div className="relative z-10 mt-6 w-full max-w-sm" dir="ltr">
            <div className="mb-2 flex justify-between text-xs text-slate-400" dir="rtl">
              <span>جارٍ تهيئة المنصة</span>
              <strong className="font-mono tabular-nums text-indigo-300">{progress}%</strong>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full border border-slate-700/50 bg-slate-900/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-violet-400 shadow-[0_0_14px_rgba(34,211,238,0.55)] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div
            className="absolute bottom-5 left-6 z-10 hidden sm:flex flex-col font-mono text-[10px] leading-relaxed tracking-wider text-slate-400/50"
            dir="ltr"
          >
            <span>ATLAS://COMMUNITY/SYNC</span>
            <span>HARDWARE MATCHER READY</span>
            <span>INDEXING: {progress}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
