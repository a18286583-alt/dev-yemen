'use client';

import { useState } from 'react';
import {
  Plus,
  Search,
  Heart,
  MessageSquare,
  Eye,
  X,
  Send,
  Hash,
  Palette,
  Settings2,
} from 'lucide-react';
import UserAvatar from '@/components/UserAvatar';
import { FORUM_THEMES, getForumTheme } from '@/lib/forum-themes';
import type { ForumCategory, ForumThemeId, ForumThread, UserPublic } from '@/lib/types';

interface ForumViewProps {
  threads: ForumThread[];
  currentUser: UserPublic | null;
  forumTheme: ForumThemeId;
  userAvatars: Record<string, string>;
  onChangeForumTheme: (themeId: ForumThemeId) => void;
  onOpenUserSettings: (tab?: 'profile' | 'password' | 'forum-theme') => void;
  onLikeThread: (threadId: string) => void;
  onMarkThreadViewed: (threadId: string) => void;
  onAddReply: (threadId: string, body: string) => void;
  onCreateThread: (payload: {
    title: string;
    category: Exclude<ForumCategory, 'all'>;
    tag: string;
    body: string;
  }) => void;
  onRequireAuth: () => void;
}

const TRENDING_TAGS = ['Python', 'TypeScript', 'NextJS', 'Ollama', 'Offline', 'UI_Design'];

export default function ForumView({
  threads,
  currentUser,
  forumTheme,
  userAvatars,
  onChangeForumTheme,
  onOpenUserSettings,
  onLikeThread,
  onMarkThreadViewed,
  onAddReply,
  onCreateThread,
  onRequireAuth,
}: ForumViewProps) {
  const [category, setCategory] = useState<ForumCategory>('all');
  const [sortBy, setSortBy] = useState<'hot' | 'latest' | 'unanswered'>('hot');
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState<string>('');
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  // New Thread form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<ForumCategory, 'all'>>('general');
  const [newTag, setNewTag] = useState('Python');
  const [newBody, setNewBody] = useState('');

  const theme = getForumTheme(forumTheme);

  const resolveAvatar = (userId: string) => {
    if (currentUser && currentUser.id === userId && currentUser.avatarDataUrl) {
      return currentUser.avatarDataUrl;
    }
    return userAvatars[userId];
  };

  const q = search.trim().toLowerCase();
  const filtered = threads
    .filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (activeTag && t.tag.replace(/^#/, '').toLowerCase() !== activeTag.toLowerCase()) {
        return false;
      }
      if (sortBy === 'unanswered' && t.comments > 0) return false;
      if (q) {
        const hay = `${t.title} ${t.body} ${t.author} ${t.tag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'latest') return 0;
      if (sortBy === 'hot') return b.hot + b.likes - (a.hot + a.likes);
      return 0;
    });

  const activeThread = openThreadId
    ? threads.find((t) => t.id === openThreadId) || null
    : null;

  const openThread = (threadId: string) => {
    setOpenThreadId(threadId);
    onMarkThreadViewed(threadId);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    onAddReply(activeThread.id, replyText.trim());
    setReplyText('');
  };

  const handleNewThreadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    onCreateThread({
      title: newTitle.trim(),
      category: newCategory,
      tag: newTag.trim().replace(/^#/, '') || 'Discussion',
      body: newBody.trim(),
    });
    setNewTitle('');
    setNewBody('');
    setShowNewModal(false);
  };

  const categoryCounts = {
    all: threads.length,
    general: threads.filter((t) => t.category === 'general').length,
    projects: threads.filter((t) => t.category === 'projects').length,
    help: threads.filter((t) => t.category === 'help').length,
    showcase: threads.filter((t) => t.category === 'showcase').length,
  };

  const solidThemes = FORUM_THEMES.filter((t) => t.kind === 'solid');
  const gradientThemes = FORUM_THEMES.filter((t) => t.kind === 'gradient');

  return (
    <div className={`${theme.shellClass} space-y-5 mb-10`}>
      {/* Hero + Live 5-Theme Switcher */}
      <section className={`${theme.heroClass} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className={`text-xs font-semibold ${theme.accentLabelClass}`}>
              منتدى أطلس التقنية · المجتمع العام
            </p>
            <h2 className={`text-xl font-bold mt-0.5 ${theme.titleClass}`}>
              مكان يتطور فيه المطورون معاً
            </h2>
            <p className={`text-xs sm:text-sm mt-1 max-w-2xl ${theme.mutedClass}`}>
              افتح أي موضوع لقراءة التفاصيل وإضافة ردودك، وخصّص ثيم المنتدى بالكامل باللون الذي يعجبك.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!currentUser) {
                onRequireAuth();
                return;
              }
              setShowNewModal(true);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${theme.primaryBtnClass}`}
          >
            <Plus className="w-4 h-4" />
            <span>موضوع جديد</span>
          </button>
        </div>

        {/* 5-Theme Selector Bar (2 Solid + 3 Gradient) */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-t pt-3.5 ${theme.dividerClass}`}
        >
          <div className="flex items-center gap-2 text-xs">
            <Palette className={`w-4 h-4 ${theme.accentLabelClass}`} />
            <span className={`font-bold ${theme.titleClass}`}>ثيم المنتدى (٥):</span>
            <span className={`text-[11px] ${theme.mutedClass}`}>{theme.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 2 Solid Themes */}
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] font-semibold ${theme.mutedClass}`}>عادي:</span>
              {solidThemes.map((t) => {
                const selected = forumTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeForumTheme(t.id)}
                    title={`${t.name} — ${t.subtitle}`}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                      selected
                        ? `${theme.activeTabClass} ring-2 ring-current/25`
                        : `${theme.tagChipClass}`
                    }`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full border ${t.swatchClass}`} />
                    <span>{t.name}</span>
                  </button>
                );
              })}
            </div>

            <span className={`hidden sm:inline opacity-30 ${theme.textClass}`}>|</span>

            {/* 3 Gradient Themes */}
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] font-semibold ${theme.mutedClass}`}>Gradient:</span>
              {gradientThemes.map((t) => {
                const selected = forumTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeForumTheme(t.id)}
                    title={`${t.name} — ${t.subtitle}`}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                      selected
                        ? `${theme.activeTabClass} ring-2 ring-current/25`
                        : `${theme.tagChipClass}`
                    }`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full border ${t.swatchClass}`} />
                    <span>{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)_225px] gap-4 items-start">
        {/* Left Categories + User Profile Card */}
        <aside className={`${theme.surfaceClass} p-3.5 space-y-3`}>
          <div className={`flex items-center justify-between gap-2 border-b pb-3 ${theme.dividerClass}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <UserAvatar
                name={currentUser ? currentUser.name : 'زائر'}
                initials={currentUser ? currentUser.initials : 'أ'}
                avatarDataUrl={currentUser?.avatarDataUrl}
                size="md"
              />
              <div className="min-w-0">
                <p className={`text-xs font-bold truncate ${theme.titleClass}`}>
                  {currentUser ? currentUser.name : 'زائر أطلس التقنية'}
                </p>
                <p className={`text-[11px] truncate ${theme.mutedClass}`}>
                  {currentUser ? currentUser.roleTitle : 'سجّل الدخول للمشاركة'}
                </p>
              </div>
            </div>

            {currentUser && (
              <button
                type="button"
                onClick={() => onOpenUserSettings('profile')}
                className={`rounded-lg p-1.5 transition-colors cursor-pointer ${theme.inactiveTabClass}`}
                title="إعدادات الحساب والصورة"
                aria-label="إعدادات الحساب والصورة"
              >
                <Settings2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-1">
            {[
              { id: 'all' as const, label: 'كل الموضوعات', count: categoryCounts.all },
              { id: 'general' as const, label: 'النقاش العام', count: categoryCounts.general },
              { id: 'projects' as const, label: 'المشاريع والأفكار', count: categoryCounts.projects },
              { id: 'help' as const, label: 'طلب مساعدة', count: categoryCounts.help },
              { id: 'showcase' as const, label: 'عرض الإنجاز', count: categoryCounts.showcase },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  category === cat.id ? theme.activeTabClass : theme.inactiveTabClass
                }`}
              >
                <span>{cat.label}</span>
                <span className={`tabular-nums text-[11px] ${theme.mutedClass}`}>{cat.count}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Feed */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {[
                { id: 'hot' as const, label: 'الأكثر تفاعلاً' },
                { id: 'latest' as const, label: 'الأحدث' },
                { id: 'unanswered' as const, label: 'بدون إجابة' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSortBy(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    sortBy === tab.id ? theme.activeTabClass : theme.inactiveTabClass
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {activeTag && (
                <button
                  type="button"
                  onClick={() => setActiveTag('')}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium cursor-pointer ${theme.activeTabClass}`}
                >
                  <span>#{activeTag}</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              <label
                className={`flex flex-1 sm:w-52 items-center gap-2 rounded-xl border px-2.5 h-9 ${theme.subSurfaceClass}`}
              >
                <Search className={`w-3.5 h-3.5 shrink-0 ${theme.mutedClass}`} />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث في المنتدى..."
                  className="w-full bg-transparent text-xs outline-none placeholder:opacity-60"
                />
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className={`${theme.surfaceClass} p-10 text-center`}>
              <p className={`text-sm font-medium ${theme.textClass}`}>
                لا توجد موضوعات مطابقة.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((thread) => {
                const likedByMe = Boolean(
                  currentUser && thread.likedByUserIds?.includes(currentUser.id)
                );
                const threadAvatar = resolveAvatar(thread.authorId);

                return (
                  <article
                    key={thread.id}
                    onClick={() => openThread(thread.id)}
                    className={`${
                      thread.unread ? theme.unreadSurfaceClass : theme.surfaceClass
                    } p-4 transition-all cursor-pointer hover:translate-y-[-1px]`}
                  >
                    <div className="flex items-start gap-3">
                      <UserAvatar
                        name={thread.author}
                        initials={thread.initials}
                        avatarDataUrl={threadAvatar}
                        size="lg"
                      />

                      <div className="min-w-0 flex-1">
                        <div className={`flex flex-wrap items-center gap-1.5 text-[11px] ${theme.mutedClass}`}>
                          <strong className={theme.titleClass}>{thread.author}</strong>
                          <span>·</span>
                          <span>{thread.role}</span>
                          <span>·</span>
                          <span>{thread.time}</span>
                          {thread.unread && (
                            <>
                              <span>·</span>
                              <span className={`font-semibold ${theme.accentLabelClass}`}>
                                جديد
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className={`mt-1 text-sm font-bold ${theme.titleClass}`}>
                          {thread.title}
                        </h3>
                        <p className={`mt-1 text-xs line-clamp-2 ${theme.textClass}`}>
                          {thread.body}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveTag(thread.tag.replace(/^#/, ''));
                            }}
                            className={`inline-flex items-center gap-0.5 text-xs font-medium hover:underline cursor-pointer ${theme.accentLabelClass}`}
                          >
                            <Hash className="w-3 h-3" />
                            <span>{thread.tag.replace(/^#/, '')}</span>
                          </button>

                          <div className={`flex items-center gap-4 text-xs tabular-nums ${theme.mutedClass}`}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onLikeThread(thread.id);
                              }}
                              className={`inline-flex items-center gap-1 hover:text-rose-400 cursor-pointer ${
                                likedByMe ? 'text-rose-400 font-semibold' : ''
                              }`}
                            >
                              <Heart className={`w-3.5 h-3.5 ${likedByMe ? 'fill-rose-400' : ''}`} />
                              <span>{thread.likes}</span>
                            </button>

                            <span className="inline-flex items-center gap-1">
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>{thread.comments}</span>
                            </span>

                            <span className="inline-flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" />
                              <span>{thread.views}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Aside */}
        <aside className="space-y-3">
          <section className={`${theme.surfaceClass} p-3.5`}>
            <h3 className={`text-xs font-bold mb-2.5 ${theme.titleClass}`}>
              أعلى المساهمين
            </h3>
            <div className="space-y-2.5">
              {[
                { name: 'سارة العلي', role: 'مبرمجة ويب', pts: '1.8k', init: 'س' },
                { name: 'عمر خالد', role: 'Python وAI', pts: '1.3k', init: 'ع' },
                { name: 'نور سامر', role: 'أنظمة وأمن', pts: '980', init: 'ن' },
              ].map((leader) => (
                <div key={leader.name} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full font-bold ${theme.badgeClass}`}
                    >
                      {leader.init}
                    </span>
                    <div>
                      <p className={`font-semibold ${theme.titleClass}`}>{leader.name}</p>
                      <p className={`text-[11px] ${theme.mutedClass}`}>{leader.role}</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-amber-400 tabular-nums">
                    {leader.pts}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className={`${theme.surfaceClass} p-3.5`}>
            <h3 className={`text-xs font-bold mb-2.5 ${theme.titleClass}`}>
              تصفية حسب الوسم
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {TRENDING_TAGS.map((tag) => {
                const isSelected = activeTag.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveTag(isSelected ? '' : tag)}
                    className={`rounded-xl border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      isSelected ? theme.activeTagChipClass : theme.tagChipClass
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {/* Thread Detail + Replies Modal */}
      {activeThread && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          onClick={() => setOpenThreadId(null)}
        >
          <div
            className={`w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden ${theme.modalClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-start justify-between gap-3 border-b p-4 ${theme.dividerClass}`}>
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar
                  name={activeThread.author}
                  initials={activeThread.initials}
                  avatarDataUrl={resolveAvatar(activeThread.authorId)}
                  size="md"
                />
                <div className="min-w-0">
                  <p className={`text-xs truncate ${theme.mutedClass}`}>
                    {activeThread.author} · {activeThread.role} · {activeThread.time}
                  </p>
                  <h3 className={`text-base font-bold mt-0.5 ${theme.titleClass}`}>
                    {activeThread.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenThreadId(null)}
                className={`rounded-xl p-1.5 cursor-pointer ${theme.inactiveTabClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <p className={`text-sm leading-relaxed whitespace-pre-wrap ${theme.textClass}`}>
                {activeThread.body}
              </p>

              <div className={`flex items-center gap-4 border-y py-2.5 text-xs ${theme.dividerClass} ${theme.mutedClass}`}>
                <button
                  type="button"
                  onClick={() => onLikeThread(activeThread.id)}
                  className={`inline-flex items-center gap-1 cursor-pointer ${
                    currentUser && activeThread.likedByUserIds?.includes(currentUser.id)
                      ? 'text-rose-400 font-semibold'
                      : 'hover:text-rose-400'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      currentUser && activeThread.likedByUserIds?.includes(currentUser.id)
                        ? 'fill-rose-400'
                        : ''
                    }`}
                  />
                  <span>{activeThread.likes} إعجاب</span>
                </button>
                <span className="tabular-nums">{activeThread.replies.length} رد</span>
                <span className="tabular-nums">{activeThread.views} مشاهدة</span>
              </div>

              <div className="space-y-2.5">
                <h4 className={`text-xs font-bold ${theme.titleClass}`}>الردود</h4>
                {activeThread.replies.length === 0 ? (
                  <p className={`text-xs py-4 text-center ${theme.mutedClass}`}>
                    لا توجد ردود بعد. كن أول من يشارك برأيه!
                  </p>
                ) : (
                  activeThread.replies.map((rep) => (
                    <div
                      key={rep.id}
                      className={`rounded-2xl border p-3 ${theme.subSurfaceClass}`}
                    >
                      <div className={`flex items-center justify-between text-[11px] mb-1.5 ${theme.mutedClass}`}>
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            name={rep.author}
                            initials={rep.initials}
                            avatarDataUrl={resolveAvatar(rep.authorId)}
                            size="xs"
                          />
                          <strong className={theme.titleClass}>
                            {rep.author} · {rep.role}
                          </strong>
                        </div>
                        <span>{rep.time}</span>
                      </div>
                      <p className={`text-xs leading-relaxed ${theme.textClass}`}>
                        {rep.body}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleReplySubmit}
              className={`border-t p-3 flex items-center gap-2 ${theme.dividerClass}`}
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="اكتب ردك هنا..."
                className={`flex-1 rounded-xl border px-3 py-2 text-xs outline-none ${theme.subSurfaceClass}`}
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className={`inline-flex items-center gap-1.5 rounded-xl disabled:opacity-50 px-3.5 py-2 text-xs font-bold cursor-pointer ${theme.primaryBtnClass}`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* New Thread Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          onClick={() => setShowNewModal(false)}
        >
          <div
            className={`w-full max-w-lg rounded-3xl p-5 shadow-2xl ${theme.modalClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between border-b pb-3 mb-4 ${theme.dividerClass}`}>
              <h3 className={`text-base font-bold ${theme.titleClass}`}>
                نشر موضوع جديد في المنتدى
              </h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className={`rounded-xl p-1.5 cursor-pointer ${theme.inactiveTabClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleNewThreadSubmit} className="space-y-3 text-xs">
              <div>
                <label className={`block font-semibold mb-1 ${theme.textClass}`}>
                  عنوان الموضوع *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="اكتب عنواناً واضحاً..."
                  className={`w-full rounded-xl border px-3 py-2 outline-none ${theme.subSurfaceClass}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block font-semibold mb-1 ${theme.textClass}`}>
                    القسم
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Exclude<ForumCategory, 'all'>)}
                    className={`w-full rounded-xl border px-3 py-2 outline-none ${theme.subSurfaceClass}`}
                  >
                    <option value="general">النقاش العام</option>
                    <option value="projects">المشاريع والأفكار</option>
                    <option value="help">طلب مساعدة</option>
                    <option value="showcase">عرض الإنجاز</option>
                  </select>
                </div>
                <div>
                  <label className={`block font-semibold mb-1 ${theme.textClass}`}>
                    الوسم
                  </label>
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Python أو NextJS"
                    className={`w-full rounded-xl border px-3 py-2 outline-none ${theme.subSurfaceClass}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block font-semibold mb-1 ${theme.textClass}`}>
                  المحتوى *
                </label>
                <textarea
                  required
                  rows={5}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="اشرح فكرتك أو سؤالك بالتفصيل..."
                  className={`w-full rounded-xl border px-3 py-2 outline-none ${theme.subSurfaceClass}`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className={`rounded-xl border px-3.5 py-2 font-medium cursor-pointer ${theme.tagChipClass}`}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className={`rounded-xl px-4 py-2 font-bold cursor-pointer ${theme.primaryBtnClass}`}
                >
                  نشر الموضوع
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
