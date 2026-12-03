'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Loader2,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import {
  calculateIpv4Subnet,
  csvToSqlInserts,
  executeLocalSqlStatements,
  parseCurlCommand,
  parseUserAgent,
  validateOpenApiSpec,
  type SqlTable,
} from '@/lib/devtools/power-engines';
import type { PowerPanelProps } from './PowerDataCodePanels';

const INITIAL_SQL_TABLES: Record<string, SqlTable> = {
  developers: {
    name: 'developers',
    columns: ['id', 'name', 'role', 'xp'],
    rows: [
      { id: 1, name: 'ثابت', role: 'Architect', xp: 1250 },
      { id: 2, name: 'سارة', role: 'Frontend', xp: 940 },
      { id: 3, name: 'عمر', role: 'Security', xp: 1120 },
    ],
  },
};

const HTTP_STATUS_CODES = [
  { code: 200, text: 'OK', desc: 'نجاح الطلب وإرجاع النتيجة.' },
  { code: 201, text: 'Created', desc: 'تم إنشاء مورد جديد بنجاح.' },
  { code: 204, text: 'No Content', desc: 'تم التنفيذ دون جسم استجابة.' },
  { code: 301, text: 'Moved Permanently', desc: 'إعادة توجيه دائمة لمسار جديد.' },
  { code: 400, text: 'Bad Request', desc: 'مدخلات الطلب غير مكتملة أو غير صالحة.' },
  { code: 401, text: 'Unauthorized', desc: 'يتطلب توثيق أو تسجيل دخول صالح.' },
  { code: 403, text: 'Forbidden', desc: 'صلاحيات الحساب لا تسمح بهذا الإجراء.' },
  { code: 404, text: 'Not Found', desc: 'المورد أو المسار المطلوب غير موجود.' },
  { code: 429, text: 'Too Many Requests', desc: 'تجاوز حد الطلبات Rate Limit.' },
  { code: 500, text: 'Internal Server Error', desc: 'خطأ غير متوقع في الخادم.' },
  { code: 503, text: 'Service Unavailable', desc: 'الخدمة غير متاحة مؤقتاً أو المفتاح غير مهيأ.' },
];

export default function ApiDatabasePanels({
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

  // 1. cURL / OpenAPI / HTTP Reference
  const [apiTab, setApiTab] = useState<'curl' | 'openapi' | 'codes'>('curl');
  const [curlInput, setCurlInput] = useState(
    `curl -X POST https://httpbin.org/post \\\n  -H "Content-Type: application/json" \\\n  -d '{"platform":"TechAtlas","mode":"power"}'`
  );
  const [openApiInput, setOpenApiInput] = useState(`{
  "openapi": "3.0.3",
  "info": { "title": "TechAtlas API", "version": "1.0.0" },
  "paths": {
    "/api/atlas/store": {
      "get": { "summary": "جلب بيانات المستودع والمشاريع" }
    }
  }
}`);

  // 2. Network Subnet CIDR & UA
  const [cidrInput, setCidrInput] = useState('192.168.10.25/24');
  const [uaInput, setUaInput] = useState(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36'
  );

  // 3. SSL & Security Headers Inspector
  const [inspectUrl, setInspectUrl] = useState('https://example.com');
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [inspectResult, setInspectResult] = useState<{
    url: string;
    status: number;
    statusText: string;
    responseMs: number;
    redirectLocation: string | null;
    contentEncoding: string | null;
    serverHeader: string | null;
    tls: {
      subjectCN: string;
      issuerO: string;
      validFrom: string;
      validTo: string;
      daysRemaining: number | null;
      protocol: string | null;
      authorized: boolean;
    } | null;
    securityHeaders: Record<string, string | null>;
    securityScore: { present: number; total: number };
    corsHeaders: { allowOrigin: string | null; allowMethods: string | null; allowHeaders: string | null };
    disclaimer: string;
  } | null>(null);

  // 4. SQL Playground + CSV -> SQL
  const [sqlTab, setSqlTab] = useState<'playground' | 'csv2sql'>('playground');
  const [sqlQuery, setSqlQuery] = useState(
    "SELECT id, name, role, xp FROM developers WHERE xp > 950 ORDER BY xp DESC;\nEXPLAIN SELECT * FROM developers;"
  );
  const [sqlOutput, setSqlOutput] = useState(() =>
    executeLocalSqlStatements(
      "SELECT id, name, role, xp FROM developers WHERE xp > 950 ORDER BY xp DESC;",
      INITIAL_SQL_TABLES
    )
  );
  const [csvTableName, setCsvTableName] = useState('projects');
  const [csvInput, setCsvInput] = useState("id,title,lang\n1,TechAtlas,TypeScript\n2,DevHub,Next.js");

  useEffect(() => {
    if (!workflowInput) return;
    const timer = window.setTimeout(() => {
      if (toolId === 'curl-openapi-studio') {
        if (workflowInput.trim().startsWith('{')) {
          setOpenApiInput(workflowInput);
          setApiTab('openapi');
        } else {
          setCurlInput(workflowInput);
        }
      } else if (toolId === 'ssl-security-headers') {
        if (/^https?:\/\//i.test(workflowInput.trim())) {
          setInspectUrl(workflowInput.trim());
        }
      } else if (toolId === 'sql-playground') {
        if (workflowInput.includes(',') && !workflowInput.trim().toUpperCase().startsWith('SELECT')) {
          setCsvInput(workflowInput);
          setSqlTab('csv2sql');
        } else {
          setSqlQuery(workflowInput);
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [workflowInput, toolId]);

  const parsedCurl = useMemo(() => parseCurlCommand(curlInput), [curlInput]);
  const openApiReport = useMemo(() => validateOpenApiSpec(openApiInput), [openApiInput]);
  const subnetReport = useMemo(() => calculateIpv4Subnet(cidrInput), [cidrInput]);
  const uaReport = useMemo(() => parseUserAgent(uaInput), [uaInput]);
  const generatedSqlFromCsv = useMemo(
    () => csvToSqlInserts(csvInput, csvTableName),
    [csvInput, csvTableName]
  );

  if (toolId === 'curl-openapi-studio') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          {[
            { id: 'curl' as const, label: 'محلل cURL → Fetch / Python' },
            { id: 'openapi' as const, label: 'فاحص OpenAPI / Swagger' },
            { id: 'codes' as const, label: 'دليل رموز HTTP' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setApiTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                apiTab === tab.id
                  ? 'bg-[#8c94ff] text-[#111322] font-bold'
                  : 'bg-slate-100 dark:bg-[#151928] text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {apiTab === 'curl' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold">أمر cURL</h3>
                {onSendToWorkflow && parsedCurl.ok && (
                  <button
                    type="button"
                    onClick={() => {
                      onSendToWorkflow('url', parsedCurl.url, 'cURL Studio');
                      onToolUsed('curl-openapi-studio', 'محول cURL');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/40 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    <span>إرسال الرابط لمساحة العمل</span>
                  </button>
                )}
              </div>
              <textarea
                dir="ltr"
                rows={10}
                value={curlInput}
                onChange={(e) => setCurlInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
              />
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
              {!parsedCurl.ok ? (
                <p className="text-xs text-rose-500">{parsedCurl.error}</p>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">JavaScript fetch()</span>
                    <button
                      type="button"
                      onClick={() => {
                        copyText(parsedCurl.jsFetch);
                        onToolUsed('curl-openapi-studio', 'محول cURL');
                      }}
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ</span>
                    </button>
                  </div>
                  <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-[11px] overflow-auto">
                    {parsedCurl.jsFetch}
                  </pre>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">Python requests</span>
                    <button
                      type="button"
                      onClick={() => copyText(parsedCurl.pythonRequests)}
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ</span>
                    </button>
                  </div>
                  <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-[11px] overflow-auto">
                    {parsedCurl.pythonRequests}
                  </pre>
                </>
              )}
            </section>
          </div>
        )}

        {apiTab === 'openapi' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2">
              <h3 className="text-xs font-bold">مواصفة OpenAPI / Swagger JSON</h3>
              <textarea
                dir="ltr"
                rows={12}
                value={openApiInput}
                onChange={(e) => setOpenApiInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
              />
            </section>
            <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
              {!openApiReport.ok ? (
                <p className="text-xs text-rose-500 font-mono">{openApiReport.error}</p>
              ) : (
                <>
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {openApiReport.title} (v{openApiReport.version})
                    </p>
                    {openApiReport.warnings.map((w, i) => (
                      <p key={i} className="text-amber-600 dark:text-amber-300">• {w}</p>
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    {openApiReport.endpoints.map((ep, idx) => (
                      <div
                        key={idx}
                        dir="ltr"
                        className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-xs"
                      >
                        <span>
                          <strong className="text-indigo-600 dark:text-[#8c94ff] mr-2">{ep.method}</strong>
                          {ep.path}
                        </span>
                        <span className="font-sans text-[11px] text-slate-500">{ep.summary}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {apiTab === 'codes' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {HTTP_STATUS_CODES.map((st) => (
              <div
                key={st.code}
                className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-1"
              >
                <p dir="ltr" className="font-mono text-sm font-bold text-indigo-600 dark:text-[#8c94ff]">
                  {st.code} {st.text}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{st.desc}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    );
  }

  if (toolId === 'network-subnet-calc') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
          <h3 className="text-xs font-bold">حاسبة الشبكات الفرعية IPv4 CIDR</h3>
          <input
            dir="ltr"
            type="text"
            value={cidrInput}
            onChange={(e) => {
              setCidrInput(e.target.value);
              onToolUsed('network-subnet-calc', 'حاسبة CIDR');
            }}
            placeholder="192.168.1.0/24"
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2.5 font-mono text-sm outline-none"
          />
          {!subnetReport.ok ? (
            <p className="text-xs text-rose-500">{subnetReport.error}</p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {[
                { label: 'قناع الشبكة Mask', val: subnetReport.mask },
                { label: 'عنوان الشبكة Network', val: subnetReport.network },
                { label: 'عنوان البث Broadcast', val: subnetReport.broadcast },
                { label: 'أول مضيف', val: subnetReport.firstHost },
                { label: 'آخر مضيف', val: subnetReport.lastHost },
                { label: 'الأجهزة المتاحة', val: String(subnetReport.usableHosts) },
                { label: 'الفئة / النطاق', val: `Class ${subnetReport.ipClass} (${subnetReport.isPrivate ? 'Private' : 'Public'})` },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-slate-50 dark:bg-[#141724] p-2.5 border border-slate-200 dark:border-white/[0.06]"
                >
                  <p className="text-[11px] text-slate-400">{item.label}</p>
                  <p dir="ltr" className="font-mono font-bold mt-0.5">{item.val}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
          <h3 className="text-xs font-bold">محلل User-Agent</h3>
          <textarea
            dir="ltr"
            rows={4}
            value={uaInput}
            onChange={(e) => setUaInput(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
          />
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg bg-slate-50 dark:bg-[#141724] p-3">
              <p className="text-[11px] text-slate-400">المتصفح</p>
              <p dir="ltr" className="font-mono font-bold mt-1">{uaReport.browser}</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-[#141724] p-3">
              <p className="text-[11px] text-slate-400">النظام</p>
              <p dir="ltr" className="font-mono font-bold mt-1">{uaReport.os}</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-[#141724] p-3">
              <p className="text-[11px] text-slate-400">نوع الجهاز</p>
              <p className="font-bold mt-1">{uaReport.device}</p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (toolId === 'ssl-security-headers') {
    const runInspect = async () => {
      setInspectLoading(true);
      setInspectError(null);
      try {
        const res = await fetch('/api/devtools/inspect', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'TechAtlas',
          },
          body: JSON.stringify({ url: inspectUrl }),
        });
        const data = await res.json();
        if (!res.ok) {
          setInspectError(data?.error || 'تعذر فحص الرابط.');
          setInspectResult(null);
        } else {
          setInspectResult(data);
          onToolUsed('ssl-security-headers', 'فاحص SSL والأمان');
        }
      } catch {
        setInspectError('تعذر الاتصال بخدمة الفحص في الخادم.');
      } finally {
        setInspectLoading(false);
      }
    };

    return (
      <div className="space-y-4">
        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              dir="ltr"
              type="url"
              value={inspectUrl}
              onChange={(e) => setInspectUrl(e.target.value)}
              placeholder="https://example.com"
              className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-xs outline-none"
            />
            <button
              type="button"
              onClick={runInspect}
              disabled={inspectLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer disabled:opacity-60"
            >
              {inspectLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
              <span>فحص الشهادة والترويسات</span>
            </button>
          </div>

          {inspectError && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {inspectError}
            </p>
          )}
        </section>

        {inspectResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2 text-xs">
                <h3 className="font-bold text-slate-900 dark:text-white">شهادة TLS / SSL والاتصال</h3>
                <p>الحالة: <strong>{inspectResult.status} {inspectResult.statusText}</strong> ({inspectResult.responseMs} ms)</p>
                {inspectResult.tls ? (
                  <div className="space-y-1 text-slate-600 dark:text-slate-300">
                    <p>النطاق (CN): <strong dir="ltr">{inspectResult.tls.subjectCN}</strong></p>
                    <p>الجهة المُصدرة: <strong>{inspectResult.tls.issuerO}</strong></p>
                    <p>البروتوكول: <strong dir="ltr">{inspectResult.tls.protocol || '-'}</strong></p>
                    <p>تنتهي في: <strong dir="ltr">{inspectResult.tls.validTo}</strong></p>
                    <p>الأيام المتبقية: <strong>{inspectResult.tls.daysRemaining ?? '-'} يوم</strong></p>
                    <p>ترويسة الضغط: <strong dir="ltr">{inspectResult.contentEncoding || 'غير مضغوط'}</strong></p>
                  </div>
                ) : (
                  <p className="text-amber-500">لا تتوفر بيانات TLS (الرابط HTTP أو تعذر قراءة الشهادة).</p>
                )}
              </section>

              <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2 text-xs">
                <h3 className="font-bold text-slate-900 dark:text-white">
                  ترويسات الأمان ({inspectResult.securityScore.present} / {inspectResult.securityScore.total})
                </h3>
                <div className="space-y-1.5 max-h-56 overflow-auto">
                  {Object.entries(inspectResult.securityHeaders).map(([name, value]) => (
                    <div
                      key={name}
                      dir="ltr"
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-[11px]"
                    >
                      <span className="truncate">{name}</span>
                      {value ? (
                        <span className="inline-flex items-center gap-1 text-emerald-500 font-bold shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Present
                        </span>
                      ) : (
                        <span className="text-rose-400 shrink-0">Missing</span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
            <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
              {inspectResult.disclaimer}
            </p>
          </div>
        )}
      </div>
    );
  }

  // Default: sql-playground
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
        <button
          type="button"
          onClick={() => setSqlTab('playground')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            sqlTab === 'playground' ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
          }`}
        >
          تنفيذ SQL التفاعلي المحلي
        </button>
        <button
          type="button"
          onClick={() => setSqlTab('csv2sql')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            sqlTab === 'csv2sql' ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
          }`}
        >
          محول CSV → SQL CREATE & INSERT
        </button>
      </div>

      {sqlTab === 'playground' ? (
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500 dark:text-[#838ba7]">
                جدول جاهز بالذاكرة: <code dir="ltr" className="font-mono text-indigo-500">developers (id, name, role, xp)</code>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const res = executeLocalSqlStatements(sqlQuery, sqlOutput.tables);
                    setSqlOutput(res);
                    if (!res.error) onToolUsed('sql-playground', 'بيئة SQL التفاعلية');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3.5 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>تنفيذ SQL</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const reset = executeLocalSqlStatements('SELECT * FROM developers;', INITIAL_SQL_TABLES);
                    setSqlOutput(reset);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة الجداول</span>
                </button>
              </div>
            </div>
            <textarea
              dir="ltr"
              rows={5}
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
            />
            {sqlOutput.error && (
              <p className="text-xs text-rose-500 font-mono">{sqlOutput.error}</p>
            )}
          </section>

          {sqlOutput.results.map((res, idx) => (
            <section
              key={idx}
              className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <code dir="ltr" className="font-mono text-indigo-600 dark:text-[#8c94ff]">{res.statement}</code>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{res.info}</span>
              </div>
              {res.rows.length > 0 && (
                <div className="overflow-x-auto">
                  <table dir="ltr" className="w-full text-left font-mono text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500">
                        {res.columns.map((c) => (
                          <th key={c} className="py-1.5 px-2">{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {res.rows.map((r, rIdx) => (
                        <tr key={rIdx} className="border-b border-slate-100 dark:border-white/[0.04]">
                          {res.columns.map((c) => (
                            <td key={c} className="py-1.5 px-2">{String(r[c] ?? 'NULL')}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>
      ) : (
        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              dir="ltr"
              type="text"
              value={csvTableName}
              onChange={(e) => setCsvTableName(e.target.value)}
              placeholder="اسم الجدول"
              className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-1.5 font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => copyText(generatedSqlFromCsv)}
              className="rounded-lg bg-[#8c94ff] px-3 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
            >
              نسخ أوامر SQL
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <textarea
              dir="ltr"
              rows={7}
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
            />
            <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs overflow-auto">
              {generatedSqlFromCsv}
            </pre>
          </div>
        </section>
      )}
    </div>
  );
}
