export type ForumThemeId =
  | 'obsidian-solid'
  | 'sandstone-solid'
  | 'aurora-gradient'
  | 'sunset-gradient'
  | 'ocean-gradient';

export interface ForumThemeConfig {
  id: ForumThemeId;
  name: string;
  subtitle: string;
  kind: 'solid' | 'gradient';
  kindLabel: string;
  swatchClass: string;
  shellClass: string;
  heroClass: string;
  surfaceClass: string;
  unreadSurfaceClass: string;
  subSurfaceClass: string;
  modalClass: string;
  dividerClass: string;
  titleClass: string;
  textClass: string;
  mutedClass: string;
  accentLabelClass: string;
  primaryBtnClass: string;
  activeTabClass: string;
  inactiveTabClass: string;
  tagChipClass: string;
  activeTagChipClass: string;
  badgeClass: string;
}

export const DEFAULT_FORUM_THEME: ForumThemeId = 'aurora-gradient';

export const FORUM_THEMES: ForumThemeConfig[] = [
  // 2 Solid Color Themes
  {
    id: 'obsidian-solid',
    name: 'كحلي ليلي',
    subtitle: 'لون ثابت داكن مريح للعين',
    kind: 'solid',
    kindLabel: 'لون عادي',
    swatchClass: 'bg-[#151c2c] border-sky-400/60',
    shellClass:
      'rounded-3xl border border-slate-800 bg-[#0f1422] p-4 sm:p-6 shadow-2xl transition-colors duration-300',
    heroClass:
      'rounded-2xl border border-slate-700/70 bg-[#171f33] p-5',
    surfaceClass:
      'rounded-2xl border border-slate-700/60 bg-[#171f33]',
    unreadSurfaceClass:
      'rounded-2xl border border-sky-400/60 bg-[#1a243b]',
    subSurfaceClass:
      'border-slate-700/70 bg-[#101626] text-slate-100',
    modalClass:
      'border border-slate-700 bg-[#151c2e] text-slate-100',
    dividerClass: 'border-slate-700/60',
    titleClass: 'text-white',
    textClass: 'text-slate-200',
    mutedClass: 'text-slate-400',
    accentLabelClass: 'text-sky-400',
    primaryBtnClass:
      'bg-sky-400 hover:bg-sky-300 text-slate-950 shadow-md shadow-sky-500/20',
    activeTabClass: 'bg-sky-500/20 text-sky-300 border border-sky-400/30',
    inactiveTabClass: 'text-slate-300 hover:bg-slate-800/80',
    tagChipClass:
      'border-slate-700 bg-[#101626] text-slate-300 hover:border-sky-400',
    activeTagChipClass:
      'border-sky-400 bg-sky-500/20 text-sky-300',
    badgeClass: 'bg-sky-500/15 text-sky-300',
  },
  {
    id: 'sandstone-solid',
    name: 'رملي دافئ',
    subtitle: 'لون ثابت فاتح للقراءة الهادئة',
    kind: 'solid',
    kindLabel: 'لون عادي',
    swatchClass: 'bg-[#f4efe4] border-amber-700/50',
    shellClass:
      'rounded-3xl border border-[#dfd5c3] bg-[#f4efe4] p-4 sm:p-6 shadow-xl transition-colors duration-300',
    heroClass:
      'rounded-2xl border border-[#e3d9c7] bg-[#fffdf8] p-5',
    surfaceClass:
      'rounded-2xl border border-[#e3d9c7] bg-[#fffdf8]',
    unreadSurfaceClass:
      'rounded-2xl border border-amber-600/55 bg-[#fff9ec]',
    subSurfaceClass:
      'border-[#dfd5c3] bg-[#f7f2e8] text-stone-900',
    modalClass:
      'border border-[#dfd5c3] bg-[#fffdf8] text-stone-900',
    dividerClass: 'border-[#e7decd]',
    titleClass: 'text-stone-900',
    textClass: 'text-stone-700',
    mutedClass: 'text-stone-500',
    accentLabelClass: 'text-amber-800',
    primaryBtnClass:
      'bg-amber-700 hover:bg-amber-800 text-white shadow-md shadow-amber-900/15',
    activeTabClass: 'bg-amber-700/12 text-amber-900 border border-amber-700/25',
    inactiveTabClass: 'text-stone-600 hover:bg-[#efe8da]',
    tagChipClass:
      'border-[#dfd5c3] bg-[#f7f2e8] text-stone-700 hover:border-amber-600',
    activeTagChipClass:
      'border-amber-700 bg-amber-700/15 text-amber-900',
    badgeClass: 'bg-amber-700/12 text-amber-800',
  },

  // 3 Gradient Color Themes
  {
    id: 'aurora-gradient',
    name: 'شفق بنفسجي',
    subtitle: 'تدرج لوني نيلي سماوي زجاجي',
    kind: 'gradient',
    kindLabel: 'Gradient',
    swatchClass: 'bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 border-white/40',
    shellClass:
      'rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-[#19153b] via-[#131d3b] to-[#0f2938] p-4 sm:p-6 shadow-2xl transition-all duration-300',
    heroClass:
      'rounded-2xl border border-white/15 bg-gradient-to-l from-indigo-500/20 via-white/[0.06] to-cyan-500/15 backdrop-blur-xl p-5',
    surfaceClass:
      'rounded-2xl border border-white/12 bg-white/[0.06] backdrop-blur-xl',
    unreadSurfaceClass:
      'rounded-2xl border border-cyan-300/45 bg-indigo-500/15 backdrop-blur-xl',
    subSurfaceClass:
      'border-white/15 bg-slate-950/35 text-white',
    modalClass:
      'border border-indigo-300/25 bg-gradient-to-b from-[#1a183f] to-[#111932] text-white',
    dividerClass: 'border-white/12',
    titleClass: 'text-white',
    textClass: 'text-slate-200',
    mutedClass: 'text-indigo-200/75',
    accentLabelClass: 'text-cyan-300',
    primaryBtnClass:
      'bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 hover:opacity-95 text-slate-950 shadow-lg shadow-indigo-500/30',
    activeTabClass:
      'bg-gradient-to-r from-indigo-500/30 to-cyan-500/25 text-white border border-cyan-300/30',
    inactiveTabClass: 'text-indigo-100/75 hover:bg-white/10',
    tagChipClass:
      'border-white/15 bg-white/[0.05] text-indigo-100 hover:border-cyan-300/60',
    activeTagChipClass:
      'border-cyan-300 bg-cyan-400/20 text-white',
    badgeClass: 'bg-indigo-400/20 text-cyan-200',
  },
  {
    id: 'sunset-gradient',
    name: 'غروب ذهبي',
    subtitle: 'تدرج لوني دافئ من الذهبي للمرجاني',
    kind: 'gradient',
    kindLabel: 'Gradient',
    swatchClass: 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 border-white/40',
    shellClass:
      'rounded-3xl border border-amber-400/25 bg-gradient-to-br from-[#2b1424] via-[#3a1a22] to-[#2d1e12] p-4 sm:p-6 shadow-2xl transition-all duration-300',
    heroClass:
      'rounded-2xl border border-amber-300/20 bg-gradient-to-l from-amber-500/20 via-white/[0.06] to-rose-500/15 backdrop-blur-xl p-5',
    surfaceClass:
      'rounded-2xl border border-white/12 bg-white/[0.06] backdrop-blur-xl',
    unreadSurfaceClass:
      'rounded-2xl border border-amber-300/50 bg-amber-500/14 backdrop-blur-xl',
    subSurfaceClass:
      'border-amber-200/15 bg-black/30 text-amber-50',
    modalClass:
      'border border-amber-300/25 bg-gradient-to-b from-[#341825] to-[#221619] text-amber-50',
    dividerClass: 'border-white/12',
    titleClass: 'text-white',
    textClass: 'text-amber-50/90',
    mutedClass: 'text-amber-200/75',
    accentLabelClass: 'text-amber-300',
    primaryBtnClass:
      'bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 hover:opacity-95 text-slate-950 shadow-lg shadow-amber-500/30',
    activeTabClass:
      'bg-gradient-to-r from-amber-500/30 to-rose-500/25 text-white border border-amber-300/35',
    inactiveTabClass: 'text-amber-100/75 hover:bg-white/10',
    tagChipClass:
      'border-white/15 bg-white/[0.05] text-amber-100 hover:border-amber-300/60',
    activeTagChipClass:
      'border-amber-300 bg-amber-400/20 text-white',
    badgeClass: 'bg-amber-400/20 text-amber-200',
  },
  {
    id: 'ocean-gradient',
    name: 'محيط زمردي',
    subtitle: 'تدرج لوني زمردي فيروزي عميق',
    kind: 'gradient',
    kindLabel: 'Gradient',
    swatchClass: 'bg-gradient-to-br from-emerald-400 via-teal-500 to-blue-600 border-white/40',
    shellClass:
      'rounded-3xl border border-emerald-400/25 bg-gradient-to-br from-[#072622] via-[#0b2e38] to-[#0d1f36] p-4 sm:p-6 shadow-2xl transition-all duration-300',
    heroClass:
      'rounded-2xl border border-emerald-300/20 bg-gradient-to-l from-emerald-500/20 via-white/[0.06] to-sky-500/15 backdrop-blur-xl p-5',
    surfaceClass:
      'rounded-2xl border border-white/12 bg-white/[0.06] backdrop-blur-xl',
    unreadSurfaceClass:
      'rounded-2xl border border-emerald-300/50 bg-emerald-500/15 backdrop-blur-xl',
    subSurfaceClass:
      'border-emerald-200/15 bg-slate-950/35 text-emerald-50',
    modalClass:
      'border border-emerald-300/25 bg-gradient-to-b from-[#0b2a2d] to-[#0b1c2d] text-emerald-50',
    dividerClass: 'border-white/12',
    titleClass: 'text-white',
    textClass: 'text-emerald-50/90',
    mutedClass: 'text-teal-200/75',
    accentLabelClass: 'text-emerald-300',
    primaryBtnClass:
      'bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-400 hover:opacity-95 text-slate-950 shadow-lg shadow-emerald-500/25',
    activeTabClass:
      'bg-gradient-to-r from-emerald-500/30 to-cyan-500/25 text-white border border-emerald-300/35',
    inactiveTabClass: 'text-teal-100/75 hover:bg-white/10',
    tagChipClass:
      'border-white/15 bg-white/[0.05] text-teal-100 hover:border-emerald-300/60',
    activeTagChipClass:
      'border-emerald-300 bg-emerald-400/20 text-white',
    badgeClass: 'bg-emerald-400/20 text-emerald-200',
  },
];

export function isValidForumTheme(value: unknown): value is ForumThemeId {
  return (
    typeof value === 'string' && FORUM_THEMES.some((theme) => theme.id === value)
  );
}

export function getForumTheme(id?: ForumThemeId | null): ForumThemeConfig {
  return FORUM_THEMES.find((t) => t.id === id) || FORUM_THEMES[2]; // default aurora-gradient
}
