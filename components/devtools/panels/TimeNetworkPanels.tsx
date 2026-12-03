'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  Pause,
  Play,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { evaluateCronExpression } from '@/lib/devtools/engines';
import type { PanelProps } from './DataFormatsPanels';

const DNS_RECORD_TYPES = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME', 'SOA'] as const;

export default function TimeNetworkPanels({ toolId, onToolUsed, onToast }: PanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 23. Unix Timestamp
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [clockPaused, setClockPaused] = useState(false);
  const [tsInput, setTsInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [isoInput, setIsoInput] = useState(() => new Date().toISOString().slice(0, 16));

  // 24. Cron Helper
  const [cronMin, setCronMin] = useState('0');
  const [cronHour, setCronHour] = useState('2');
  const [cronDom, setCronDom] = useState('*');
  const [cronMonth, setCronMonth] = useState('*');
  const [cronDow, setCronDow] = useState('5');

  // 25. URL Parser
  const [urlInput, setUrlInput] = useState(
    'https://api.example.com:8443/v2/projects/search?lang=ar&category=ai&page=1#results'
  );
  const [newParamKey, setNewParamKey] = useState('');
  const [newParamVal, setNewParamVal] = useState('');

  // 26. DNS Lookup
  const [dnsDomain, setDnsDomain] = useState('example.com');
  const [dnsTypes, setDnsTypes] = useState<string[]>(['A', 'AAAA', 'MX', 'TXT', 'NS']);
  const [dnsLoading, setDnsLoading] = useState(false);
  const [dnsError, setDnsError] = useState<string | null>(null);
  const [dnsResult, setDnsResult] = useState<{
    domain: string;
    durationMs: number;
    records: Record<string, unknown[]>;
    errors: Record<string, string>;
  } | null>(null);

  // 27. HTTP Request Tester
  const [httpMethod, setHttpMethod] = useState<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD'>('GET');
  const [httpUrl, setHttpUrl] = useState('https://jsonplaceholder.typicode.com/todos/1');
  const [httpHeadersJson, setHttpHeadersJson] = useState('{\n  "Accept": "application/json"\n}');
  const [httpBody, setHttpBody] = useState('{\n  "title": "TechAtlas Check",\n  "completed": false\n}');
  const [httpLoading, setHttpLoading] = useState(false);
  const [httpError, setHttpError] = useState<string | null>(null);
  const [httpResponse, setHttpResponse] = useState<{
    ok: boolean;
    status: number;
    statusText: string;
    durationMs: number;
    redirectedNotice?: string;
    headers: Record<string, string>;
    body: string;
    truncated?: boolean;
    bytes: number;
  } | null>(null);

  useEffect(() => {
    if (toolId !== 'unix-timestamp' || clockPaused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [toolId, clockPaused]);

  const copyText = async (text: string, key: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onToast('تم النسخ إلى الحافظة.');
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      onToast('تعذر النسخ التلقائي.');
    }
  };

  // Unix Timestamp parsing
  const parsedUnix = useMemo(() => {
    const raw = tsInput.trim();
    if (!raw || !/^-?\d+$/.test(raw)) {
      return { valid: false, error: 'أدخل رقماً صحيحاً بالثواني أو المللي ثانية.' };
    }
    const num = Number(raw);
    const isMs = Math.abs(num) >= 1e12;
    const date = new Date(isMs ? num : num * 1000);
    if (Number.isNaN(date.getTime())) {
      return { valid: false, error: 'الطابع الزمني خارج النطاق الصالح.' };
    }
    return {
      valid: true,
      unit: isMs ? 'مللي ثانية (ms)' : 'ثانية (s)',
      utc: date.toUTCString(),
      iso: date.toISOString(),
      local: date.toLocaleString('ar-SA', { dateStyle: 'full', timeStyle: 'medium' }),
    };
  }, [tsInput]);

  const isoToUnix = useMemo(() => {
    const d = new Date(isoInput);
    if (Number.isNaN(d.getTime())) return null;
    return {
      seconds: Math.floor(d.getTime() / 1000),
      millis: d.getTime(),
      utc: d.toUTCString(),
    };
  }, [isoInput]);

  // Cron evaluation
  const cronExpr = `${cronMin.trim() || '*'} ${cronHour.trim() || '*'} ${cronDom.trim() || '*'} ${cronMonth.trim() || '*'} ${cronDow.trim() || '*'}`;
  const cronEval = useMemo(() => evaluateCronExpression(cronExpr), [cronExpr]);

  // URL Parser
  const parsedUrl = useMemo(() => {
    try {
      const u = new URL(urlInput.trim());
      return {
        valid: true as const,
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port || '(افتراضي)',
        pathname: u.pathname,
        hash: u.hash || '(لا يوجد)',
        origin: u.origin,
        params: Array.from(u.searchParams.entries()),
        urlObj: u,
      };
    } catch {
      return {
        valid: false as const,
        error: 'صيغة الرابط غير صالحة (تأكد من البروتوكول مثل https://).',
      };
    }
  }, [urlInput]);

  const updateQueryParam = (index: number, nextVal: string) => {
    if (!parsedUrl.valid) return;
    const u = new URL(parsedUrl.urlObj.toString());
    const entries = Array.from(u.searchParams.entries());
    const targetKey = entries[index]?.[0];
    if (!targetKey) return;
    u.searchParams.delete(targetKey);
    entries.forEach(([k, v], idx) => {
      if (idx === index) u.searchParams.append(k, nextVal);
      else if (k === targetKey) u.searchParams.append(k, v);
    });
    setUrlInput(u.toString());
  };

  const removeQueryParam = (key: string) => {
    if (!parsedUrl.valid) return;
    const u = new URL(parsedUrl.urlObj.toString());
    u.searchParams.delete(key);
    setUrlInput(u.toString());
  };

  const addQueryParam = () => {
    if (!parsedUrl.valid || !newParamKey.trim()) return;
    const u = new URL(parsedUrl.urlObj.toString());
    u.searchParams.set(newParamKey.trim(), newParamVal);
    setUrlInput(u.toString());
    setNewParamKey('');
    setNewParamVal('');
    onToolUsed('url-parser', 'محلل الروابط URL');
  };

  // DNS Lookup API call
  const runDnsLookup = async () => {
    setDnsLoading(true);
    setDnsError(null);
    try {
      const res = await fetch('/api/devtools/dns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'TechAtlas',
        },
        body: JSON.stringify({ domain: dnsDomain, recordTypes: dnsTypes }),
      });
      const data = (await res.json()) as {
        error?: string;
        domain?: string;
        durationMs?: number;
        records?: Record<string, unknown[]>;
        errors?: Record<string, string>;
      };
      if (!res.ok) {
        setDnsError(data.error || 'تعذر تنفيذ استعلام DNS.');
        setDnsResult(null);
      } else {
        setDnsResult({
          domain: data.domain || dnsDomain,
          durationMs: data.durationMs || 0,
          records: data.records || {},
          errors: data.errors || {},
        });
        onToolUsed('dns-lookup', 'فاحص سجلات DNS');
      }
    } catch {
      setDnsError('تعذر الاتصال بالخادم لتنفيذ فحص DNS.');
    } finally {
      setDnsLoading(false);
    }
  };

  // HTTP Tester API call
  const runHttpTest = async () => {
    setHttpLoading(true);
    setHttpError(null);
    let parsedHeaders: Record<string, string> = {};
    if (httpHeadersJson.trim()) {
      try {
        const obj = JSON.parse(httpHeadersJson) as unknown;
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
          setHttpError('ترويسات الطلب يجب أن تكون بصيغة كائن JSON صالح.');
          setHttpLoading(false);
          return;
        }
        parsedHeaders = Object.fromEntries(
          Object.entries(obj as Record<string, unknown>).map(([k, v]) => [k, String(v)])
        );
      } catch {
        setHttpError('صيغة JSON في حقل الترويسات (Headers) غير صالحة.');
        setHttpLoading(false);
        return;
      }
    }

    try {
      const res = await fetch('/api/devtools/http', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'TechAtlas',
        },
        body: JSON.stringify({
          method: httpMethod,
          url: httpUrl,
          headers: parsedHeaders,
          body: httpBody,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        ok?: boolean;
        status?: number;
        statusText?: string;
        durationMs?: number;
        redirectedNotice?: string;
        headers?: Record<string, string>;
        body?: string;
        truncated?: boolean;
        bytes?: number;
      };
      if (!res.ok && typeof data.status !== 'number') {
        setHttpError(data.error || 'تعذر تنفيذ الطلب.');
        setHttpResponse(null);
      } else {
        setHttpResponse({
          ok: Boolean(data.ok),
          status: data.status ?? res.status,
          statusText: data.statusText || '',
          durationMs: data.durationMs || 0,
          redirectedNotice: data.redirectedNotice,
          headers: data.headers || {},
          body: data.body || '',
          truncated: data.truncated,
          bytes: data.bytes || 0,
        });
        onToolUsed('http-tester', 'مختبر طلبات HTTP');
      }
    } catch {
      setHttpError('تعذر الاتصال بخادم الفحص الوسيط.');
    } finally {
      setHttpLoading(false);
    }
  };

  if (toolId === 'unix-timestamp') {
    const nowSec = Math.floor(nowMs / 1000);
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-[#838ba7]">الوقت الحالي (Unix Seconds)</p>
            <p dir="ltr" className="font-mono text-2xl font-bold text-indigo-600 dark:text-[#8c94ff] tabular-nums mt-0.5">
              {nowSec}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setClockPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {clockPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{clockPaused ? 'استئناف' : 'إيقاف مؤقت'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTsInput(String(nowSec));
                onToolUsed('unix-timestamp', 'محول الطابع الزمني Unix');
              }}
              className="rounded-lg bg-[#8c94ff] px-3 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
            >
              استخدام الوقت الحالي
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-3 rounded-xl border border-slate-200 dark:border-white/[0.06] p-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              تحويل من Unix Timestamp إلى تاريخ
            </h3>
            <input
              type="text"
              dir="ltr"
              value={tsInput}
              onChange={(e) => setTsInput(e.target.value)}
              placeholder="1735000000"
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
            />
            {!parsedUnix.valid ? (
              <p className="text-xs text-rose-500">{parsedUnix.error}</p>
            ) : (
              <div className="space-y-1.5 text-xs">
                <p className="text-slate-500 dark:text-slate-400">الوحدة المكتشفة: {parsedUnix.unit}</p>
                <p className="text-slate-800 dark:text-slate-200">
                  <strong>المحلي:</strong> {parsedUnix.local}
                </p>
                <p dir="ltr" className="font-mono text-slate-600 dark:text-slate-300">
                  <strong>ISO:</strong> {parsedUnix.iso}
                </p>
                <p dir="ltr" className="font-mono text-slate-600 dark:text-slate-300">
                  <strong>UTC:</strong> {parsedUnix.utc}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 dark:border-white/[0.06] p-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              تحويل من تاريخ ووقت إلى Unix Timestamp
            </h3>
            <input
              type="datetime-local"
              dir="ltr"
              value={isoInput}
              onChange={(e) => {
                setIsoInput(e.target.value);
                onToolUsed('unix-timestamp', 'محول الطابع الزمني Unix');
              }}
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white outline-none"
            />
            {isoToUnix && (
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-[#141724] px-3 py-2">
                  <span>بالثواني (s): <strong dir="ltr" className="font-mono">{isoToUnix.seconds}</strong></span>
                  <button
                    type="button"
                    onClick={() => void copyText(String(isoToUnix.seconds), 'unix-s')}
                    className="text-indigo-600 dark:text-[#8c94ff] font-semibold cursor-pointer"
                  >
                    {copiedKey === 'unix-s' ? 'تم' : 'نسخ'}
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-[#141724] px-3 py-2">
                  <span>بالمللي ثانية (ms): <strong dir="ltr" className="font-mono">{isoToUnix.millis}</strong></span>
                  <button
                    type="button"
                    onClick={() => void copyText(String(isoToUnix.millis), 'unix-ms')}
                    className="text-indigo-600 dark:text-[#8c94ff] font-semibold cursor-pointer"
                  >
                    {copiedKey === 'unix-ms' ? 'تم' : 'نسخ'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (toolId === 'cron-helper') {
    const presets: Array<{ label: string; values: [string, string, string, string, string] }> = [
      { label: 'كل 5 دقائق', values: ['*/5', '*', '*', '*', '*'] },
      { label: 'كل ساعة', values: ['0', '*', '*', '*', '*'] },
      { label: 'يومياً 2:00 ص', values: ['0', '2', '*', '*', '*'] },
      { label: 'أيام العمل 9:00 ص', values: ['0', '9', '*', '*', '1-5'] },
      { label: 'أول كل شهر', values: ['0', '0', '1', '*', '*'] },
    ];

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setCronMin(p.values[0]);
                  setCronHour(p.values[1]);
                  setCronDom(p.values[2]);
                  setCronMonth(p.values[3]);
                  setCronDow(p.values[4]);
                  onToolUsed('cron-helper', 'مجدول Cron');
                }}
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void copyText(cronExpr, 'cron')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3.5 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
          >
            {copiedKey === 'cron' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>نسخ التعبير</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3" dir="ltr">
          {[
            { label: 'Minute (0-59)', val: cronMin, set: setCronMin },
            { label: 'Hour (0-23)', val: cronHour, set: setCronHour },
            { label: 'Day (1-31)', val: cronDom, set: setCronDom },
            { label: 'Month (1-12)', val: cronMonth, set: setCronMonth },
            { label: 'Weekday (0-6)', val: cronDow, set: setCronDow },
          ].map((f) => (
            <label key={f.label} className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {f.label}
              </span>
              <input
                type="text"
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-center font-mono text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
              />
            </label>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <code dir="ltr" className="font-mono text-base font-bold text-indigo-600 dark:text-[#8c94ff]">
              {cronExpr}
            </code>
          </div>
          {!cronEval.valid ? (
            <p className="text-xs text-rose-500">{cronEval.error}</p>
          ) : (
            <>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {cronEval.summary}
              </p>
              <div className="pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                  أقرب 5 مواعيد تشغيل قادمة:
                </p>
                {cronEval.nextRuns.length === 0 ? (
                  <p className="text-xs text-slate-500">لا يوجد تشغيل قريب خلال 40 يوماً القادمة.</p>
                ) : (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                    {cronEval.nextRuns.map((run, idx) => (
                      <li key={idx} className="rounded-lg bg-white dark:bg-[#1c2030] px-2.5 py-1.5 border border-slate-200 dark:border-white/[0.05]">
                        {idx + 1}. {run}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    );
  }

  if (toolId === 'url-parser') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            dir="ltr"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/path?key=value"
            className="flex-1 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <button
            type="button"
            onClick={() => void copyText(urlInput, 'url-full')}
            className="rounded-xl bg-[#8c94ff] px-3.5 py-2.5 text-xs font-bold text-[#111322] cursor-pointer shrink-0"
          >
            {copiedKey === 'url-full' ? 'تم النسخ' : 'نسخ الرابط'}
          </button>
        </div>

        {!parsedUrl.valid ? (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{parsedUrl.error}</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {[
                { label: 'البروتوكول (Protocol)', value: parsedUrl.protocol },
                { label: 'المضيف (Hostname)', value: parsedUrl.hostname },
                { label: 'المنفذ (Port)', value: parsedUrl.port },
                { label: 'المسار (Pathname)', value: parsedUrl.pathname },
                { label: 'الأصل (Origin)', value: parsedUrl.origin },
                { label: 'المرساة (Hash)', value: parsedUrl.hash },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-2.5"
                >
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">{row.label}</span>
                  <code dir="ltr" className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 break-all">
                    {row.value}
                  </code>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                معاملات الاستعلام (Query Parameters — قابلة للتعديل المباشر)
              </h3>
              {parsedUrl.params.length === 0 ? (
                <p className="text-xs text-slate-500">لا توجد معاملات استعلام حالياً.</p>
              ) : (
                <div className="space-y-2">
                  {parsedUrl.params.map(([k, v], idx) => (
                    <div key={`${k}-${idx}`} className="flex items-center gap-2" dir="ltr">
                      <span className="w-36 truncate rounded-lg bg-slate-100 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-xs font-semibold text-indigo-600 dark:text-[#8c94ff]">
                        {k}
                      </span>
                      <input
                        type="text"
                        value={v}
                        onChange={(e) => updateQueryParam(idx, e.target.value)}
                        className="flex-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeQueryParam(k)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                        title="حذف المعامل"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2" dir="ltr">
                <input
                  type="text"
                  value={newParamKey}
                  onChange={(e) => setNewParamKey(e.target.value)}
                  placeholder="key"
                  className="w-36 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white outline-none"
                />
                <input
                  type="text"
                  value={newParamVal}
                  onChange={(e) => setNewParamVal(e.target.value)}
                  placeholder="value"
                  className="flex-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white outline-none"
                />
                <button
                  type="button"
                  onClick={addQueryParam}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] px-3 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة معامل</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  if (toolId === 'dns-lookup') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex items-center gap-2 rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-700 dark:text-indigo-200">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            يعمل الفاحص عبر واجهة خلفية محمية تمنع استعلامات النطاقات المحلية وعناوين الشبكات الداخلية.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            dir="ltr"
            value={dnsDomain}
            onChange={(e) => setDnsDomain(e.target.value)}
            placeholder="example.com"
            className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3.5 py-2 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <button
            type="button"
            disabled={dnsLoading}
            onClick={() => void runDnsLookup()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer disabled:opacity-60"
          >
            {dnsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>فحص سجلات DNS</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {DNS_RECORD_TYPES.map((type) => {
            const checked = dnsTypes.includes(type);
            return (
              <label key={type} className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setDnsTypes((prev) =>
                      checked ? prev.filter((t) => t !== type) : [...prev, type]
                    )
                  }
                />
                <span className="font-mono font-semibold">{type}</span>
              </label>
            );
          })}
        </div>

        {dnsError && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{dnsError}</span>
          </div>
        )}

        {dnsResult && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              النتائج للنطاق <strong dir="ltr">{dnsResult.domain}</strong> خلال {dnsResult.durationMs} مللي ثانية
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(dnsResult.records).map(([type, items]) => (
                <div
                  key={type}
                  className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span dir="ltr" className="font-mono font-bold text-indigo-600 dark:text-[#8c94ff]">
                      {type}
                    </span>
                    <span className="text-[11px] text-slate-400">{items.length} سجل</span>
                  </div>
                  {items.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      {dnsResult.errors[type] || 'لا توجد سجلات من هذا النوع.'}
                    </p>
                  ) : (
                    <ul dir="ltr" className="space-y-1 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                      {items.map((item, idx) => (
                        <li key={idx} className="break-all">
                          {typeof item === 'string' ? item : JSON.stringify(item)}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  // 27. HTTP Request Tester
  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
      <div className="flex items-center gap-2 rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-700 dark:text-indigo-200">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>
          يعمل المختبر عبر خادم وسيط محمي يمنع الوصول لعناوين الشبكة المحلية (SSRF) أو استخدام أسرار الخادم أو تمرير الكوكيز.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2" dir="ltr">
        <select
          value={httpMethod}
          onChange={(e) => setHttpMethod(e.target.value as typeof httpMethod)}
          className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-xs font-bold text-indigo-600 dark:text-[#8c94ff] outline-none"
        >
          {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'].map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="url"
          value={httpUrl}
          onChange={(e) => setHttpUrl(e.target.value)}
          placeholder="https://api.example.com/resource"
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3.5 py-2 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
        />

        <button
          type="button"
          disabled={httpLoading}
          onClick={() => void runHttpTest()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer disabled:opacity-60"
        >
          {httpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          <span>إرسال الطلب</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            الترويسات (Headers JSON)
          </label>
          <textarea
            rows={5}
            dir="ltr"
            value={httpHeadersJson}
            onChange={(e) => setHttpHeadersJson(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            جسم الطلب (Body — لـ POST/PUT/PATCH)
          </label>
          <textarea
            rows={5}
            dir="ltr"
            disabled={httpMethod === 'GET' || httpMethod === 'HEAD'}
            value={httpBody}
            onChange={(e) => setHttpBody(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff] disabled:opacity-50"
          />
        </div>
      </div>

      {httpError && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{httpError}</span>
        </div>
      )}

      {httpResponse && (
        <div className="space-y-3 border-t border-slate-200 dark:border-white/[0.06] pt-4">
          <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
            <span
              className={`font-bold ${
                httpResponse.status >= 200 && httpResponse.status < 300
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              الحالة: {httpResponse.status} {httpResponse.statusText}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400">الزمن: {httpResponse.durationMs} ms</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400">الحجم: {httpResponse.bytes} bytes</span>
            {httpResponse.truncated && (
              <span className="text-amber-600 dark:text-amber-400">(تم اقتصاص الاستجابة عند 512KB)</span>
            )}
          </div>

          {httpResponse.redirectedNotice && (
            <p className="text-xs text-amber-600 dark:text-amber-300">{httpResponse.redirectedNotice}</p>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  جسم الاستجابة (Response Body)
                </span>
                <button
                  type="button"
                  onClick={() => void copyText(httpResponse.body, 'http-body')}
                  className="text-[11px] font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                >
                  {copiedKey === 'http-body' ? 'تم' : 'نسخ'}
                </button>
              </div>
              <pre
                dir="ltr"
                className="max-h-72 overflow-auto rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300"
              >
                {httpResponse.body || '(استجابة فارغة)'}
              </pre>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                ترويسات الاستجابة (Response Headers)
              </span>
              <pre
                dir="ltr"
                className="max-h-72 overflow-auto rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-700 dark:text-slate-300"
              >
                {JSON.stringify(httpResponse.headers, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
