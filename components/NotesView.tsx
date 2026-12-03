'use client';

import { useState } from 'react';
import {
  NotebookPen,
  Plus,
  Search,
  Trash2,
  Download,
  ArrowLeft,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import type { NoteTargetType, StudyNote } from '@/lib/types';

interface NotesViewProps {
  notes: StudyNote[];
  onAddNote: (payload: {
    title: string;
    body: string;
    targetType: NoteTargetType;
    targetId?: string;
    targetName?: string;
  }) => void;
  onUpdateNote: (id: string, title: string, body: string) => void;
  onDeleteNote: (id: string) => void;
  onOpenLinkedTarget: (note: StudyNote) => void;
  onToast: (msg: string) => void;
}

const TARGET_LABELS: Record<NoteTargetType, string> = {
  general: 'ملاحظة عامة',
  site: 'مرتبطة بموقع',
  item: 'مرتبطة بمشروع / أداة',
  language: 'مرتبطة بلغة برمجة',
};

export default function NotesView({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onOpenLinkedTarget,
  onToast,
}: NotesViewProps) {
  const [filterType, setFilterType] = useState<'all' | NoteTargetType>('all');
  const [search, setSearch] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');

  const q = search.trim().toLowerCase();
  const filtered = notes.filter((n) => {
    if (filterType !== 'all' && n.targetType !== filterType) return false;
    if (q) {
      const hay = `${n.title} ${n.body} ${n.targetName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    onAddNote({
      title: newTitle.trim(),
      body: newBody.trim(),
      targetType: 'general',
    });
    setNewTitle('');
    setNewBody('');
  };

  const startEdit = (note: StudyNote) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditBody(note.body);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim() || !editBody.trim()) return;
    onUpdateNote(id, editTitle.trim(), editBody.trim());
    setEditingId(null);
  };

  const exportMarkdown = () => {
    if (notes.length === 0) {
      onToast('لا توجد ملاحظات لتصديرها.');
      return;
    }
    const md = [
      '# مفكرة التعلم — أطلس التقنية',
      '',
      ...notes.map((n) => {
        const refLine = n.targetName
          ? `> المرجع: ${n.targetName} (${TARGET_LABELS[n.targetType]})`
          : `> التصنيف: ${TARGET_LABELS[n.targetType]}`;
        return `## ${n.title}\n${refLine}\n\n${n.body}\n\n---`;
      }),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `TechAtlas-Notes-${new Date().toISOString().slice(0, 10)}.md`;
    link.click();
    URL.revokeObjectURL(link.href);
    onToast('تم تصدير ملاحظاتك بصيغة Markdown.');
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            مفكرة التعلم والملاحظات الشخصية
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#838ba7] mt-1">
            دوّن ملخصاتك التقنية وروابطك المهمة — يمكنك أيضاً إضافة ملاحظات مباشرة من أي مشروع أو موقع أو لغة برمجة.
          </p>
        </div>

        <button
          type="button"
          onClick={exportMarkdown}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 text-[#8c94ff]" />
          <span>تصدير Markdown</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
        {/* Composer */}
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <NotebookPen className="w-4 h-4 text-[#8c94ff]" />
            <span>إضافة ملاحظة جديدة</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              عنوان الملاحظة
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="مثال: أوامر Docker الأساسية..."
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              المحتوى والملخص
            </label>
            <textarea
              rows={5}
              required
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="اكتب خلاصة ما تعلمته أو الخطوات التي تريد تذكرها..."
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] py-2.5 text-xs font-bold text-[#111322] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>حفظ الملاحظة (+15 XP)</span>
          </button>
        </form>

        {/* Notes List */}
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', 'الكل'],
                  ['site', 'المواقع'],
                  ['item', 'المشاريع'],
                  ['language', 'اللغات'],
                  ['general', 'عامة'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilterType(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    filterType === id
                      ? 'bg-[#8c94ff] text-[#111322] font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 h-9 w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث في الملاحظات..."
                className="w-full bg-transparent text-xs text-slate-900 dark:text-white outline-none"
              />
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/[0.1] bg-white dark:bg-[#1c2030] p-12 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                لا توجد ملاحظات مسجلة في هذا التصنيف بعد.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                أضف أول ملاحظة لك من النموذج الجانبي أو من داخل تفاصيل أي موقع أو مشروع.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filtered.map((note) => {
                const isEditing = editingId === note.id;
                return (
                  <article
                    key={note.id}
                    className="flex flex-col rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2.5"
                  >
                    {isEditing ? (
                      <>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white outline-none"
                        />
                        <textarea
                          rows={4}
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>إلغاء</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(note.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] px-3 py-1 text-xs font-bold text-[#111322] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>حفظ</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400 dark:text-[#7c849f] truncate">
                              {TARGET_LABELS[note.targetType]}
                              {note.targetName ? ` · ${note.targetName}` : ''}
                            </p>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                              {note.title}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEdit(note)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 cursor-pointer"
                              title="تعديل"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteNote(note.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                              title="حذف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap flex-1">
                          {note.body}
                        </p>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.05] text-[11px] text-slate-400 tabular-nums">
                          <span>
                            {new Date(note.updatedAt).toLocaleDateString('ar-SA')}
                          </span>
                          {note.targetType !== 'general' && (
                            <button
                              type="button"
                              onClick={() => onOpenLinkedTarget(note)}
                              className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-[#8c94ff] hover:underline cursor-pointer"
                            >
                              <span>الانتقال للمرجع</span>
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
