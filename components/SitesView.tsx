'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { triggerWaveFromEvent } from '@/components/WaveRipple';
import {
  Globe,
  Plus,
  Search,
  Star,
  ExternalLink,
  BookOpen,
  GraduationCap,
  Palette,
  Wrench,
  Trophy,
  Sparkles,
  MessagesSquare,
  ShieldCheck,
  LayoutGrid,
  X,
  NotebookPen,
} from 'lucide-react';
import type {
  HelpfulSite,
  SiteAudience,
  SiteCategory,
  UserPublic,
} from '@/lib/types';

interface SitesViewProps {
  sites: HelpfulSite[];
  currentUser: UserPublic | null;
  bookmarkedIds: string[];
  onToggleBookmark: (siteId: string) => void;
  onRequireOwnerAuth?: () => void;
  onAddSite: (payload: {
    name: string;
    url: string;
    category: SiteCategory;
    audience: SiteAudience;
    pricing: HelpfulSite['pricing'];
    summary: string;
  }) => Promise<boolean>;
  onAddNote?: (payload: {
    title: string;
    body: string;
    targetType: 'site';
    targetId: string;
    targetName: string;
  }) => void;
}

const CATEGORY_LABELS: Record<SiteCategory, string> = {
  learning: 'التعلم والمسارات',
  docs: 'المراجع والتوثيق',
  'ui-design': 'القوالب و3D والواجهات',
  tools: 'الأدوات والمستودعات',
  practice: 'تدريب وتحديات',
  'ai-dev': 'مواقع AI نادرة',
  forums: 'المنتديات المساعدة',
  'security-alt': 'البدائل الآمنة وفحص المعدّل',
};

const AUDIENCE_LABELS: Record<SiteAudience, string> = {
  all: 'للجميع (مبتدئين ومطورين)',
  beginner: 'مناسب للمبتدئين',
  developer: 'للمطورين',
};

function getCategoryTones(category: SiteCategory): [string, string] {
  switch (category) {
    case 'ai-dev':
      return ['#4f46e5', '#06b6d4'];
    case 'ui-design':
      return ['#2563eb', '#38bdf8'];
    case 'tools':
      return ['#0284c7', '#6366f1'];
    case 'forums':
      return ['#1d4ed8', '#818cf8'];
    case 'security-alt':
      return ['#059669', '#0ea5e9'];
    case 'learning':
      return ['#2563eb', '#14b8a6'];
    case 'practice':
      return ['#4f46e5', '#22d3ee'];
    case 'docs':
    default:
      return ['#1e40af', '#38bdf8'];
  }
}

function safeExternalUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Fallback below
  }
  return '#';
}

function getCategoryIcon(category: SiteCategory) {
  switch (category) {
    case 'learning':
      return GraduationCap;
    case 'docs':
      return BookOpen;
    case 'ui-design':
      return Palette;
    case 'practice':
      return Trophy;
    case 'ai-dev':
      return Sparkles;
    case 'forums':
      return MessagesSquare;
    case 'security-alt':
      return ShieldCheck;
    case 'tools':
    default:
      return Wrench;
  }
}

export default function SitesView({
  sites,
  currentUser,
  bookmarkedIds,
  onToggleBookmark,
  onRequireOwnerAuth,
  onAddSite,
  onAddNote,
}: SitesViewProps) {
  const [category, setCategory] = useState<'all' | SiteCategory>('all');
  const [audience, setAudience] = useState<'all' | SiteAudience>('all');
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [gridDensity, setGridDensity] = useState<'dynamic' | 'four'>('dynamic');
  const [visibleLimit, setVisibleLimit] = useState(48);
  const [modalOpen, setModalOpen] = useState(false);
  const [previewSite, setPreviewSite] = useState<HelpfulSite | null>(null);
  const [siteNoteText, setSiteNoteText] = useState('');

  // One-shot glass shimmer state (plays ONLY at click moment)
  const [cardShimmer, setCardShimmer] = useState<{ id: string; nonce: number } | null>(null);
  const [previewShimmerNonce, setPreviewShimmerNonce] = useState(0);
  const [previewShimmerActive, setPreviewShimmerActive] = useState(false);
  const cardTimerRef = useRef<number | null>(null);
  const previewTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (cardTimerRef.current) window.clearTimeout(cardTimerRef.current);
      if (previewTimerRef.current) window.clearTimeout(previewTimerRef.current);
    };
  }, []);

  const triggerCardShimmer = (id: string) => {
    if (cardTimerRef.current) window.clearTimeout(cardTimerRef.current);
    setCardShimmer((prev) => ({ id, nonce: (prev?.nonce || 0) + 1 }));
    cardTimerRef.current = window.setTimeout(() => {
      setCardShimmer(null);
    }, 780);
  };

  const triggerPreviewShimmer = () => {
    if (previewTimerRef.current) window.clearTimeout(previewTimerRef.current);
    setPreviewShimmerNonce((n) => n + 1);
    setPreviewShimmerActive(true);
    previewTimerRef.current = window.setTimeout(() => {
      setPreviewShimmerActive(false);
    }, 780);
  };

  // Add site form state (owner only)
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [formCategory, setFormCategory] = useState<SiteCategory>('ai-dev');
  const [formAudience, setFormAudience] = useState<SiteAudience>('all');
  const [pricing, setPricing] = useState<HelpfulSite['pricing']>('مجاني');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOwner = Boolean(
    currentUser &&
      (currentUser.isOwner ||
        currentUser.email.trim().toLowerCase() === 'thabtbdallhalshybs@gmail.com')
  );
  const q = search.trim().toLowerCase();

  const filtered = sites.filter((site) => {
    if (category !== 'all' && site.category !== category) return false;
    if (audience === 'beginner' && site.audience !== 'beginner' && site.audience !== 'all') {
      return false;
    }
    if (audience === 'developer' && site.audience !== 'developer' && site.audience !== 'all') {
      return false;
    }
    if (favoriteOnly && !bookmarkedIds.includes(site.id)) return false;
    if (q) {
      const hay = `${site.name} ${site.domain} ${site.summary} ${site.addedByName} ${CATEGORY_LABELS[site.category]}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const displayedSites = filtered.slice(0, visibleLimit);
  const hasMoreSites = filtered.length > displayedSites.length;

  const showSecurityGuidance =
    category === 'security-alt' ||
    /كراك|crack|معدل|معدّل|mod|مهكر|باتش|patch/i.test(search);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner || !name.trim() || !url.trim() || !summary.trim()) return;
    setSubmitting(true);
    try {
      const ok = await onAddSite({
        name: name.trim(),
        url: url.trim(),
        category: formCategory,
        audience: formAudience,
        pricing,
        summary: summary.trim(),
      });
      if (ok) {
        setName('');
        setUrl('');
        setSummary('');
        setModalOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const previewTones = previewSite ? getCategoryTones(previewSite.category) : ['#2563eb', '#06b6d4'];
  const previewToneVars = {
    '--tone-a': previewTones[0],
    '--tone-b': previewTones[1],
  } as CSSProperties;

  return (
    <div className="space-y-4 sm:space-y-5 pb-12">
      {/* Platform Directory Hero */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-sky-300/40 dark:border-sky-500/25 bg-gradient-to-l from-sky-50 via-white to-white dark:from-sky-500/10 dark:via-[#1c2030] dark:to-[#1c2030] p-4 sm:p-5">
        <div>
          <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
            دليل منصة أطلس التقنية · {sites.length} موقعاً منتقاً ومفحوصاً للجميع
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            معرض المواقع المساعدة للمبتدئين والمطورين
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            مكتبة متكاملة تضم مواقع ذكاء اصطناعي نادرة، قوالب ومجسمات 3D، مستودعات وأدوات برمجة، منتديات المطورين، وأدوات فحص التطبيقات والبدائل المجانية الآمنة.
          </p>
        </div>

        {isOwner ? (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#f97316] hover:bg-[#ea580c] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة موقع للمعرض</span>
          </button>
        ) : !currentUser && onRequireOwnerAuth ? (
          <button
            type="button"
            onClick={onRequireOwnerAuth}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/60 dark:border-sky-500/30 bg-white/90 dark:bg-[#151928] hover:border-sky-500 px-4 py-2 text-[11px] font-semibold text-sky-700 dark:text-sky-300 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span>دخول مدير المنتج لإضافة موقع</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-[#151928] px-3.5 py-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span>الإضافة محصورة بمدير المنتج الرسمي</span>
          </div>
        )}
      </section>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: 'الكل' },
            { id: 'ai-dev' as const, label: 'مواقع AI نادرة' },
            { id: 'ui-design' as const, label: 'القوالب و3D والواجهات' },
            { id: 'tools' as const, label: 'الأدوات والمستودعات' },
            { id: 'learning' as const, label: 'التعلم والمسارات' },
            { id: 'docs' as const, label: 'المراجع' },
            { id: 'practice' as const, label: 'تحديات وتدريب' },
            { id: 'forums' as const, label: 'المنتديات المساعدة' },
            { id: 'security-alt' as const, label: 'البدائل الآمنة وفحص المعدّل' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setCategory(tab.id);
                setVisibleLimit(48);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                category === tab.id
                  ? 'bg-sky-50 text-sky-700 dark:bg-[#25293e] dark:text-[#969eff]'
                  : 'text-slate-600 dark:text-[#8b92ad] hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value as 'all' | SiteAudience)}
            aria-label="المستوى المستهدف"
            className="h-9 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-3 text-xs text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="all">للجميع (كل المستويات)</option>
            <option value="beginner">مناسب للمبتدئين</option>
            <option value="developer">مناسب للمطورين</option>
          </select>

          <button
            type="button"
            onClick={() => setGridDensity((d) => (d === 'dynamic' ? 'four' : 'dynamic'))}
            className="inline-flex items-center gap-1 h-9 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-3 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer transition-colors hover:border-sky-400/50"
            title="تبديل نمط الأعمدة"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-sky-500" />
            <span>{gridDensity === 'dynamic' ? '4+ ديناميكي' : '4 أعمدة ثابتة'}</span>
          </button>

          <button
            type="button"
            onClick={() => setFavoriteOnly((v) => !v)}
            className={`inline-flex items-center gap-1 h-9 rounded-full border px-3 text-xs font-medium cursor-pointer transition-colors ${
              favoriteOnly
                ? 'border-amber-400/60 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoriteOnly ? 'fill-amber-400' : ''}`} />
            <span>المحفوظة</span>
          </button>

          <label className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-3 h-9 flex-1 sm:w-52 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleLimit(48);
              }}
              placeholder="ابحث عن موقع أو أداة..."
              className="w-full bg-transparent text-xs text-slate-900 dark:text-white outline-none"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#8b92ad] tabular-nums px-1">
        <span>
          عرض <strong className="text-slate-900 dark:text-white">{displayedSites.length}</strong> من أصل{' '}
          <strong className="text-slate-900 dark:text-white">{filtered.length}</strong> موقع
        </span>
        {hasMoreSites && (
          <button
            type="button"
            onClick={() => setVisibleLimit(filtered.length)}
            className="text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
          >
            عرض كل النتائج ({filtered.length})
          </button>
        )}
      </div>

      {/* Security & Legal Alternatives Banner */}
      {showSecurityGuidance && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-50/70 dark:bg-emerald-500/10 p-3.5 text-xs text-slate-700 dark:text-slate-200">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-emerald-800 dark:text-emerald-300">
              بدائل آمنة وأدوات مواجهة البرامج والتطبيقات المعدّلة
            </p>
            <p className="leading-relaxed text-slate-600 dark:text-slate-300">
              حرصاً على أمان أجهزتكم، لا تنشر المنصة روابط كراكات أو برامج مقرصنة؛ وبدلاً من ذلك توفر هذا القسم لفحص أي ملف أو APK مشبوه عبر <span className="font-semibold">VirusTotal</span> و<span className="font-semibold">ANY.RUN</span>، وللوصول إلى بدائل مجانية ومفتوحة المصدر وموثوقة مثل <span className="font-semibold">F-Droid</span> و<span className="font-semibold">AlternativeTo</span>.
            </p>
          </div>
        </div>
      )}

      {/* Concentric Rounded Showcase Cards — 4 per row base on BOTH mobile & desktop, dynamic on wider screens */}
      {filtered.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-slate-300 dark:border-white/[0.1] bg-white dark:bg-[#1c2030] p-12 text-center">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            لا توجد مواقع مطابقة للبحث الحالي.
          </p>
        </div>
      ) : (
        <div
          className={
            gridDensity === 'dynamic'
              ? 'grid grid-cols-4 gap-1.5 sm:gap-3.5 lg:gap-4 2xl:grid-cols-5'
              : 'grid grid-cols-4 gap-1.5 sm:gap-3.5 lg:gap-4'
          }
        >
          {displayedSites.map((site) => {
            const Icon = getCategoryIcon(site.category);
            const isBookmarked = bookmarkedIds.includes(site.id);
            const href = safeExternalUrl(site.url);
            const isCardShimmering = cardShimmer?.id === site.id;

            return (
              <motion.article
                key={site.id}
                data-wave-container="true"
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="relative overflow-hidden min-w-0 flex flex-col rounded-[14px] sm:rounded-[28px] border border-slate-200/90 dark:border-white/[0.07] bg-white dark:bg-[#1c2030] p-1.5 sm:p-4 shadow-sm hover:shadow-xl hover:border-sky-400/50 dark:hover:border-[#8c94ff]/40 transition-shadow"
              >
                {isCardShimmering && (
                  <span
                    key={cardShimmer.nonce}
                    className="glass-shimmer-overlay"
                    aria-hidden="true"
                  />
                )}

                {/* Top Inner Visual Box — tap to open full-content view with two-tone animated gradient */}
                <div
                  onClick={() => setPreviewSite(site)}
                  className={`group/box relative h-14 sm:h-36 md:h-40 w-full rounded-[10px] sm:rounded-[20px] bg-gradient-to-br ${site.gradient} p-1.5 sm:p-4 flex flex-col justify-between overflow-hidden text-white shadow-inner cursor-pointer`}
                  title="اضغط لعرض البطاقة والمحتوى كاملاً"
                >
                  <div
                    className="pointer-events-none absolute -left-10 -bottom-10 h-24 w-24 sm:h-36 sm:w-36 rounded-full bg-white/15 blur-2xl transition-transform duration-300 group-hover/box:scale-125"
                    aria-hidden="true"
                  />

                  <div className="relative flex items-center justify-between gap-1">
                    <span className="hidden sm:inline text-[11px] font-semibold text-white/90 truncate">
                      {CATEGORY_LABELS[site.category]}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerWaveFromEvent(e, {
                          inkColor: !isBookmarked ? '#fbbf24' : '#8c94ff',
                        });
                        onToggleBookmark(site.id);
                      }}
                      className={`flex h-5 w-5 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full backdrop-blur-xs transition-transform active:scale-90 cursor-pointer ${
                        isBookmarked
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-black/20 text-white hover:bg-black/35'
                      }`}
                      title={isBookmarked ? 'إزالة من المحفوظة' : 'حفظ الموقع'}
                    >
                      <Star
                        className={`w-2.5 h-2.5 sm:w-4 sm:h-4 ${isBookmarked ? 'fill-slate-950' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="relative flex items-end justify-end sm:justify-between gap-2">
                    <div className="hidden sm:block min-w-0">
                      <p className="font-mono text-[10px] md:text-[11px] text-white/80 truncate" dir="ltr">
                        {site.domain}
                      </p>
                      <p className="hidden lg:block text-[11px] font-bold text-white mt-0.5 truncate">
                        {AUDIENCE_LABELS[site.audience]}
                      </p>
                    </div>
                    <div className="flex h-6 w-6 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg sm:rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 transition-transform duration-200 group-hover/box:scale-105">
                      <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-white" />
                    </div>
                  </div>
                </div>

                {/* Content Block below Visual Box */}
                <div className="flex flex-1 flex-col justify-between pt-1.5 sm:pt-3.5 px-0.5 sm:px-1 min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5 sm:mb-1.5">
                      <h3
                        onClick={() => setPreviewSite(site)}
                        className="text-[10px] sm:text-sm md:text-base font-bold text-slate-900 dark:text-white truncate cursor-pointer hover:text-sky-600 dark:hover:text-sky-400"
                        title={site.name}
                      >
                        {site.name}
                      </h3>
                      <span className="hidden md:inline text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                        {site.pricing}
                      </span>
                    </div>

                    <p className="text-[9px] sm:text-xs text-slate-500 dark:text-[#8b92ad] leading-tight sm:leading-relaxed line-clamp-2 min-h-[1.4rem] sm:min-h-[2.4rem]">
                      {site.summary}
                    </p>
                  </div>

                  {/* Bottom Action Row — Orange Pill CTA matching wireframe */}
                  <div className="mt-2 sm:mt-4 flex items-center justify-between gap-1 sm:gap-2 pt-0.5">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-1 sm:gap-1.5 rounded-full bg-[#f97316] hover:bg-[#ea580c] active:scale-95 px-1.5 py-1 sm:px-4 sm:py-2 text-[9px] sm:text-xs font-bold text-white shadow-md shadow-orange-500/20 transition-all whitespace-nowrap"
                    >
                      <span className="truncate">زيارة</span>
                      <span className="hidden sm:inline">الموقع</span>
                      <ExternalLink className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 shrink-0" />
                    </a>

                    <span className="hidden xl:inline text-[10px] text-slate-400 dark:text-[#7c849f] truncate">
                      {site.addedByName}
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {hasMoreSites && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => setVisibleLimit((n) => n + 48)}
            className="rounded-full bg-[#8c94ff] hover:bg-[#7b84fb] active:scale-95 px-5 py-2.5 text-xs font-bold text-[#111322] shadow-md transition-all cursor-pointer"
          >
            عرض 48 موقعاً إضافياً (متبقي {filtered.length - displayedSites.length})
          </button>
          <button
            type="button"
            onClick={() => setVisibleLimit(filtered.length)}
            className="rounded-full border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#1c2030] hover:border-sky-400 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            عرض جميع المواقع ({filtered.length})
          </button>
        </div>
      )}

      {/* Animated Two-Tone Gradient Full-Card Preview Modal */}
      <AnimatePresence>
        {previewSite && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={previewToneVars}
            className="fixed inset-0 z-50 flex items-center justify-center dual-tone-animated-backdrop backdrop-blur-md p-4"
            onClick={() => setPreviewSite(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md overflow-hidden rounded-[30px] dual-tone-animated-bg p-[2px] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                data-wave-container="true"
                className="relative overflow-hidden rounded-[28px] bg-white/90 dark:bg-[#131726]/88 backdrop-blur-xl p-4"
              >
                {previewShimmerActive && (
                  <span
                    key={previewShimmerNonce}
                    className="glass-shimmer-overlay"
                    aria-hidden="true"
                  />
                )}

                <div
                  className="relative h-40 w-full rounded-[20px] dual-tone-animated-bg p-4 flex flex-col justify-between text-white shadow-inner overflow-hidden"
                >
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/20 blur-2xl"
                    aria-hidden="true"
                  />
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white/95">
                      {CATEGORY_LABELS[previewSite.category]}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          const isFav = bookmarkedIds.includes(previewSite.id);
                          triggerWaveFromEvent(e, {
                            inkColor: !isFav ? '#fbbf24' : '#8c94ff',
                          });
                          onToggleBookmark(previewSite.id);
                        }}
                        className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-xs transition-transform active:scale-90 cursor-pointer ${
                          bookmarkedIds.includes(previewSite.id)
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-black/25 text-white hover:bg-black/40'
                        }`}
                        title={bookmarkedIds.includes(previewSite.id) ? 'إزالة من المحفوظة' : 'حفظ الموقع'}
                      >
                        <Star
                          className={`w-4 h-4 ${bookmarkedIds.includes(previewSite.id) ? 'fill-slate-950' : ''}`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewSite(null)}
                        className="rounded-full bg-black/25 p-1.5 text-white hover:bg-black/40 cursor-pointer"
                        aria-label="إغلاق"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <p className="font-mono text-xs text-white/90" dir="ltr">
                      {previewSite.domain}
                    </p>
                    <p className="text-xs font-bold text-white mt-0.5">
                      {AUDIENCE_LABELS[previewSite.audience]}
                    </p>
                  </div>
                </div>

                <div className="pt-4 px-1 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {previewSite.name}
                    </h3>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {previewSite.pricing}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {previewSite.summary}
                  </p>
                  {onAddNote && (
                    <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#171c2d] p-2.5 space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        <NotebookPen className="w-3.5 h-3.5 text-[#8c94ff]" />
                        <span>ملاحظة سريعة حول هذا الموقع (+15 XP)</span>
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={siteNoteText}
                          onChange={(e) => setSiteNoteText(e.target.value)}
                          placeholder="كيف ستستفيد من هذا الموقع؟"
                          className="flex-1 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121624] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!siteNoteText.trim()) return;
                            onAddNote({
                              title: `موقع: ${previewSite.name}`,
                              body: siteNoteText.trim(),
                              targetType: 'site',
                              targetId: previewSite.id,
                              targetName: previewSite.name,
                            });
                            setSiteNoteText('');
                          }}
                          className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3 py-1.5 text-xs font-bold text-[#111322] cursor-pointer whitespace-nowrap"
                        >
                          حفظ
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2">
                    <a
                      href={safeExternalUrl(previewSite.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#f97316] hover:bg-[#ea580c] active:scale-95 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/20 transition-all"
                    >
                      <span>زيارة الموقع</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {previewSite.addedByName}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Owner-Only Add Site Modal */}
      {isOwner && modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-[24px] border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.06] pb-3.5 mb-4">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#f97316]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  إضافة موقع للمعرض (إدارة مدير المنتج)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  اسم الموقع *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: DevDocs أو Prompt-motion"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  رابط الموقع (URL) *
                </label>
                <input
                  type="url"
                  required
                  dir="ltr"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-2 text-left font-mono text-slate-900 dark:text-white outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    التصنيف
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as SiteCategory)}
                    className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-2 text-slate-900 dark:text-white outline-none"
                  >
                    <option value="ai-dev">مواقع AI نادرة</option>
                    <option value="ui-design">القوالب و3D والواجهات</option>
                    <option value="tools">الأدوات والمستودعات</option>
                    <option value="learning">التعلم والمسارات</option>
                    <option value="docs">المراجع والتوثيق</option>
                    <option value="practice">تدريب وتحديات</option>
                    <option value="forums">المنتديات المساعدة</option>
                    <option value="security-alt">البدائل الآمنة وفحص المعدّل</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    مناسب لـ
                  </label>
                  <select
                    value={formAudience}
                    onChange={(e) => setFormAudience(e.target.value as SiteAudience)}
                    className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-2 text-slate-900 dark:text-white outline-none"
                  >
                    <option value="all">الجميع</option>
                    <option value="beginner">المبتدئين</option>
                    <option value="developer">المطورين</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    التكلفة
                  </label>
                  <select
                    value={pricing}
                    onChange={(e) => setPricing(e.target.value as HelpfulSite['pricing'])}
                    className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-2 text-slate-900 dark:text-white outline-none"
                  >
                    <option value="مجاني">مجاني</option>
                    <option value="مفتوح المصدر">مفتوح المصدر</option>
                    <option value="مجاني مع خطط">مجاني مع خطط</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  وصف مختصر واضح للجميع *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="اشرح كيف يساعد هذا الموقع المبتدئين أو المطورين..."
                  className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-2 text-slate-900 dark:text-white outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-slate-200 dark:border-slate-700 px-4 py-2 font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-60 px-5 py-2 font-bold text-white cursor-pointer"
                >
                  {submitting ? 'جارٍ النشر...' : 'نشر في المعرض'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


