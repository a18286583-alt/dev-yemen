'use client';

import { useState } from 'react';
import { triggerWaveFromEvent } from '@/components/WaveRipple';
import {
  Search,
  Star,
  ExternalLink,
  Plus,
  ArrowLeft,
  X,
  Compass,
  NotebookPen,
} from 'lucide-react';
import {
  DEVELOPER_TOOLS,
  LANGUAGE_IDEAS,
  LANGUAGE_RESOURCES,
  PROGRAMMING_LANGUAGES,
  ROADMAPS,
} from '@/lib/seed-data';
import type { ProgrammingLanguage } from '@/lib/types';

interface LanguagesViewProps {
  bookmarkedIds: string[];
  onToggleBookmark: (langId: string) => void;
  onCreateProjectFromLanguage: (lang: ProgrammingLanguage) => void;
  onAddNote?: (payload: {
    title: string;
    body: string;
    targetType: 'language';
    targetId: string;
    targetName: string;
  }) => void;
}

export default function LanguagesView({
  bookmarkedIds,
  onToggleBookmark,
  onCreateProjectFromLanguage,
  onAddNote,
}: LanguagesViewProps) {
  const [category, setCategory] = useState<'all' | ProgrammingLanguage['category']>('all');
  const [search, setSearch] = useState('');
  const [selectedLang, setSelectedLang] = useState<ProgrammingLanguage | null>(null);
  const [activeRoadmap, setActiveRoadmap] = useState<string>('web');
  const [langNoteText, setLangNoteText] = useState('');

  const query = search.trim().toLowerCase();
  const filteredLanguages = PROGRAMMING_LANGUAGES.filter((lang) => {
    if (category !== 'all' && lang.category !== category) return false;
    if (query) {
      const hay = `${lang.name} ${lang.level} ${lang.tools} ${lang.projects.join(' ')}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const roadmapSteps = ROADMAPS[activeRoadmap] || [];

  return (
    <div className="space-y-6 pb-10">
      {/* Hero */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-200 dark:border-indigo-500/25 bg-gradient-to-l from-indigo-50 via-white to-white dark:from-indigo-500/10 dark:via-[#1c2030] dark:to-[#1c2030] p-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            مكتبة المطور
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            مكتبة لغات البرمجة والمشاريع والأدوات
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            مرجع عملي لكل لغة: أين تتعلمها، الإطارات الموصى بها، أفكار مشاريع جاهزة، وبرامج مساعدة للتطوير.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onCreateProjectFromLanguage(PROGRAMMING_LANGUAGES[0])}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3.5 py-2 text-xs font-bold text-[#111322] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>مشروع برمجي جديد</span>
        </button>
      </section>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: 'الكل' },
            { id: 'web' as const, label: 'تطوير الويب' },
            { id: 'data' as const, label: 'البيانات والذكاء' },
            { id: 'systems' as const, label: 'الأنظمة والأجهزة' },
            { id: 'mobile' as const, label: 'تطبيقات الهاتف' },
            { id: 'games' as const, label: 'الألعاب والمجسمات' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                category === tab.id
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1c2030] px-3 h-9 w-full sm:w-64 focus-within:border-indigo-500">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن لغة أو أداة..."
            className="w-full bg-transparent text-xs text-slate-900 dark:text-white outline-none"
          />
        </label>
      </div>

      {/* Languages Grid */}
      {filteredLanguages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1c2030] p-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            لا توجد لغة مطابقة للبحث الحالي.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filteredLanguages.map((lang) => {
            const bookmarked = bookmarkedIds.includes(lang.id);
            return (
              <article
                key={lang.id}
                data-wave-container="true"
                className="relative flex flex-col rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#1c2030] p-4 hover:border-indigo-400/60 transition-all"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#151928] text-slate-900 dark:text-white"
                    style={{ borderColor: `${lang.color}55` }}
                  >
                    {lang.symbol}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {lang.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {lang.level}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerWaveFromEvent(e, {
                        inkColor: !bookmarked ? '#fbbf24' : '#8c94ff',
                      });
                      onToggleBookmark(lang.id);
                    }}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      bookmarked ? 'text-amber-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                    title={bookmarked ? 'إزالة من المفضلة' : 'حفظ اللغة'}
                  >
                    <Star className={`w-4 h-4 ${bookmarked ? 'fill-amber-400' : ''}`} />
                  </button>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">
                  <strong className="text-slate-800 dark:text-slate-200">الأدوات:</strong> {lang.tools}
                </p>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4 flex-1">
                  {lang.projects.join(' · ')}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedLang(lang)}
                  className="inline-flex items-center justify-center gap-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors cursor-pointer"
                >
                  <span>استكشف اللغة والمشاريع</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Resources, Ideas, Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#1c2030] p-4 max-h-[440px] overflow-y-auto">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            مواقع ومراجع موثوقة
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            وثائق رسمية ومنصات تعلم عملية
          </p>
          <div className="space-y-2">
            {LANGUAGE_RESOURCES.map((res) => (
              <div
                key={res.name}
                className="flex items-start gap-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-indigo-50 dark:bg-indigo-500/15 font-mono text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                  {res.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{res.name}</h4>
                  <p className="text-[11px] text-indigo-600 dark:text-indigo-400">{res.for}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {res.description}
                  </p>
                </div>
                <a
                  href={`https://${res.link}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-md text-slate-400 hover:text-indigo-500"
                  title={`فتح ${res.link}`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#1c2030] p-4 max-h-[440px] overflow-y-auto">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            أفكار مشاريع لتقوية المحفظة
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            تطبيقات عملية بمستويات متدرجة
          </p>
          <div className="space-y-2">
            {LANGUAGE_IDEAS.map((idea) => (
              <div
                key={idea.title}
                className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{idea.title}</h4>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{idea.level}</span>
                </div>
                <p className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {idea.language}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{idea.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#1c2030] p-4 max-h-[440px] overflow-y-auto">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            برامج وأدوات المطورين
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            محررات، قواعد بيانات، وذكاء محلي
          </p>
          <div className="space-y-2">
            {DEVELOPER_TOOLS.map((tool) => (
              <div
                key={tool.name}
                className="flex items-start gap-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-cyan-50 dark:bg-cyan-500/15 font-mono text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                  {tool.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{tool.name}</h4>
                  <p className="text-[11px] text-cyan-600 dark:text-cyan-400">{tool.category}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {tool.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Learning Roadmap */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#1c2030] p-5">
        <div className="flex items-center gap-2 mb-1">
          <Compass className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            مسار التعلم المقترح حسب هدفك
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          اختر مجالاً لعرض الخطوات المتسلسلة والمشروع الختامي التطبيقي.
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { id: 'web', label: 'مطور ويب متكامل' },
            { id: 'ai', label: 'ذكاء اصطناعي ونماذج' },
            { id: 'games', label: 'مطور ألعاب' },
            { id: 'mobile', label: 'تطبيقات هاتف' },
            { id: 'systems', label: 'برمجة أنظمة وأمن' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setActiveRoadmap(opt.id)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                activeRoadmap === opt.id
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {roadmapSteps.map((step, index) => (
            <li
              key={step}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3 text-xs text-slate-700 dark:text-slate-200"
            >
              <span className="block font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mb-1 tabular-nums">
                0{index + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Language Detail Modal */}
      {selectedLang && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
          onClick={() => setSelectedLang(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-500/15 font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  {selectedLang.symbol}
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedLang.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selectedLang.level}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLang(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3">
                <p className="text-slate-500 dark:text-slate-400 mb-1">الأدوات والإطارات</p>
                <p className="font-semibold text-slate-900 dark:text-white">{selectedLang.tools}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  مشاريع مقترحة بهذه اللغة:
                </p>
                <ul className="space-y-1.5">
                  {selectedLang.projects.map((p) => (
                    <li
                      key={p}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-700 dark:text-slate-200"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              {onAddNote && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] p-3 space-y-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                    <NotebookPen className="w-3.5 h-3.5 text-[#8c94ff]" />
                    <span>ملاحظة تعلم لـ {selectedLang.name} (+15 XP)</span>
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={langNoteText}
                      onChange={(e) => setLangNoteText(e.target.value)}
                      placeholder="دوّن مفهوماً أو مكتبة أعجبتك..."
                      className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1c2030] px-2.5 py-1.5 text-slate-900 dark:text-white outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!langNoteText.trim()) return;
                        onAddNote({
                          title: `لغة: ${selectedLang.name}`,
                          body: langNoteText.trim(),
                          targetType: 'language',
                          targetId: selectedLang.id,
                          targetName: selectedLang.name,
                        });
                        setLangNoteText('');
                      }}
                      className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3 py-1.5 font-bold text-[#111322] cursor-pointer whitespace-nowrap"
                    >
                      حفظ
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setSelectedLang(null)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedLang;
                  setSelectedLang(null);
                  onCreateProjectFromLanguage(target);
                }}
                className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
              >
                إنشاء مشروع بهذه اللغة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
