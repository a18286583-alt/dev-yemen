'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Box,
  Cpu,
  ExternalLink,
  KeyRound,
  Server,
  ShieldCheck,
  Star,
} from 'lucide-react';
import DevToolIcon from '@/components/DevToolIcon';
import WorkflowBar from '@/components/devtools/WorkflowBar';
import { triggerWaveFromEvent } from '@/components/WaveRipple';
import { getCategoryMeta } from '@/lib/devtools/registry';
import type { DevToolDefinition, DevToolId } from '@/lib/devtools/types';
import type { WorkflowPayload } from '@/lib/devtools/workflows';

interface ToolShellProps {
  tool: DevToolDefinition;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onBackToHub?: () => void;
  standaloneHref?: string;
  hideStandaloneLink?: boolean;
  workspaceBuffer?: WorkflowPayload | null;
  onJumpToTool?: (toolId: DevToolId) => void;
  onApplyBuffer?: (content: string) => void;
  onClearBuffer?: () => void;
  children: ReactNode;
}

export default function ToolShell({
  tool,
  isFavorite,
  onToggleFavorite,
  onBackToHub,
  standaloneHref,
  hideStandaloneLink = false,
  workspaceBuffer = null,
  onJumpToTool,
  onApplyBuffer,
  onClearBuffer,
  children,
}: ToolShellProps) {
  const category = getCategoryMeta(tool.category);

  useEffect(() => {
    if (!onBackToHub) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        onBackToHub();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackToHub]);

  const executionInfo = (() => {
    switch (tool.executionMode) {
      case 'browser-local':
        return {
          label: 'تنفيذ محلي بالكامل في المتصفح',
          Icon: ShieldCheck,
          tone: 'text-emerald-700 dark:text-emerald-400',
        };
      case 'sandbox':
        return {
          label: 'بيئة تشغيل معزولة Sandbox',
          Icon: Box,
          tone: 'text-indigo-700 dark:text-[#8c94ff]',
        };
      case 'external-api':
        return {
          label: 'بوابة خادم + مفتاح API خارجي',
          Icon: KeyRound,
          tone: 'text-amber-700 dark:text-amber-300',
        };
      case 'backend':
        return {
          label: 'يعمل عبر واجهة خلفية محمية',
          Icon: Server,
          tone: 'text-cyan-700 dark:text-cyan-400',
        };
    }
  })();

  const statusMeta = (() => {
    switch (tool.status) {
      case 'ready':
        return {
          label: 'جاهز',
          cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        };
      case 'beta':
        return {
          label: 'تجريبي Beta',
          cls: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-[#a8afff]',
        };
      case 'server-required':
        return {
          label: 'يتطلب خادم',
          cls: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
        };
      case 'external-required':
        return {
          label: 'يتطلب مفتاح API',
          cls: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
        };
      case 'coming-soon':
        return {
          label: 'قريباً',
          cls: 'border-slate-400/30 bg-slate-500/10 text-slate-600 dark:text-slate-300',
        };
    }
  })();

  const complexityLabel =
    tool.complexity === 'advanced'
      ? 'متقدم'
      : tool.complexity === 'intermediate'
        ? 'متوسط'
        : 'أساسي';

  const ExecutionIcon = executionInfo.Icon;

  return (
    <div className="space-y-4 pb-12">
      {/* Unified Tool Header */}
      <section
        data-wave-container="true"
        className="relative rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#838ba7]">
            {onBackToHub ? (
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-[#8c94ff] hover:underline cursor-pointer"
                title="عودة لدليل الأدوات (Esc)"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>مختبر المطور الشامل</span>
              </button>
            ) : (
              <Link
                href="/devtools"
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-[#8c94ff] hover:underline"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>مختبر المطور الشامل</span>
              </Link>
            )}
            <span aria-hidden="true">/</span>
            <span>{category?.label || tool.category}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono text-[11px]">
              {tool.titleEn}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${statusMeta.cls}`}
            >
              {statusMeta.label}
            </span>

            {tool.tier === 'pro' && (
              <span className="rounded-md border border-fuchsia-500/30 bg-fuchsia-500/10 px-2 py-1 text-[11px] font-bold text-fuchsia-700 dark:text-fuchsia-300">
                PRO-READY
              </span>
            )}

            <button
              type="button"
              onClick={(e) => {
                triggerWaveFromEvent(e, {
                  inkColor: !isFavorite ? '#fbbf24' : '#8c94ff',
                });
                onToggleFavorite(tool.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isFavorite
                  ? 'border-amber-400/50 bg-amber-500/10 text-amber-600 dark:text-amber-300'
                  : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] text-slate-600 dark:text-slate-300 hover:border-amber-400/50'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400' : ''}`} />
              <span>{isFavorite ? 'في المفضلة' : 'إضافة للمفضلة'}</span>
            </button>

            {!hideStandaloneLink && standaloneHref && (
              <Link
                href={standaloneHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#8c94ff] whitespace-nowrap"
                title="فتح الأداة في صفحة مستقلة"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>صفحة مستقلة</span>
              </Link>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${
                category?.accentGradient || 'from-indigo-500/20 to-sky-500/20'
              } border border-slate-200/70 dark:border-white/[0.08] text-indigo-700 dark:text-white`}
            >
              <DevToolIcon id={tool.id} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {tool.titleAr}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-[#838ba7] mt-1">
                {tool.description}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 320, behavior: 'smooth' });
                  const firstInput = document.querySelector('input, textarea, button[type="submit"]') as HTMLElement;
                  firstInput?.focus();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 text-xs font-bold shadow-sm transition-colors cursor-pointer"
                title="بدء تجربة الأداة واختبارها فوراً"
              >
                <span>تجربة الأداة الآن</span>
              </button>
              <div className={`inline-flex items-center gap-1.5 font-semibold ${executionInfo.tone}`}>
                <ExecutionIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{executionInfo.label}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-slate-500 dark:text-[#838ba7]">
              <span className="inline-flex items-center gap-1">
                <Cpu className="w-3 h-3" />
                المستوى: {complexityLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-mono">
                v{tool.version}
              </span>
            </div>
          </div>
        </div>

        {(tool.privacyNote || tool.permissionsRequired.length > 0) && (
          <div className="border-t border-slate-100 dark:border-white/[0.06] pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            {tool.privacyNote ? <p>{tool.privacyNote}</p> : <span />}
            {tool.permissionsRequired.length > 0 && (
              <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                {tool.permissionsRequired.map((perm) => (
                  <span
                    key={perm}
                    className="rounded-md bg-slate-100 dark:bg-[#141724] px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:text-slate-300"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {(tool.supportsWorkflow || workspaceBuffer) && (
        <WorkflowBar
          currentToolId={tool.id}
          workspaceBuffer={workspaceBuffer}
          onJumpToTool={onJumpToTool}
          onApplyBuffer={onApplyBuffer}
          onClearBuffer={onClearBuffer}
        />
      )}

      {children}
    </div>
  );
}
