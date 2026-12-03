'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  CheckCircle2,
  Circle,
  Trophy,
  BookOpen,
  Code2,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
} from 'lucide-react';

interface RoadmapTrack {
  id: string;
  title: string;
  category: string;
  icon: typeof Code2;
  description: string;
  milestones: Array<{
    id: string;
    title: string;
    items: string[];
  }>;
}

const ROADMAPS: RoadmapTrack[] = [
  {
    id: 'fullstack',
    title: 'تطوير الويب المتكامل (Full-Stack Web)',
    category: 'تطوير وتصميم',
    icon: Code2,
    description: 'إتقان بناء الواجهات الأمامية والخوادم وقواعد البيانات وتطبيقات SaaS الحديثة.',
    milestones: [
      {
        id: 'fs-1',
        title: 'الأساسيات والواجهات',
        items: ['HTML5 & Semantic Markup', 'CSS Grid & Flexbox', 'JavaScript ES6+ & Async/Await', 'Git & GitHub Workflow'],
      },
      {
        id: 'fs-2',
        title: 'أطر العمل والمكتبات',
        items: ['React.js Hooks & State Management', 'Next.js App Router & Server Components', 'Tailwind CSS & Responsive Design', 'TypeScript & Type Safety'],
      },
      {
        id: 'fs-3',
        title: 'الخوادم وقواعد البيانات',
        items: ['Node.js & Express REST APIs', 'PostgreSQL & SQL Queries', 'Prisma or Drizzle ORM', 'Authentication & JWT / Cookies'],
      },
    ],
  },
  {
    id: 'ai-eng',
    title: 'هندسة الذكاء الاصطناعي ونماذج LLM',
    category: 'ذكاء اصطناعي',
    icon: Cpu,
    description: 'فهم تعلم الآلة، هندسة الأوامر، وكلاء AI، وبناء تطبيقات تعتمد على نماذج اللغة.',
    milestones: [
      {
        id: 'ai-1',
        title: 'أساسيات بايثون والبيانات',
        items: ['Python Advanced Programming', 'NumPy & Pandas for Data Analysis', 'Jupyter Notebooks & Colab', 'Basic Linear Algebra & Stats'],
      },
      {
        id: 'ai-2',
        title: 'نماذج اللغات وهندسة الأوامر',
        items: ['Google AI Studio & Gemini API', 'Prompt Engineering Patterns', 'Retrieval-Augmented Generation (RAG)', 'Vector Databases (Qdrant / Chroma)'],
      },
      {
        id: 'ai-3',
        title: 'الوكلاء وتطبيقات LLM',
        items: ['LangChain & LlamaIndex Frameworks', 'Running Local Models with Ollama', 'AI Agents & Function Calling', 'Evaluation & Guardrails'],
      },
    ],
  },
  {
    id: 'devops',
    title: 'الحوسبة السحابية والـ DevOps',
    category: 'أنظمة وبنية',
    icon: Layers,
    description: 'إدارة السيرفرات، الحاويات، أدوات النشر المستمر، ومتابعة الأداء والشبكات.',
    milestones: [
      {
        id: 'dev-1',
        title: 'أنظمة التشغيل والطرفية',
        items: ['Linux Command Line & Permissions', 'Bash Scripting & Automation', 'Networking TCP/IP, DNS & HTTP', 'SSH & Server Configuration'],
      },
      {
        id: 'dev-2',
        title: 'الحاويات والنسخ',
        items: ['Docker & Dockerfiles', 'Docker Compose Multi-container', 'CI/CD Pipelines (GitHub Actions)', 'Container Registries'],
      },
      {
        id: 'dev-3',
        title: 'السحابة والنشر',
        items: ['Cloud Platforms (AWS / GCP / Vercel)', 'Nginx & Reverse Proxies', 'Monitoring & Logging', 'Basic Kubernetes Concepts'],
      },
    ],
  },
];

interface CareerRoadmapViewProps {
  onToast: (msg: string) => void;
}

export default function CareerRoadmapView({ onToast }: CareerRoadmapViewProps) {
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({
    'Git & GitHub Workflow': true,
    'HTML5 & Semantic Markup': true,
    'CSS Grid & Flexbox': true,
  });

  const toggleItem = (itemName: string) => {
    setCompletedItems((prev) => {
      const next = { ...prev, [itemName]: !prev[itemName] };
      onToast(next[itemName] ? `تم إنجاز: ${itemName}` : `تم إلغاء إنجاز: ${itemName}`);
      return next;
    });
  };

  const totalMilestoneItems = ROADMAPS.reduce(
    (sum, t) => sum + t.milestones.reduce((s, m) => s + m.items.length, 0),
    0
  );
  const doneCount = Object.values(completedItems).filter(Boolean).length;
  const progressPct = Math.round((doneCount / totalMilestoneItems) * 100);

  return (
    <div className="space-y-5 pb-12 max-w-5xl mx-auto">
      {/* Hero Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-cyan-300/40 dark:border-cyan-500/25 bg-gradient-to-l from-cyan-50 via-white to-white dark:from-cyan-500/10 dark:via-[#1c2030] dark:to-[#1c2030] p-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-1">
            <Compass className="w-4 h-4 text-cyan-500" />
            <span>المسار المهني وخريطة مهارات طالب IT</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            متتبع الإنجاز والمهارات التقنية
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            خطط لمستقبلك البرمجي عبر مسارات متكاملة (Fullstack، AI، DevOps)، وتتبع المهارات التي أتقنتها خطوة بخطوة.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-cyan-200 dark:border-cyan-500/30 bg-white/80 dark:bg-[#151928] p-4">
          <div className="text-right">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">إجمالي التقدم</span>
            <strong className="text-xl font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
              {progressPct}%
            </strong>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-500">
            <Trophy className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* Tracks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ROADMAPS.map((track) => {
          const TrackIcon = track.icon;
          const trackItems = track.milestones.flatMap((m) => m.items);
          const trackDone = trackItems.filter((item) => completedItems[item]).length;
          const trackPct = Math.round((trackDone / trackItems.length) * 100);

          return (
            <article
              key={track.id}
              className="flex flex-col rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 shadow-lg"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  <TrackIcon className="w-5 h-5" />
                </div>
                <span className="rounded-full bg-slate-100 dark:bg-[#252a3f] px-2.5 py-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                  {trackPct}% مكتمل
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                {track.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4 flex-1">
                {track.description}
              </p>

              {/* Progress bar */}
              <div className="mb-4">
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 rounded-full transition-all"
                    style={{ width: `${trackPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-4">
                {track.milestones.map((m) => (
                  <div key={m.id} className="space-y-2">
                    <h4 className="text-xs font-bold text-indigo-600 dark:text-[#8c94ff]">
                      {m.title}
                    </h4>
                    <ul className="space-y-1.5">
                      {m.items.map((item) => {
                        const done = Boolean(completedItems[item]);
                        return (
                          <li key={item}>
                            <button
                              type="button"
                              onClick={() => toggleItem(item)}
                              className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-xs text-right transition-colors cursor-pointer ${
                                done
                                  ? 'border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-medium'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                              <span className="truncate">{item}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
