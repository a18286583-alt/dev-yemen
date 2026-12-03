'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  ClipboardPaste,
  Layers,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { getToolBySlug } from '@/lib/devtools/registry';
import { getSuggestedNextTools, type WorkflowPayload } from '@/lib/devtools/workflows';
import type { DevToolId } from '@/lib/devtools/types';

interface WorkflowBarProps {
  currentToolId: DevToolId;
  workspaceBuffer: WorkflowPayload | null;
  onJumpToTool?: (toolId: DevToolId) => void;
  onApplyBuffer?: (content: string) => void;
  onClearBuffer?: () => void;
}

export default function WorkflowBar({
  currentToolId,
  workspaceBuffer,
  onJumpToTool,
  onApplyBuffer,
  onClearBuffer,
}: WorkflowBarProps) {
  const [confirmSensitiveOpen, setConfirmSensitiveOpen] = useState(false);
  const [appliedFlash, setAppliedFlash] = useState(false);

  const nextToolIds = getSuggestedNextTools(currentToolId);

  const handleApplyClick = () => {
    if (!workspaceBuffer || !onApplyBuffer) return;
    if (workspaceBuffer.containsSensitivePattern && !confirmSensitiveOpen) {
      setConfirmSensitiveOpen(true);
      return;
    }
    onApplyBuffer(workspaceBuffer.content);
    setConfirmSensitiveOpen(false);
    setAppliedFlash(true);
    window.setTimeout(() => setAppliedFlash(false), 1800);
  };

  if (!workspaceBuffer && nextToolIds.length === 0) return null;

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
          <Layers className="w-4 h-4 text-indigo-600 dark:text-[#8c94ff] shrink-0" />
          <span>مساحة العمل المشتركة وربط الأدوات</span>
          {workspaceBuffer && (
            <span className="text-[11px] font-normal text-slate-500 dark:text-[#838ba7] tabular-nums">
              · {workspaceBuffer.sourceLabel} ({workspaceBuffer.content.length} حرف)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {workspaceBuffer && onApplyBuffer && (
            <button
              type="button"
              onClick={handleApplyClick}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-2.5 py-1 text-[11px] font-bold text-[#111322] cursor-pointer"
            >
              {appliedFlash ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>تم الإدراج</span>
                </>
              ) : (
                <>
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>استلام بيانات المساحة</span>
                </>
              )}
            </button>
          )}

          {workspaceBuffer && onClearBuffer && (
            <button
              type="button"
              onClick={onClearBuffer}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer"
              title="مسح مساحة العمل المشتركة"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح</span>
            </button>
          )}
        </div>
      </div>

      {workspaceBuffer?.containsSensitivePattern && (
        <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200 space-y-2">
          <div className="flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-300" />
            <p>
              تنبيه أمني: يحتوي المحتوى المحفوظ في مساحة العمل على نمط يبدو كمفتاح سري أو رمز مصادقة. تأكد قبل نقله إلى أي أداة أخرى.
            </p>
          </div>
          {confirmSensitiveOpen && onApplyBuffer && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleApplyClick}
                className="rounded-lg bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 cursor-pointer"
              >
                تأكيد الإدراج رغم التنبيه
              </button>
              <button
                type="button"
                onClick={() => setConfirmSensitiveOpen(false)}
                className="rounded-lg border border-amber-500/40 px-3 py-1 text-[11px] font-semibold cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="text-slate-500 dark:text-[#838ba7]">خطوة مقترحة تالية:</span>
        {nextToolIds.map((nextId) => {
          const target = getToolBySlug(nextId);
          if (!target) return null;
          return onJumpToTool ? (
            <button
              key={nextId}
              type="button"
              onClick={() => onJumpToTool(nextId)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] hover:text-indigo-600 dark:hover:text-[#8c94ff] cursor-pointer"
            >
              <span>{target.shortTitleAr}</span>
              <ArrowLeft className="w-3 h-3" />
            </button>
          ) : (
            <Link
              key={nextId}
              href={`/devtools/${target.slug}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] hover:text-indigo-600 dark:hover:text-[#8c94ff]"
            >
              <span>{target.shortTitleAr}</span>
              <ArrowLeft className="w-3 h-3" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
