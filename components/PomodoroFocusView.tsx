'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Plus,
  Coffee,
  Brain,
  Trash2,
} from 'lucide-react';
import type { StudyTask } from '@/lib/types';

interface PomodoroFocusViewProps {
  completedSessions: number;
  tasks: StudyTask[];
  onCompleteSession: () => void;
  onAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export default function PomodoroFocusView({
  completedSessions,
  tasks,
  onCompleteSession,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}: PomodoroFocusViewProps) {
  const [mode, setMode] = useState<'pomodoro' | 'shortBreak' | 'longBreak'>('pomodoro');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const timerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onCompleteSession);
  useEffect(() => {
    onCompleteRef.current = onCompleteSession;
  }, [onCompleteSession]);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (mode === 'pomodoro') {
              onCompleteRef.current();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      window.clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isRunning, mode]);

  const switchMode = (newMode: 'pomodoro' | 'shortBreak' | 'longBreak') => {
    setMode(newMode);
    setIsRunning(false);
    if (newMode === 'pomodoro') setTimeLeft(25 * 60);
    else if (newMode === 'shortBreak') setTimeLeft(5 * 60);
    else setTimeLeft(15 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(newTaskTitle.trim());
    setNewTaskTitle('');
  };

  const progressPercent =
    mode === 'pomodoro'
      ? ((25 * 60 - timeLeft) / (25 * 60)) * 100
      : mode === 'shortBreak'
        ? ((5 * 60 - timeLeft) / (5 * 60)) * 100
        : ((15 * 60 - timeLeft) / (15 * 60)) * 100;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-2xl bg-white dark:bg-[#1c2030] border border-slate-200 dark:border-white/[0.08] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            مؤقت التركيز الدراسي · +30 XP عند إتمام كل جلسة تركيز
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            نظام بومودورو للتركيز العميق والمذاكرة الذكية
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            نظم جلسات دراستك ومهامك اليومية مع حفظ تلقائي للإنجازات في متصفحك.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-50 dark:bg-[#141724] rounded-2xl p-4 border border-slate-200 dark:border-white/[0.08] shrink-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black text-lg tabular-nums">
            {completedSessions}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">جلسات التركيز المنجزة</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">محفوظة في سجلك المحلي</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer Card */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] p-6 sm:p-8 flex flex-col items-center justify-center space-y-8">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#141724] p-1.5 border border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => switchMode('pomodoro')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'pomodoro'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              جلسة تركيز (25د)
            </button>
            <button
              type="button"
              onClick={() => switchMode('shortBreak')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'shortBreak'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              استراحة قصيرة (5د)
            </button>
            <button
              type="button"
              onClick={() => switchMode('longBreak')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'longBreak'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              استراحة طويلة (15د)
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="flex flex-col items-center justify-center h-56 w-56 sm:h-64 sm:w-64 rounded-full border-8 border-slate-100 dark:border-[#141724] bg-slate-50 dark:bg-[#151928] relative overflow-hidden">
              <div
                className="absolute inset-x-0 bottom-0 bg-emerald-500/15 transition-all duration-1000"
                style={{ height: `${progressPercent}%` }}
              />
              <span className="relative z-10 text-4xl sm:text-6xl font-black tabular-nums tracking-wider text-slate-900 dark:text-white font-mono">
                {formatTime(timeLeft)}
              </span>
              <span className="relative z-10 text-xs font-semibold text-slate-400 mt-2 flex items-center gap-1">
                <Timer className="w-3.5 h-3.5" />
                <span>{isRunning ? 'جاري التركيز...' : 'متوقف مؤقتاً'}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-bold text-white cursor-pointer transition-transform active:scale-95 ${
                isRunning ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>إيقاف مؤقت</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>بدء الجلسة</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                switchMode(mode);
              }}
              className="flex items-center justify-center h-11 w-11 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#141724] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              title="إعادة ضبط"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {mode === 'pomodoro' && (
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  onCompleteSession();
                  switchMode('pomodoro');
                }}
                className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
              >
                توثيق إنجاز الجلسة (+30 XP)
              </button>
            )}
          </div>
        </div>

        {/* Tasks & Focus Goals */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] p-6 flex flex-col space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">مهام التركيز</h2>
            </div>
            <span className="text-xs font-medium text-slate-400 tabular-nums">
              {tasks.filter((t) => t.done).length} / {tasks.length} منجزة
            </span>
          </div>

          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="أضف مهمة دراسية جديدة..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#141724] px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="flex items-center justify-center h-9 w-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shrink-0"
              aria-label="إضافة مهمة"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="flex-1 space-y-2 overflow-y-auto max-h-[300px]">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-colors ${
                  task.done
                    ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-400'
                    : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#141724] text-slate-800 dark:text-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex items-center gap-2.5 flex-1 text-right cursor-pointer min-w-0"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      task.done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                  <span className={`text-xs font-medium truncate ${task.done ? 'line-through' : ''}`}>
                    {task.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                  aria-label="حذف مهمة"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 flex items-center gap-3">
            <Coffee className="w-5 h-5 text-emerald-500 shrink-0" />
            <p className="text-[11px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
              تُحفظ مهامك وجلساتك تلقائياً في متصفحك وتضاف نقاطها إلى خريطة نشاطك اليومي.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
