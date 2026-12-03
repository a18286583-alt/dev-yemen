'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Copy,
  Download,
  Eraser,
  FileUp,
  Loader2,
  PaintBucket,
  Pencil,
  Send,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  auditHtmlSemantics,
  calculateAndroidDensities,
  validateEnvContent,
} from '@/lib/devtools/power-engines';
import type { PowerPanelProps } from './PowerDataCodePanels';

const PIXEL_PALETTE = [
  '#8c94ff',
  '#38bdf8',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#ffffff',
  '#111322',
];

export default function DevOpsAndroidSeoAiPanels({
  toolId,
  onToolUsed,
  onToast,
  workflowInput,
  onSendToWorkflow,
}: PowerPanelProps) {
  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    onToast('تم النسخ للحافظة.');
  };

  const downloadFile = (text: string, filename: string, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 1. DevOps Generators + .env validator
  const [devopsTab, setDevopsTab] = useState<'dockerfile' | 'compose' | 'nginx' | 'k8s' | 'actions' | 'env'>('dockerfile');
  const [appPort, setAppPort] = useState(3000);
  const [appName, setAppName] = useState('techatlas-web');
  const [domainName, setDomainName] = useState('example.com');
  const [envContent, setEnvContent] = useState(
    'GEMINI_API_KEY="MY_KEY"\nAPP_URL="https://example.com"\nNEXT_PUBLIC_SECRET="danger_do_not_expose"'
  );

  // 2. Repo Docs Builder (README, LICENSE, CHANGELOG, .editorconfig)
  const [docTab, setDocTab] = useState<'readme' | 'license' | 'changelog' | 'editorconfig'>('readme');
  const [repoName, setRepoName] = useState('Atlas Developer Hub');
  const [repoAuthor, setRepoAuthor] = useState('ثابت الشيباني');
  const [licenseType, setLicenseType] = useState<'MIT' | 'Apache-2.0'>('MIT');

  // 3. Android APK / ADB / DPI / XML Studio
  const [androidTab, setAndroidTab] = useState<'apk' | 'adb' | 'dpi' | 'xml'>('apk');
  const [apkReport, setApkReport] = useState<{
    fileName: string;
    sizeKB: number;
    entriesCount: number;
    hasManifest: boolean;
    hasDex: boolean;
    hasResourcesArsc: boolean;
    abis: string[];
    manifestNotice: string;
  } | null>(null);
  const [manifestXmlText, setManifestXmlText] = useState(
    `<manifest package="com.techatlas.app" android:versionName="1.0.0">\n  <uses-permission android:name="android.permission.INTERNET" />\n  <application android:allowBackup="false" android:usesCleartextTraffic="false" />\n</manifest>`
  );
  const [adbCmdType, setAdbCmdType] = useState<'install' | 'logcat' | 'reverse' | 'screenshot'>('install');
  const [adbPackage, setAdbPackage] = useState('com.techatlas.app');
  const [dpVal, setDpVal] = useState(16);
  const [dpUnit, setDpUnit] = useState<'dp' | 'px' | 'sp'>('dp');
  const [baseDpi, setBaseDpi] = useState(320);
  const apkInputRef = useRef<HTMLInputElement | null>(null);

  // 4. SEO & Meta Studio + HTML Auditor
  const [seoTab, setSeoTab] = useState<'meta' | 'sitemap' | 'audit'>('meta');
  const [seoTitle, setSeoTitle] = useState('أطلس التقنية — مختبر المطور الشامل');
  const [seoDesc, setSeoDesc] = useState('منصة تقنية عربية تضم 58 أداة مطور تعمل مباشرة في المتصفح.');
  const [seoUrl, setSeoUrl] = useState('https://example.com');
  const [htmlAuditInput, setHtmlAuditInput] = useState(
    `<html lang="ar"><head><title>Atlas</title><meta name="description" content="Tech"></head><body><main><h1>أطلس</h1><img src="/a.png" alt="logo" /></main></body></html>`
  );

  // 5. AI Code Studio
  const [aiTask, setAiTask] = useState<'explain' | 'review' | 'fix-bug' | 'refactor' | 'unit-tests' | 'docs' | 'regex' | 'sql' | 'architecture' | 'prompt'>('explain');
  const [aiLang, setAiLang] = useState('TypeScript');
  const [aiInput, setAiInput] = useState(`export function sumEven(nums: number[]): number {\n  return nums.filter((n) => n % 2 === 0).reduce((a, b) => a + b, 0);\n}`);
  const [aiReply, setAiReply] = useState('');
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // 6. Diagram & QA Studio
  const [diagTab, setDiagTab] = useState<'flow' | 'qa'>('flow');
  const [flowNodesText, setFlowNodesText] = useState('بداية الطلب\nالتحقق من الصلاحيات\nمعالجة البيانات\nإرجاع JSON');
  const [qaFeature, setQaFeature] = useState('تسجيل الدخول بحساب المطور');

  // 7. Pixel Art Studio (16x16)
  const [pixels, setPixels] = useState<string[]>(() => Array(256).fill(''));
  const [activeColor, setActiveColor] = useState(PIXEL_PALETTE[0]);
  const [pixelTool, setPixelTool] = useState<'draw' | 'erase' | 'fill'>('draw');

  useEffect(() => {
    if (!workflowInput) return;
    const timer = window.setTimeout(() => {
      if (toolId === 'ai-code-studio') setAiInput(workflowInput);
      else if (toolId === 'seo-meta-studio') {
        setHtmlAuditInput(workflowInput);
        if (workflowInput.includes('<')) setSeoTab('audit');
      } else if (toolId === 'devops-generators') {
        setEnvContent(workflowInput);
        setDevopsTab('env');
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [workflowInput, toolId]);

  const devopsTemplate = useMemo(() => {
    if (devopsTab === 'dockerfile') {
      return `FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=builder /app ./\nEXPOSE ${appPort}\nCMD ["npm", "run", "start"]`;
    }
    if (devopsTab === 'compose') {
      return `services:\n  ${appName}:\n    build: .\n    ports:\n      - "${appPort}:${appPort}"\n    environment:\n      - NODE_ENV=production\n    restart: unless-stopped`;
    }
    if (devopsTab === 'nginx') {
      return `server {\n  listen 80;\n  server_name ${domainName};\n\n  location / {\n    proxy_pass http://127.0.0.1:${appPort};\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n    proxy_set_header X-Forwarded-Proto $scheme;\n  }\n}`;
    }
    if (devopsTab === 'k8s') {
      return `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: ${appName}\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: ${appName}\n  template:\n    metadata:\n      labels:\n        app: ${appName}\n    spec:\n      containers:\n        - name: ${appName}\n          image: ${appName}:latest\n          ports:\n            - containerPort: ${appPort}`;
    }
    return `name: CI Build & Lint\non:\n  push:\n    branches: [main]\njobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 22\n      - run: npm ci\n      - run: npm run lint\n      - run: npm run build`;
  }, [devopsTab, appPort, appName, domainName]);

  const envFindings = useMemo(() => validateEnvContent(envContent), [envContent]);

  const repoDocOutput = useMemo(() => {
    if (docTab === 'readme') {
      return `# ${repoName}\n\nمشروع تقني متكامل مطوّر بواسطة ${repoAuthor}.\n\n## التشغيل المحلي\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\n## الترخيص\nمرخص تحت رخصة ${licenseType}.`;
    }
    if (docTab === 'license') {
      if (licenseType === 'MIT') {
        return `MIT License\n\nCopyright (c) 2026 ${repoAuthor}\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files...`;
      }
      return `Apache License 2.0\nCopyright 2026 ${repoAuthor}\nLicensed under the Apache License, Version 2.0.`;
    }
    if (docTab === 'changelog') {
      return `# Changelog\n\n## [1.0.0] - 2026-11-29\n### Added\n- إطلاق الإصدار الأول من ${repoName}\n- إضافة اختبارات التكامل والأمان`;
    }
    return `root = true\n\n[*]\ncharset = utf-8\nend_of_line = lf\nindent_style = space\nindent_size = 2\ninsert_final_newline = true\ntrim_trailing_whitespace = true`;
  }, [docTab, repoName, repoAuthor, licenseType]);

  const densityReport = useMemo(
    () => calculateAndroidDensities(dpVal, dpUnit, baseDpi),
    [dpVal, dpUnit, baseDpi]
  );

  const manifestAudit = useMemo(() => {
    const permissions = Array.from(
      manifestXmlText.matchAll(/android:name=["'](android\.permission\.[^"']+)["']/g)
    ).map((m) => m[1]);
    const cleartextAllowed = /usesCleartextTraffic=["']true["']/i.test(manifestXmlText);
    const backupEnabled = /allowBackup=["']true["']/i.test(manifestXmlText);
    return { permissions, cleartextAllowed, backupEnabled };
  }, [manifestXmlText]);

  const htmlAuditReport = useMemo(() => auditHtmlSemantics(htmlAuditInput), [htmlAuditInput]);

  if (toolId === 'devops-generators') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          {[
            { id: 'dockerfile' as const, label: 'Dockerfile' },
            { id: 'compose' as const, label: 'docker-compose.yml' },
            { id: 'nginx' as const, label: 'Nginx Reverse Proxy' },
            { id: 'k8s' as const, label: 'Kubernetes YAML' },
            { id: 'actions' as const, label: 'GitHub Actions CI' },
            { id: 'env' as const, label: 'مدقق ملف .env' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDevopsTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                devopsTab === tab.id ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {devopsTab === 'env' ? (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
            <textarea
              dir="ltr"
              rows={6}
              value={envContent}
              onChange={(e) => {
                setEnvContent(e.target.value);
                onToolUsed('devops-generators', 'مدقق .env');
              }}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
            />
            <div className="space-y-1.5 text-xs">
              {envFindings.map((f, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 ${
                    f.severity === 'error'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : f.severity === 'warn'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  <span dir="ltr" className="font-mono font-bold">Line {f.line}: {f.key}</span>
                  <span>{f.issue}</span>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <input dir="ltr" value={appName} onChange={(e) => setAppName(e.target.value)} placeholder="app-name" className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono" />
              <input dir="ltr" type="number" value={appPort} onChange={(e) => setAppPort(Number(e.target.value) || 3000)} placeholder="3000" className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono" />
              <input dir="ltr" value={domainName} onChange={(e) => setDomainName(e.target.value)} placeholder="example.com" className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">الملف المولد</span>
              <button
                type="button"
                onClick={() => {
                  copyText(devopsTemplate);
                  onToolUsed('devops-generators', 'استوديو DevOps');
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] px-3 py-1 text-xs font-bold text-[#111322] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ</span>
              </button>
            </div>
            <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs overflow-auto">
              {devopsTemplate}
            </pre>
          </section>
        )}
      </div>
    );
  }

  if (toolId === 'repo-docs-builder') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'readme' as const, label: 'README.md' },
            { id: 'license' as const, label: 'LICENSE' },
            { id: 'changelog' as const, label: 'CHANGELOG.md' },
            { id: 'editorconfig' as const, label: '.editorconfig' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDocTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                docTab === tab.id ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <input value={repoName} onChange={(e) => setRepoName(e.target.value)} placeholder="اسم المشروع" className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2" />
          <input value={repoAuthor} onChange={(e) => setRepoAuthor(e.target.value)} placeholder="المؤلف" className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2" />
          <select value={licenseType} onChange={(e) => setLicenseType(e.target.value as 'MIT' | 'Apache-2.0')} className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2">
            <option value="MIT">MIT License</option>
            <option value="Apache-2.0">Apache-2.0</option>
          </select>
        </div>
        <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs overflow-auto">
          {repoDocOutput}
        </pre>
        <button
          type="button"
          onClick={() => {
            copyText(repoDocOutput);
            onToolUsed('repo-docs-builder', 'منشئ وثائق المستودع');
          }}
          className="rounded-lg bg-[#8c94ff] px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
        >
          نسخ الملف
        </button>
      </section>
    );
  }

  if (toolId === 'android-apk-studio') {
    const handleApkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const zip = await JSZip.loadAsync(file);
        const names = Object.keys(zip.files);
        const abis = Array.from(
          new Set(
            names
              .filter((n) => n.startsWith('lib/'))
              .map((n) => n.split('/')[1])
              .filter(Boolean)
          )
        );
        const hasManifest = names.includes('AndroidManifest.xml');
        setApkReport({
          fileName: file.name,
          sizeKB: Math.round(file.size / 1024),
          entriesCount: names.length,
          hasManifest,
          hasDex: names.some((n) => n.endsWith('.dex')),
          hasResourcesArsc: names.includes('resources.arsc'),
          abis,
          manifestNotice: hasManifest
            ? 'ملف AndroidManifest.xml داخل حزمة APK يكون بصيغة Binary AXML مضغوطة؛ لتحليله تفصيلياً الصق نص XML المفكوك في تبويب Manifest.'
            : 'لم يُعثر على AndroidManifest.xml في الجذر.',
        });
        onToolUsed('android-apk-studio', 'استوديو Android APK');
      } catch {
        onToast('تعذر قراءة الملف: تأكد أنه أرشيف APK/AAB/ZIP صالح.');
      }
    };

    const adbCommand =
      adbCmdType === 'install'
        ? `adb install -r -d app-release.apk`
        : adbCmdType === 'logcat'
          ? `adb logcat --pid=$(adb shell pidof -s ${adbPackage})`
          : adbCmdType === 'reverse'
            ? `adb reverse tcp:3000 tcp:3000`
            : `adb exec-out screencap -p > screen.png`;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          {[
            { id: 'apk' as const, label: 'محلل حزم APK / Manifest' },
            { id: 'adb' as const, label: 'منشئ أوامر ADB' },
            { id: 'dpi' as const, label: 'حاسبة DP / SP / DPI' },
            { id: 'xml' as const, label: 'منسق XML والموارد' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAndroidTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                androidTab === tab.id ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {androidTab === 'apk' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
              <button
                type="button"
                onClick={() => apkInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
              >
                <FileUp className="w-4 h-4" />
                <span>فحص ملف APK / AAB محلياً</span>
              </button>
              <input ref={apkInputRef} type="file" accept=".apk,.aab,.zip" onChange={handleApkUpload} className="hidden" />
              {apkReport && (
                <div className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 text-xs space-y-1.5">
                  <p className="font-bold text-indigo-600 dark:text-[#8c94ff]">{apkReport.fileName} ({apkReport.sizeKB} KB)</p>
                  <p>إجمالي الملفات داخل الحزمة: <strong>{apkReport.entriesCount}</strong></p>
                  <p>ملفات DEX: <strong>{apkReport.hasDex ? 'موجودة' : 'غير موجودة'}</strong> · resources.arsc: <strong>{apkReport.hasResourcesArsc ? 'موجود' : 'مفقود'}</strong></p>
                  <p>معماريات ABI المكتشفة: <strong dir="ltr">{apkReport.abis.join(', ') || 'لا توجد مكتبات أصلية'}</strong></p>
                  <p className="text-amber-600 dark:text-amber-300 pt-1">{apkReport.manifestNotice}</p>
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2.5">
              <h3 className="text-xs font-bold">مدقق أذونات AndroidManifest.xml النصي</h3>
              <textarea
                dir="ltr"
                rows={6}
                value={manifestXmlText}
                onChange={(e) => setManifestXmlText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
              />
              <div className="text-xs space-y-1">
                <p>الأذونات: <span dir="ltr" className="font-mono text-indigo-500">{manifestAudit.permissions.join(', ') || 'لا توجد'}</span></p>
                <p className={manifestAudit.cleartextAllowed ? 'text-rose-500' : 'text-emerald-500'}>
                  {manifestAudit.cleartextAllowed ? 'تحذير: usesCleartextTraffic="true" يسمح باتصالات HTTP غير مشفرة.' : 'ممتاز: الاتصال النصي غير المشفر معطل.'}
                </p>
              </div>
            </section>
          </div>
        )}

        {androidTab === 'adb' && (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              <select value={adbCmdType} onChange={(e) => setAdbCmdType(e.target.value as typeof adbCmdType)} className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2">
                <option value="install">تثبيت APK (-r -d)</option>
                <option value="logcat">تتبع سجل Logcat للحزمة</option>
                <option value="reverse">عكس منفذ التطوير Reverse 3000</option>
                <option value="screenshot">التقاط شاشة الجهاز</option>
              </select>
              <input dir="ltr" value={adbPackage} onChange={(e) => setAdbPackage(e.target.value)} className="flex-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono" />
              <button
                type="button"
                onClick={() => {
                  copyText(adbCommand);
                  onToolUsed('android-apk-studio', 'أوامر ADB');
                }}
                className="rounded-lg bg-[#8c94ff] px-3.5 py-2 font-bold text-[#111322] cursor-pointer"
              >
                نسخ الأمر
              </button>
            </div>
            <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs">{adbCommand}</pre>
          </section>
        )}

        {androidTab === 'dpi' && (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3 text-xs">
            <div className="flex flex-wrap gap-2 items-center">
              <Smartphone className="w-4 h-4 text-emerald-500" />
              <input type="number" value={dpVal} onChange={(e) => setDpVal(Number(e.target.value) || 0)} className="w-24 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-1.5 font-mono" />
              <select value={dpUnit} onChange={(e) => setDpUnit(e.target.value as 'dp' | 'px' | 'sp')} className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-1.5 font-mono">
                <option value="dp">dp</option>
                <option value="sp">sp</option>
                <option value="px">px</option>
              </select>
              <select value={baseDpi} onChange={(e) => setBaseDpi(Number(e.target.value))} className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-1.5 font-mono">
                <option value={160}>mdpi (160dpi)</option>
                <option value={240}>hdpi (240dpi)</option>
                <option value={320}>xhdpi (320dpi)</option>
                <option value={480}>xxhdpi (480dpi)</option>
              </select>
            </div>
            <div dir="ltr" className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono">
              {densityReport.buckets.map((b) => (
                <div key={b.name} className="rounded-lg bg-slate-50 dark:bg-[#141724] p-2.5 border border-slate-200 dark:border-white/[0.06]">
                  <p className="text-[11px] text-slate-400">{b.name}</p>
                  <p className="font-bold mt-0.5">{b.px} px</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {androidTab === 'xml' && (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2 text-xs">
            <p className="font-bold">قالب Gradle Kotlin DSL + Resource Strings جاهز</p>
            <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs overflow-auto">
              {`android {\n  namespace = "${adbPackage}"\n  compileSdk = 35\n  defaultConfig {\n    applicationId = "${adbPackage}"\n    minSdk = 24\n    targetSdk = 35\n  }\n}`}
            </pre>
          </section>
        )}
      </div>
    );
  }

  if (toolId === 'seo-meta-studio') {
    const metaHtml = `<title>${seoTitle}</title>\n<meta name="description" content="${seoDesc}" />\n<meta property="og:title" content="${seoTitle}" />\n<meta property="og:description" content="${seoDesc}" />\n<meta property="og:url" content="${seoUrl}" />\n<link rel="canonical" href="${seoUrl}" />`;
    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${seoUrl}/</loc><priority>1.0</priority></url>\n  <url><loc>${seoUrl}/devtools</loc><priority>0.9</priority></url>\n</urlset>`;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          {[
            { id: 'meta' as const, label: 'مولد Meta & Open Graph' },
            { id: 'sitemap' as const, label: 'Sitemap XML & Robots.txt' },
            { id: 'audit' as const, label: 'مدقق دلالات HTML وإمكانية الوصول' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSeoTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                seoTab === tab.id ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {seoTab !== 'audit' ? (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="عنوان الصفحة" className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2" />
              <input value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} placeholder="الوصف" className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2" />
              <input dir="ltr" value={seoUrl} onChange={(e) => setSeoUrl(e.target.value)} placeholder="https://example.com" className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono" />
            </div>
            <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs overflow-auto">
              {seoTab === 'meta' ? metaHtml : sitemapXml}
            </pre>
            <button
              type="button"
              onClick={() => {
                copyText(seoTab === 'meta' ? metaHtml : sitemapXml);
                onToolUsed('seo-meta-studio', 'استوديو SEO');
              }}
              className="rounded-lg bg-[#8c94ff] px-3.5 py-2 font-bold text-[#111322] cursor-pointer"
            >
              نسخ المخرجات
            </button>
          </section>
        ) : (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3 text-xs">
            <textarea
              dir="ltr"
              rows={5}
              value={htmlAuditInput}
              onChange={(e) => {
                setHtmlAuditInput(e.target.value);
                onToolUsed('seo-meta-studio', 'تدقيق HTML');
              }}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono outline-none"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {htmlAuditReport.map((item) => (
                <div
                  key={item.check}
                  className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 ${
                    item.passed
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  <span className="font-semibold">{item.check}</span>
                  <span>{item.detail}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (toolId === 'ai-code-studio') {
    const runAiTask = async () => {
      setAiLoading(true);
      setAiError(null);
      try {
        const res = await fetch('/api/devtools/ai', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'TechAtlas',
          },
          body: JSON.stringify({ task: aiTask, language: aiLang, input: aiInput }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAiError(data?.error || 'تعذر تنفيذ الطلب.');
          setAiReply('');
        } else {
          setAiReply(data.reply || '');
          onToolUsed('ai-code-studio', 'مساعد الذكاء الهندسي');
        }
      } catch {
        setAiError('تعذر الاتصال ببوابة الذكاء الاصطناعي.');
      } finally {
        setAiLoading(false);
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Bot className="w-4 h-4 text-fuchsia-500" />
          <select value={aiTask} onChange={(e) => setAiTask(e.target.value as typeof aiTask)} className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-semibold">
            <option value="explain">شرح الكود</option>
            <option value="review">مراجعة الكود وأمنه</option>
            <option value="fix-bug">إصلاح الأخطاء</option>
            <option value="refactor">إعادة هيكلة Refactor</option>
            <option value="unit-tests">توليد اختبارات Unit Tests</option>
            <option value="docs">توليد توثيق Docs</option>
            <option value="regex">توليد Regex من وصف</option>
            <option value="sql">توليد SQL من وصف</option>
            <option value="architecture">مقترح معمارية مشروع</option>
            <option value="prompt">تحسين هندسة الأوامر Prompt</option>
          </select>
          <input value={aiLang} onChange={(e) => setAiLang(e.target.value)} placeholder="TypeScript / Python" className="w-36 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono" />
          <button
            type="button"
            onClick={runAiTask}
            disabled={aiLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-4 py-2 font-bold text-[#111322] cursor-pointer disabled:opacity-60"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>تنفيذ عبر البوابة</span>
          </button>
          {onSendToWorkflow && aiReply && (
            <button
              type="button"
              onClick={() => onSendToWorkflow('markdown', aiReply, 'AI Code Studio')}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/40 px-3 py-2 font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>إرسال لمساحة العمل</span>
            </button>
          )}
        </div>

        <textarea
          dir="ltr"
          rows={7}
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
        />

        {aiError && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}

        {aiReply && (
          <pre className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-4 text-xs whitespace-pre-wrap leading-relaxed">
            {aiReply}
          </pre>
        )}
      </section>
    );
  }

  if (toolId === 'diagram-qa-studio') {
    const nodes = flowNodesText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    const svgHeight = Math.max(120, nodes.length * 76 + 20);
    const svgXml = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="${svgHeight}" viewBox="0 0 380 ${svgHeight}">${nodes
      .map((label, i) => {
        const y = 20 + i * 74;
        const safe = label.replace(/[<>&]/g, '');
        const arrow =
          i < nodes.length - 1
            ? `<line x1="190" y1="${y + 42}" x2="190" y2="${y + 72}" stroke="#8c94ff" stroke-width="2" />`
            : '';
        return `<rect x="40" y="${y}" width="300" height="42" rx="10" fill="#1c2030" stroke="#8c94ff" stroke-width="1.5" /><text x="190" y="${y + 26}" fill="#ffffff" font-size="13" font-family="sans-serif" text-anchor="middle">${safe}</text>${arrow}`;
      })
      .join('')}</svg>`;

    const qaTemplate = `## Test Suite: ${qaFeature}\n\n| ID | الحالة | المدخلات | النتيجة المتوقعة |\n|---|---|---|---|\n| TC-01 | نجاح المسار الطبيعي | بيانات صالحة | HTTP 200 وتوجيه المستخدم |\n| TC-02 | مدخلات ناقصة | حقل فارغ | رسالة تحقق واضحة HTTP 400 |\n| TC-03 | محاولة غير مصرح بها | دون جلسة أو توكن | رفض الطلب HTTP 401/403 |`;

    return (
      <div className="space-y-4">
        <div className="flex gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          <button
            type="button"
            onClick={() => setDiagTab('flow')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              diagTab === 'flow' ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
            }`}
          >
            مولد مخططات Flowchart (SVG)
          </button>
          <button
            type="button"
            onClick={() => setDiagTab('qa')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              diagTab === 'qa' ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
            }`}
          >
            باني حالات اختبار QA
          </button>
        </div>

        {diagTab === 'flow' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2.5">
              <textarea
                rows={7}
                value={flowNodesText}
                onChange={(e) => setFlowNodesText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 text-xs outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  downloadFile(svgXml, 'atlas-flowchart.svg', 'image/svg+xml');
                  onToolUsed('diagram-qa-studio', 'مولد المخططات');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير المخطط SVG</span>
              </button>
            </section>
            <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-[#141724] p-4 flex flex-col items-center justify-center gap-2">
              {nodes.map((n, i) => (
                <div key={i} className="w-full max-w-xs flex flex-col items-center">
                  <div className="w-full rounded-xl border border-[#8c94ff]/60 bg-[#1c2030] px-4 py-2.5 text-center text-xs font-semibold text-white">
                    {n}
                  </div>
                  {i < nodes.length - 1 && <div className="h-5 w-0.5 bg-[#8c94ff]" />}
                </div>
              ))}
            </section>
          </div>
        ) : (
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3 text-xs">
            <input
              value={qaFeature}
              onChange={(e) => setQaFeature(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2"
            />
            <pre className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono overflow-auto whitespace-pre-wrap">
              {qaTemplate}
            </pre>
            <button
              type="button"
              onClick={() => {
                copyText(qaTemplate);
                onToolUsed('diagram-qa-studio', 'حالات اختبار QA');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3.5 py-2 font-bold text-[#111322] cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>نسخ جدول الاختبارات</span>
            </button>
          </section>
        )}
      </div>
    );
  }

  // Default: pixel-art-studio (16x16 grid)
  const paintCell = (idx: number) => {
    setPixels((prev) => {
      const next = [...prev];
      if (pixelTool === 'erase') {
        next[idx] = '';
      } else if (pixelTool === 'fill') {
        next.fill(activeColor);
      } else {
        next[idx] = activeColor;
      }
      return next;
    });
  };

  const exportPixelSvg = () => {
    const rects = pixels
      .map((color, i) => {
        if (!color) return '';
        const x = (i % 16) * 16;
        const y = Math.floor(i / 16) * 16;
        return `<rect x="${x}" y="${y}" width="16" height="16" fill="${color}" />`;
      })
      .filter(Boolean)
      .join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">${rects}</svg>`;
    downloadFile(svg, 'atlas-pixel-sprite.svg', 'image/svg+xml');
    onToolUsed('pixel-art-studio', 'استوديو Pixel Art');
  };

  const exportPixelPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    pixels.forEach((color, i) => {
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect((i % 16) * 16, Math.floor(i / 16) * 16, 16, 16);
    });
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'atlas-pixel-sprite.png';
    link.click();
    onToolUsed('pixel-art-studio', 'استوديو Pixel Art');
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PIXEL_PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setActiveColor(c);
                setPixelTool('draw');
              }}
              className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                activeColor === c && pixelTool === 'draw' ? 'border-amber-400 scale-110' : 'border-slate-300 dark:border-white/20'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`اختيار اللون ${c}`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button type="button" onClick={() => setPixelTool('draw')} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold cursor-pointer ${pixelTool === 'draw' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'}`}>
            <Pencil className="w-3.5 h-3.5" /> رسم
          </button>
          <button type="button" onClick={() => setPixelTool('erase')} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold cursor-pointer ${pixelTool === 'erase' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'}`}>
            <Eraser className="w-3.5 h-3.5" /> ممحاة
          </button>
          <button type="button" onClick={() => setPixelTool('fill')} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold cursor-pointer ${pixelTool === 'fill' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'}`}>
            <PaintBucket className="w-3.5 h-3.5" /> تعبئة
          </button>
          <button type="button" onClick={() => setPixels(Array(256).fill(''))} className="rounded-lg border border-slate-200 dark:border-white/[0.08] px-2.5 py-1.5 font-semibold cursor-pointer">
            مسح اللوحة
          </button>
          <button type="button" onClick={exportPixelSvg} className="rounded-lg bg-[#8c94ff] px-3 py-1.5 font-bold text-[#111322] cursor-pointer">
            تصدير SVG
          </button>
          <button type="button" onClick={exportPixelPng} className="rounded-lg bg-emerald-500 px-3 py-1.5 font-bold text-slate-950 cursor-pointer">
            تصدير PNG
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <div
          className="grid grid-cols-16 gap-px bg-slate-300 dark:bg-white/10 p-1 rounded-xl border border-slate-300 dark:border-white/10"
          style={{ width: 320, height: 320 }}
        >
          {pixels.map((color, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => paintCell(idx)}
              className="w-full h-full cursor-crosshair"
              style={{ backgroundColor: color || 'transparent' }}
              aria-label={`خلية ${idx}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
