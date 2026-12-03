'use client';

import { useCallback, useEffect, useState } from 'react';
import ToolShell from '@/components/devtools/ToolShell';
import DataFormatsPanels from '@/components/devtools/panels/DataFormatsPanels';
import TextEncodingPanels from '@/components/devtools/panels/TextEncodingPanels';
import WebCodePanels from '@/components/devtools/panels/WebCodePanels';
import DesignMediaPanels from '@/components/devtools/panels/DesignMediaPanels';
import SecurityAuthPanels from '@/components/devtools/panels/SecurityAuthPanels';
import TimeNetworkPanels from '@/components/devtools/panels/TimeNetworkPanels';
import WorkflowBonusPanels from '@/components/devtools/panels/WorkflowBonusPanels';
import PowerDataCodePanels from '@/components/devtools/panels/PowerDataCodePanels';
import ApiDatabasePanels from '@/components/devtools/panels/ApiDatabasePanels';
import DesignMediaSecurityExtraPanels from '@/components/devtools/panels/DesignMediaSecurityExtraPanels';
import DevOpsAndroidSeoAiPanels from '@/components/devtools/panels/DevOpsAndroidSeoAiPanels';
import {
  detectSensitiveContent,
  loadWorkspaceBuffer,
  saveWorkspaceBuffer,
  type WorkflowPayload,
} from '@/lib/devtools/workflows';
import type { DevToolDefinition, DevToolId } from '@/lib/devtools/types';

interface DevToolRendererProps {
  tool: DevToolDefinition;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onBackToHub?: () => void;
  onJumpToTool?: (toolId: DevToolId) => void;
  standaloneHref?: string;
  hideStandaloneLink?: boolean;
  onToolUsed: (toolId: string, label: string) => void;
  onToast: (msg: string) => void;
}

const LEGACY_DATA_FORMATS = new Set<DevToolId>([
  'json-formatter',
  'json-yaml-xml',
  'json-to-ts',
  'csv-to-json',
  'json-to-csv',
  'xml-formatter',
  'sql-formatter',
]);

const LEGACY_TEXT_ENCODING = new Set<DevToolId>([
  'base64',
  'url-encoder',
  'html-entities',
  'regex-tester',
  'text-diff',
  'word-counter',
  'duplicate-lines',
]);

const LEGACY_WEB_CODE = new Set<DevToolId>([
  'html-formatter',
  'css-formatter',
  'js-formatter',
  'markdown-editor',
  'web-playground',
  'svg-viewer',
]);

const LEGACY_DESIGN_MEDIA = new Set<DevToolId>([
  'color-picker',
  'color-converter',
  'css-gradient',
  'css-shadow',
  'css-units',
  'image-compressor',
  'qr-generator',
]);

const LEGACY_SECURITY_AUTH = new Set<DevToolId>([
  'sha256-hash',
  'uuid-generator',
  'jwt-decoder',
  'password-generator',
]);

const LEGACY_TIME_NETWORK = new Set<DevToolId>([
  'unix-timestamp',
  'cron-helper',
  'url-parser',
  'dns-lookup',
  'http-tester',
]);

const LEGACY_WORKFLOW_BONUS = new Set<DevToolId>([
  'git-helper',
  'academic-citations',
]);

const POWER_DATA_CODE = new Set<DevToolId>([
  'json-schema-tree',
  'data-generators',
  'code-metrics-ast',
  'algorithm-visualizer',
]);

const API_DATABASE = new Set<DevToolId>([
  'curl-openapi-studio',
  'network-subnet-calc',
  'ssl-security-headers',
  'sql-playground',
]);

const DESIGN_MEDIA_SECURITY_EXTRA = new Set<DevToolId>([
  'css-ui-effects',
  'css-layout-studio',
  'image-base64-palette',
  'aes-crypto-vault',
  'security-policy-sri',
]);

const DEVOPS_ANDROID_SEO_AI = new Set<DevToolId>([
  'devops-generators',
  'repo-docs-builder',
  'android-apk-studio',
  'seo-meta-studio',
  'ai-code-studio',
  'diagram-qa-studio',
  'pixel-art-studio',
]);

export default function DevToolRenderer({
  tool,
  isFavorite,
  onToggleFavorite,
  onBackToHub,
  onJumpToTool,
  standaloneHref,
  hideStandaloneLink = false,
  onToolUsed,
  onToast,
}: DevToolRendererProps) {
  const [workspaceBuffer, setWorkspaceBuffer] = useState<WorkflowPayload | null>(null);
  const [appliedInput, setAppliedInput] = useState<string | undefined>(undefined);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setWorkspaceBuffer(loadWorkspaceBuffer());
      setAppliedInput(undefined);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [tool.id]);

  const handleSendToWorkflow = useCallback(
    (dataType: WorkflowPayload['dataType'], content: string, label: string) => {
      const payload: WorkflowPayload = {
        id: `wf-${Date.now()}`,
        sourceToolId: tool.id,
        sourceLabel: label || tool.shortTitleAr,
        dataType,
        content,
        containsSensitivePattern: detectSensitiveContent(content),
        createdAt: Date.now(),
      };
      saveWorkspaceBuffer(payload);
      setWorkspaceBuffer(payload);
      onToast(
        payload.containsSensitivePattern
          ? 'تم الحفظ في مساحة العمل المشتركة مع تنبيه أمني لوجود نمط حساس.'
          : 'تم إرسال المخرجات إلى مساحة العمل المشتركة بنجاح.'
      );
    },
    [tool.id, tool.shortTitleAr, onToast]
  );

  const handleApplyBuffer = useCallback(
    async (content: string) => {
      setAppliedInput(content);
      try {
        await navigator.clipboard.writeText(content);
      } catch {
        // Optional clipboard
      }
      onToast('تم تمرير بيانات مساحة العمل المشتركة (ونُسخت أيضاً للحافظة للصق السريع).');
    },
    [onToast]
  );

  const handleClearBuffer = useCallback(() => {
    saveWorkspaceBuffer(null);
    setWorkspaceBuffer(null);
    onToast('تم مسح مساحة العمل المشتركة.');
  }, [onToast]);

  const renderPanel = () => {
    if (LEGACY_DATA_FORMATS.has(tool.id)) {
      return <DataFormatsPanels toolId={tool.id} onToolUsed={onToolUsed} onToast={onToast} />;
    }
    if (LEGACY_TEXT_ENCODING.has(tool.id)) {
      return <TextEncodingPanels toolId={tool.id} onToolUsed={onToolUsed} onToast={onToast} />;
    }
    if (LEGACY_WEB_CODE.has(tool.id)) {
      return <WebCodePanels toolId={tool.id} onToolUsed={onToolUsed} onToast={onToast} />;
    }
    if (LEGACY_DESIGN_MEDIA.has(tool.id)) {
      return <DesignMediaPanels toolId={tool.id} onToolUsed={onToolUsed} onToast={onToast} />;
    }
    if (LEGACY_SECURITY_AUTH.has(tool.id)) {
      return <SecurityAuthPanels toolId={tool.id} onToolUsed={onToolUsed} onToast={onToast} />;
    }
    if (LEGACY_TIME_NETWORK.has(tool.id)) {
      return <TimeNetworkPanels toolId={tool.id} onToolUsed={onToolUsed} onToast={onToast} />;
    }
    if (LEGACY_WORKFLOW_BONUS.has(tool.id)) {
      return <WorkflowBonusPanels toolId={tool.id} onToolUsed={onToolUsed} onToast={onToast} />;
    }
    if (POWER_DATA_CODE.has(tool.id)) {
      return (
        <PowerDataCodePanels
          toolId={tool.id}
          onToolUsed={onToolUsed}
          onToast={onToast}
          workflowInput={appliedInput}
          onSendToWorkflow={handleSendToWorkflow}
        />
      );
    }
    if (API_DATABASE.has(tool.id)) {
      return (
        <ApiDatabasePanels
          toolId={tool.id}
          onToolUsed={onToolUsed}
          onToast={onToast}
          workflowInput={appliedInput}
          onSendToWorkflow={handleSendToWorkflow}
        />
      );
    }
    if (DESIGN_MEDIA_SECURITY_EXTRA.has(tool.id)) {
      return (
        <DesignMediaSecurityExtraPanels
          toolId={tool.id}
          onToolUsed={onToolUsed}
          onToast={onToast}
          workflowInput={appliedInput}
          onSendToWorkflow={handleSendToWorkflow}
        />
      );
    }
    if (DEVOPS_ANDROID_SEO_AI.has(tool.id)) {
      return (
        <DevOpsAndroidSeoAiPanels
          toolId={tool.id}
          onToolUsed={onToolUsed}
          onToast={onToast}
          workflowInput={appliedInput}
          onSendToWorkflow={handleSendToWorkflow}
        />
      );
    }
    return null;
  };

  return (
    <ToolShell
      tool={tool}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
      onBackToHub={onBackToHub}
      standaloneHref={standaloneHref}
      hideStandaloneLink={hideStandaloneLink}
      workspaceBuffer={workspaceBuffer}
      onJumpToTool={onJumpToTool}
      onApplyBuffer={handleApplyBuffer}
      onClearBuffer={handleClearBuffer}
    >
      {renderPanel()}
    </ToolShell>
  );
}
