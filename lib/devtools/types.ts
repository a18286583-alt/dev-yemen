export type DevToolCategoryId =
  | 'data-formats'
  | 'code-editors'
  | 'api-network'
  | 'databases'
  | 'design-ui'
  | 'media-files'
  | 'security-auth'
  | 'git-devops'
  | 'android-mobile'
  | 'performance-seo'
  | 'ai-assistant'
  | 'architecture-creative';

export type DevToolExecutionMode = 'browser-local' | 'backend' | 'external-api' | 'sandbox';

export type DevToolStatus =
  | 'ready'
  | 'beta'
  | 'server-required'
  | 'external-required'
  | 'coming-soon';

export type DevToolComplexity = 'basic' | 'intermediate' | 'advanced';

export type DevToolTier = 'free' | 'pro';

export type DevToolId =
  // Data & Formats (9)
  | 'json-formatter'
  | 'json-yaml-xml'
  | 'json-to-ts'
  | 'csv-to-json'
  | 'json-to-csv'
  | 'xml-formatter'
  | 'json-schema-tree'
  | 'data-generators'
  | 'base64'
  // Text & Code Editors (13)
  | 'url-encoder'
  | 'html-entities'
  | 'regex-tester'
  | 'text-diff'
  | 'word-counter'
  | 'duplicate-lines'
  | 'html-formatter'
  | 'css-formatter'
  | 'js-formatter'
  | 'markdown-editor'
  | 'web-playground'
  | 'code-metrics-ast'
  | 'algorithm-visualizer'
  // API & Network (6)
  | 'http-tester'
  | 'dns-lookup'
  | 'url-parser'
  | 'curl-openapi-studio'
  | 'network-subnet-calc'
  | 'ssl-security-headers'
  // Databases (2)
  | 'sql-formatter'
  | 'sql-playground'
  // Design & UI (7)
  | 'color-picker'
  | 'color-converter'
  | 'css-gradient'
  | 'css-shadow'
  | 'css-units'
  | 'css-ui-effects'
  | 'css-layout-studio'
  // Media & Files (4)
  | 'svg-viewer'
  | 'image-compressor'
  | 'qr-generator'
  | 'image-base64-palette'
  // Security & Crypto (6)
  | 'sha256-hash'
  | 'uuid-generator'
  | 'jwt-decoder'
  | 'password-generator'
  | 'aes-crypto-vault'
  | 'security-policy-sri'
  // Git, Time & DevOps (5)
  | 'unix-timestamp'
  | 'cron-helper'
  | 'git-helper'
  | 'devops-generators'
  | 'repo-docs-builder'
  // Android (1)
  | 'android-apk-studio'
  // Performance & SEO (1)
  | 'seo-meta-studio'
  // AI Assistant (1)
  | 'ai-code-studio'
  // Architecture, QA & Creative (3)
  | 'academic-citations'
  | 'diagram-qa-studio'
  | 'pixel-art-studio';

export interface DevToolCategoryMeta {
  id: DevToolCategoryId;
  label: string;
  englishLabel: string;
  description: string;
  accentGradient: string;
}

export interface DevToolExample {
  label: string;
  sample: string;
}

export interface DevToolDefinition {
  id: DevToolId;
  slug: DevToolId;
  titleAr: string;
  titleEn: string;
  shortTitleAr: string;
  category: DevToolCategoryId;
  description: string;
  keywords: string[];
  complexity: DevToolComplexity;
  executionMode: DevToolExecutionMode;
  status: DevToolStatus;
  tier: DevToolTier;
  version: string;
  permissionsRequired: string[];
  testSuiteTag: string;
  featured?: boolean;
  privacyNote?: string;
  examples?: DevToolExample[];
  supportsWorkflow?: boolean;
}
