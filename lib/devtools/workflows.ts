import type { DevToolId } from './types';

export interface WorkflowPayload {
  id: string;
  sourceToolId: DevToolId;
  sourceLabel: string;
  dataType: 'json' | 'text' | 'sql' | 'css' | 'html' | 'markdown' | 'url' | 'csv' | 'svg';
  content: string;
  containsSensitivePattern: boolean;
  createdAt: number;
}

export interface SavedWorkflow {
  id: string;
  name: string;
  description: string;
  steps: DevToolId[];
  createdAt: number;
}

const WORKFLOW_STORAGE_KEY = 'techAtlasDevWorkflowsV1';
const BUFFER_STORAGE_KEY = 'techAtlasSharedWorkspaceBufferV1';

export const PRESET_WORKFLOWS: SavedWorkflow[] = [
  {
    id: 'wf-json-pipeline',
    name: 'مسار هيكلة JSON والواجهات',
    description: 'JSON Formatter → JSON Schema & Tree → JSON to TypeScript',
    steps: ['json-formatter', 'json-schema-tree', 'json-to-ts'],
    createdAt: 1,
  },
  {
    id: 'wf-api-pipeline',
    name: 'مسار فحص API والاستجابة',
    description: 'cURL & OpenAPI Studio → مختبر HTTP → JSON Formatter',
    steps: ['curl-openapi-studio', 'http-tester', 'json-formatter'],
    createdAt: 2,
  },
  {
    id: 'wf-data-sql-pipeline',
    name: 'مسار الجداول وقواعد البيانات',
    description: 'CSV → JSON → SQL Playground → SQL Formatter',
    steps: ['csv-to-json', 'sql-playground', 'sql-formatter'],
    createdAt: 3,
  },
  {
    id: 'wf-security-pipeline',
    name: 'مسار فحص أمان الموقع والشهادات',
    description: 'DNS Lookup → SSL & Security Headers → CSP & SRI Builder',
    steps: ['dns-lookup', 'ssl-security-headers', 'security-policy-sri'],
    createdAt: 4,
  },
];

const SECRET_REGEXES = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /AIza[0-9A-Za-z_-]{20,}/,
  /sk-[0-9A-Za-z]{20,}/,
  /ghp_[0-9A-Za-z]{20,}/,
  /Bearer\s+[A-Za-z0-9._-]{16,}/i,
  /"(password|secret|apiKey|api_key|token)"\s*:\s*"[^"]{4,}"/i,
];

export function detectSensitiveContent(content: string): boolean {
  if (!content) return false;
  return SECRET_REGEXES.some((re) => re.test(content));
}

export function loadSavedWorkflows(): SavedWorkflow[] {
  if (typeof window === 'undefined') return PRESET_WORKFLOWS;
  try {
    const raw = localStorage.getItem(WORKFLOW_STORAGE_KEY);
    if (!raw) return PRESET_WORKFLOWS;
    const parsed = JSON.parse(raw) as SavedWorkflow[];
    if (!Array.isArray(parsed) || parsed.length === 0) return PRESET_WORKFLOWS;
    return parsed;
  } catch {
    return PRESET_WORKFLOWS;
  }
}

export function saveWorkflowsList(workflows: SavedWorkflow[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(workflows.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadWorkspaceBuffer(): WorkflowPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(BUFFER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WorkflowPayload;
  } catch {
    return null;
  }
}

export function saveWorkspaceBuffer(payload: WorkflowPayload | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!payload) {
      localStorage.removeItem(BUFFER_STORAGE_KEY);
    } else {
      localStorage.setItem(BUFFER_STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Ignore storage errors
  }
}

export function getSuggestedNextTools(toolId: DevToolId): DevToolId[] {
  switch (toolId) {
    case 'json-formatter':
      return ['json-schema-tree', 'json-to-ts', 'json-yaml-xml', 'json-to-csv'];
    case 'csv-to-json':
      return ['json-formatter', 'sql-playground', 'json-to-ts'];
    case 'curl-openapi-studio':
      return ['http-tester', 'json-formatter'];
    case 'http-tester':
      return ['json-formatter', 'json-to-ts', 'ssl-security-headers'];
    case 'dns-lookup':
      return ['ssl-security-headers', 'http-tester'];
    case 'sql-formatter':
      return ['sql-playground'];
    case 'sql-playground':
      return ['sql-formatter', 'json-formatter'];
    case 'html-formatter':
      return ['web-playground', 'seo-meta-studio'];
    case 'css-formatter':
      return ['web-playground', 'css-ui-effects'];
    case 'js-formatter':
      return ['code-metrics-ast', 'web-playground', 'ai-code-studio'];
    case 'image-base64-palette':
      return ['image-compressor', 'color-picker'];
    default:
      return ['json-formatter', 'ai-code-studio', 'text-diff'];
  }
}
