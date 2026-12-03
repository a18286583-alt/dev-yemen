'use client';

import {
  Activity,
  BarChart3,
  Binary,
  BookOpen,
  Bot,
  Box,
  Braces,
  CalendarClock,
  Clock,
  Code2,
  Container,
  Database,
  FileCheck2,
  FileCode,
  FileCode2,
  FileJson2,
  FileLock2,
  FileSpreadsheet,
  FileTerminal,
  FileText,
  Fingerprint,
  FolderTree,
  GitBranch,
  GitCompareArrows,
  Globe,
  Grid3x3,
  ImageDown,
  ImagePlus,
  KeyRound,
  Layers,
  LayoutGrid,
  Link2,
  ListFilter,
  Lock,
  LockKeyhole,
  Network,
  Paintbrush,
  Palette,
  PenTool,
  Pilcrow,
  Pipette,
  PlaySquare,
  QrCode,
  Regex,
  Ruler,
  SearchCheck,
  Send,
  ServerCog,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Table2,
  TableProperties,
  TerminalSquare,
  Unlink,
  Wand2,
  Workflow,
} from 'lucide-react';
import type { DevToolId } from '@/lib/devtools/types';

export default function DevToolIcon({
  id,
  className = 'w-4 h-4 shrink-0',
}: {
  id: DevToolId | string;
  className?: string;
}) {
  switch (id) {
    case 'json-formatter':
      return <Braces className={className} />;
    case 'json-schema-tree':
      return <FolderTree className={className} />;
    case 'json-yaml-xml':
      return <FileCode2 className={className} />;
    case 'json-to-ts':
      return <FileJson2 className={className} />;
    case 'csv-to-json':
      return <FileSpreadsheet className={className} />;
    case 'json-to-csv':
      return <Table2 className={className} />;
    case 'xml-formatter':
      return <FileCode className={className} />;
    case 'data-generators':
      return <Sparkles className={className} />;
    case 'sql-formatter':
      return <Database className={className} />;
    case 'sql-playground':
      return <TableProperties className={className} />;
    case 'base64':
      return <Binary className={className} />;
    case 'url-encoder':
      return <Link2 className={className} />;
    case 'html-entities':
      return <Code2 className={className} />;
    case 'regex-tester':
      return <Regex className={className} />;
    case 'text-diff':
      return <GitCompareArrows className={className} />;
    case 'word-counter':
      return <Pilcrow className={className} />;
    case 'duplicate-lines':
      return <ListFilter className={className} />;
    case 'html-formatter':
      return <Globe className={className} />;
    case 'css-formatter':
      return <Paintbrush className={className} />;
    case 'js-formatter':
      return <TerminalSquare className={className} />;
    case 'markdown-editor':
      return <FileText className={className} />;
    case 'web-playground':
      return <PlaySquare className={className} />;
    case 'code-metrics-ast':
      return <Activity className={className} />;
    case 'algorithm-visualizer':
      return <BarChart3 className={className} />;
    case 'svg-viewer':
      return <PenTool className={className} />;
    case 'color-picker':
      return <Pipette className={className} />;
    case 'color-converter':
      return <Palette className={className} />;
    case 'css-gradient':
      return <Layers className={className} />;
    case 'css-shadow':
      return <Box className={className} />;
    case 'css-units':
      return <Ruler className={className} />;
    case 'css-ui-effects':
      return <Wand2 className={className} />;
    case 'css-layout-studio':
      return <LayoutGrid className={className} />;
    case 'image-compressor':
      return <ImageDown className={className} />;
    case 'qr-generator':
      return <QrCode className={className} />;
    case 'image-base64-palette':
      return <ImagePlus className={className} />;
    case 'sha256-hash':
      return <ShieldCheck className={className} />;
    case 'uuid-generator':
      return <Fingerprint className={className} />;
    case 'jwt-decoder':
      return <KeyRound className={className} />;
    case 'password-generator':
      return <LockKeyhole className={className} />;
    case 'aes-crypto-vault':
      return <Lock className={className} />;
    case 'security-policy-sri':
      return <FileLock2 className={className} />;
    case 'unix-timestamp':
      return <Clock className={className} />;
    case 'cron-helper':
      return <CalendarClock className={className} />;
    case 'url-parser':
      return <Unlink className={className} />;
    case 'dns-lookup':
      return <ServerCog className={className} />;
    case 'http-tester':
      return <Send className={className} />;
    case 'curl-openapi-studio':
      return <FileTerminal className={className} />;
    case 'network-subnet-calc':
      return <Network className={className} />;
    case 'ssl-security-headers':
      return <ShieldAlert className={className} />;
    case 'git-helper':
      return <GitBranch className={className} />;
    case 'devops-generators':
      return <Container className={className} />;
    case 'repo-docs-builder':
      return <FileCheck2 className={className} />;
    case 'android-apk-studio':
      return <Smartphone className={className} />;
    case 'seo-meta-studio':
      return <SearchCheck className={className} />;
    case 'ai-code-studio':
      return <Bot className={className} />;
    case 'academic-citations':
      return <BookOpen className={className} />;
    case 'diagram-qa-studio':
      return <Workflow className={className} />;
    case 'pixel-art-studio':
      return <Grid3x3 className={className} />;
    default:
      return <Braces className={className} />;
  }
}
