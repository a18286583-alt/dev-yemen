'use client';

import { useState } from 'react';
import { AlertCircle, Check, Copy, Download, Trash2 } from 'lucide-react';
import {
  convertJsonToCsv,
  convertJsonToTypeScript,
  convertJsonToYamlOrXml,
  formatJson,
  formatSqlQuery,
  formatXmlCode,
  parseCsvToJson,
} from '@/lib/devtools/engines';
import type { DevToolId } from '@/lib/devtools/types';

export interface PanelProps {
  toolId: DevToolId;
  onToolUsed: (toolId: string, label: string) => void;
  onToast: (msg: string) => void;
}

const SAMPLE_JSON = `{
  "platform": "أطلس التقنية",
  "version": "3.0.0",
  "active": true,
  "maintainers": [
    { "name": "ثابت", "role": "Owner" }
  ],
  "limits": { "maxFileMB": 25, "offlineReady": true }
}`;

export default function DataFormatsPanels({ toolId, onToolUsed, onToast }: PanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 1. JSON Formatter
  const [jsonIn, setJsonIn] = useState(SAMPLE_JSON);
  const [jsonOut, setJsonOut] = useState('');
  const [jsonErr, setJsonErr] = useState<string | null>(null);
  const [jsonStats, setJsonStats] = useState<{ keys: number; depth: number; bytes: number } | null>(null);

  // 2. JSON -> YAML / XML
  const [yxIn, setYxIn] = useState(SAMPLE_JSON);
  const [yxMode, setYxMode] = useState<'yaml' | 'xml'>('yaml');
  const [yxRoot, setYxRoot] = useState('techatlas');
  const [yxOut, setYxOut] = useState('');
  const [yxErr, setYxErr] = useState<string | null>(null);

  // 3. JSON -> TS
  const [tsIn, setTsIn] = useState(SAMPLE_JSON);
  const [tsRootName, setTsRootName] = useState('AtlasConfig');
  const [tsOut, setTsOut] = useState('');
  const [tsErr, setTsErr] = useState<string | null>(null);

  // 4. CSV -> JSON
  const [csvIn, setCsvIn] = useState(
    'id,name,category,status\n1,منسق JSON,Data,Active\n2,مختبر Regex,Text,Active\n3,"أداة, مخصصة",Web,Beta'
  );
  const [csvDelim, setCsvDelim] = useState(',');
  const [csvHeader, setCsvHeader] = useState(true);
  const [csvOut, setCsvOut] = useState('');
  const [csvErr, setCsvErr] = useState<string | null>(null);

  // 5. JSON -> CSV
  const [j2cIn, setJ2cIn] = useState(
    '[\n  { "id": 1, "tool": "JSON Formatter", "mode": "Local" },\n  { "id": 2, "tool": "DNS Lookup", "mode": "Proxy" }\n]'
  );
  const [j2cDelim, setJ2cDelim] = useState(',');
  const [j2cOut, setJ2cOut] = useState('');
  const [j2cErr, setJ2cErr] = useState<string | null>(null);

  // 6. XML Formatter
  const [xmlIn, setXmlIn] = useState(
    '<?xml version="1.0" encoding="UTF-8"?><catalog><tool id="1"><name>JSON Formatter</name><local>true</local></tool></catalog>'
  );
  const [xmlOut, setXmlOut] = useState('');
  const [xmlErr, setXmlErr] = useState<string | null>(null);

  // 7. SQL Formatter
  const [sqlIn, setSqlIn] = useState(
    'select u.id, u.name, count(p.id) as total_projects from users u left join projects p on p.owner_id = u.id where u.active = 1 and p.visibility = "public" group by u.id order by total_projects desc limit 10'
  );
  const [sqlOut, setSqlOut] = useState('');

  const copy = async (text: string, key: string) => {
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

  const downloadText = (content: string, filename: string, withBom = false) => {
    if (!content) return;
    const blob = new Blob([withBom ? '\uFEFF' + content : content], {
      type: 'text/plain;charset=utf-8',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  if (toolId === 'json-formatter') {
    const run = (mode: 'pretty' | 'minify' | 'sort') => {
      const res = formatJson(jsonIn, mode);
      if (res.ok) {
        setJsonOut(res.output);
        setJsonErr(null);
        setJsonStats(res.stats || null);
        onToolUsed('json-formatter', 'منسق وفاحص JSON');
      } else {
        setJsonOut('');
        setJsonStats(null);
        setJsonErr(res.error || 'خطأ في JSON');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => run('pretty')}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              تنسيق وفحص
            </button>
            <button
              type="button"
              onClick={() => run('minify')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              ضغط (Minify)
            </button>
            <button
              type="button"
              onClick={() => run('sort')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              ترتيب المفاتيح A-Z
            </button>
            <button
              type="button"
              onClick={() => {
                setJsonIn(SAMPLE_JSON);
                setJsonErr(null);
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-2 text-xs text-slate-500 cursor-pointer"
            >
              مثال
            </button>
            <button
              type="button"
              onClick={() => {
                setJsonIn('');
                setJsonOut('');
                setJsonErr(null);
                setJsonStats(null);
              }}
              className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer"
              aria-label="مسح"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {jsonStats && (
            <div className="text-xs text-slate-500 dark:text-[#838ba7] tabular-nums">
              المفاتيح: <strong>{jsonStats.keys}</strong> · العمق: <strong>{jsonStats.depth}</strong> · الحجم:{' '}
              <strong>{jsonStats.bytes}</strong> بايت
            </div>
          )}
        </div>

        {jsonErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span dir="ltr" className="font-mono">{jsonErr}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={13}
            dir="ltr"
            value={jsonIn}
            onChange={(e) => setJsonIn(e.target.value)}
            placeholder='{"key": "value"}'
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-[#8c94ff]"
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">النتيجة</span>
              {jsonOut && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void copy(jsonOut, 'json-copy')}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                  >
                    {copiedKey === 'json-copy' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>نسخ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadText(jsonOut, 'formatted.json')}
                    className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل</span>
                  </button>
                </div>
              )}
            </div>
            <textarea
              rows={12}
              dir="ltr"
              readOnly
              value={jsonOut}
              placeholder="اضغط «تنسيق وفحص» لعرض النتيجة..."
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
            />
          </div>
        </div>
      </section>
    );
  }

  if (toolId === 'json-yaml-xml') {
    const convert = (mode: 'yaml' | 'xml' = yxMode) => {
      setYxMode(mode);
      const res = convertJsonToYamlOrXml(yxIn, mode, yxRoot);
      if (res.ok) {
        setYxOut(res.output);
        setYxErr(null);
        onToolUsed('json-yaml-xml', `محول JSON إلى ${mode.toUpperCase()}`);
      } else {
        setYxOut('');
        setYxErr(res.error || 'صيغة JSON غير صالحة');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => convert('yaml')}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer ${
                yxMode === 'yaml'
                  ? 'bg-[#8c94ff] text-[#111322]'
                  : 'border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] text-slate-700 dark:text-slate-200'
              }`}
            >
              تحويل إلى YAML
            </button>
            <button
              type="button"
              onClick={() => convert('xml')}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer ${
                yxMode === 'xml'
                  ? 'bg-[#8c94ff] text-[#111322]'
                  : 'border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] text-slate-700 dark:text-slate-200'
              }`}
            >
              تحويل إلى XML
            </button>
          </div>
          {yxMode === 'xml' && (
            <label className="flex items-center gap-2 text-xs text-slate-500">
              <span>الوسم الجذري:</span>
              <input
                type="text"
                dir="ltr"
                value={yxRoot}
                onChange={(e) => setYxRoot(e.target.value)}
                className="w-28 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1 font-mono text-xs text-slate-900 dark:text-white"
              />
            </label>
          )}
        </div>

        {yxErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span dir="ltr" className="font-mono">{yxErr}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={12}
            dir="ltr"
            value={yxIn}
            onChange={(e) => setYxIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">الناتج ({yxMode.toUpperCase()})</span>
              {yxOut && (
                <button
                  type="button"
                  onClick={() => void copy(yxOut, 'yx-copy')}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedKey === 'yx-copy' ? 'تم النسخ' : 'نسخ'}</span>
                </button>
              )}
            </div>
            <textarea
              rows={11}
              dir="ltr"
              readOnly
              value={yxOut}
              placeholder="اختر YAML أو XML للتحويل الفوري..."
              className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
            />
          </div>
        </div>
      </section>
    );
  }

  if (toolId === 'json-to-ts') {
    const generateTs = () => {
      const res = convertJsonToTypeScript(tsIn, tsRootName);
      if (res.ok) {
        setTsOut(res.output);
        setTsErr(null);
        onToolUsed('json-to-ts', 'توليد واجهات TypeScript');
      } else {
        setTsOut('');
        setTsErr(res.error || 'تعذر التحويل');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-xs text-slate-500">
              <span>اسم الواجهة الرئيسية:</span>
              <input
                type="text"
                dir="ltr"
                value={tsRootName}
                onChange={(e) => setTsRootName(e.target.value)}
                className="w-40 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
              />
            </label>
            <button
              type="button"
              onClick={generateTs}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              توليد TypeScript
            </button>
          </div>
          {tsOut && (
            <button
              type="button"
              onClick={() => void copy(tsOut, 'ts-copy')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'ts-copy' ? 'تم النسخ' : 'نسخ الواجهات'}</span>
            </button>
          )}
        </div>

        {tsErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span dir="ltr" className="font-mono">{tsErr}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={12}
            dir="ltr"
            value={tsIn}
            onChange={(e) => setTsIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <textarea
            rows={12}
            dir="ltr"
            readOnly
            value={tsOut}
            placeholder="export interface AtlasConfig { ... }"
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-sky-700 dark:text-sky-300 outline-none"
          />
        </div>
      </section>
    );
  }

  if (toolId === 'csv-to-json') {
    const convertCsv = () => {
      const res = parseCsvToJson(csvIn, csvDelim === '\\t' ? '\t' : csvDelim, csvHeader);
      if (res.ok) {
        setCsvOut(res.output);
        setCsvErr(null);
        onToolUsed('csv-to-json', 'محول CSV إلى JSON');
      } else {
        setCsvOut('');
        setCsvErr(res.error || 'خطأ في CSV');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5 text-slate-500">
              <span>الفاصل:</span>
              <select
                value={csvDelim}
                onChange={(e) => setCsvDelim(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 text-slate-900 dark:text-white"
              >
                <option value=",">فاصلة (,)</option>
                <option value=";">فاصلة منقوطة (;)</option>
                <option value="\t">Tab</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={csvHeader}
                onChange={(e) => setCsvHeader(e.target.checked)}
                className="accent-[#8c94ff]"
              />
              <span>الصف الأول عناوين</span>
            </label>
            <button
              type="button"
              onClick={convertCsv}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 font-bold text-[#111322] cursor-pointer"
            >
              تحويل إلى JSON
            </button>
          </div>
          {csvOut && (
            <button
              type="button"
              onClick={() => void copy(csvOut, 'csv2json-copy')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'csv2json-copy' ? 'تم النسخ' : 'نسخ JSON'}</span>
            </button>
          )}
        </div>

        {csvErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{csvErr}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={11}
            dir="ltr"
            value={csvIn}
            onChange={(e) => setCsvIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <textarea
            rows={11}
            dir="ltr"
            readOnly
            value={csvOut}
            placeholder="ستظهر مصفوفة JSON هنا..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
          />
        </div>
      </section>
    );
  }

  if (toolId === 'json-to-csv') {
    const convertJ2C = () => {
      const res = convertJsonToCsv(j2cIn, j2cDelim === '\\t' ? '\t' : j2cDelim);
      if (res.ok) {
        setJ2cOut(res.output);
        setJ2cErr(null);
        onToolUsed('json-to-csv', 'محول JSON إلى CSV');
      } else {
        setJ2cOut('');
        setJ2cErr(res.error || 'خطأ في JSON');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-xs">
            <select
              value={j2cDelim}
              onChange={(e) => setJ2cDelim(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 text-slate-900 dark:text-white"
            >
              <option value=",">فاصلة (,)</option>
              <option value=";">فاصلة منقوطة (;)</option>
              <option value="\t">Tab</option>
            </select>
            <button
              type="button"
              onClick={convertJ2C}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 font-bold text-[#111322] cursor-pointer"
            >
              تحويل إلى CSV
            </button>
          </div>
          {j2cOut && (
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => void copy(j2cOut, 'j2c-copy')}
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedKey === 'j2c-copy' ? 'تم النسخ' : 'نسخ'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadText(j2cOut, 'export.csv', true)}
                className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل Excel CSV</span>
              </button>
            </div>
          )}
        </div>

        {j2cErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{j2cErr}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={11}
            dir="ltr"
            value={j2cIn}
            onChange={(e) => setJ2cIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <textarea
            rows={11}
            dir="ltr"
            readOnly
            value={j2cOut}
            placeholder="سيظهر ملف CSV هنا..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
          />
        </div>
      </section>
    );
  }

  if (toolId === 'xml-formatter') {
    const runXml = (mode: 'pretty' | 'minify') => {
      const res = formatXmlCode(xmlIn, mode);
      if (res.ok) {
        setXmlOut(res.output);
        setXmlErr(null);
        onToolUsed('xml-formatter', 'منسق وفاحص XML');
      } else {
        setXmlOut('');
        setXmlErr(res.error || 'خطأ XML');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => runXml('pretty')}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              فحص وتنسيق XML
            </button>
            <button
              type="button"
              onClick={() => runXml('minify')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              ضغط XML
            </button>
          </div>
          {xmlOut && (
            <button
              type="button"
              onClick={() => void copy(xmlOut, 'xml-copy')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'xml-copy' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          )}
        </div>

        {xmlErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-mono">{xmlErr}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={11}
            dir="ltr"
            value={xmlIn}
            onChange={(e) => setXmlIn(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          <textarea
            rows={11}
            dir="ltr"
            readOnly
            value={xmlOut}
            placeholder="ستظهر شجرة XML المنسقة هنا..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
          />
        </div>
      </section>
    );
  }

  // sql-formatter
  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSqlOut(formatSqlQuery(sqlIn, 'pretty'));
              onToolUsed('sql-formatter', 'منسق SQL');
            }}
            className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
          >
            تنسيق الاستعلام
          </button>
          <button
            type="button"
            onClick={() => {
              setSqlOut(formatSqlQuery(sqlIn, 'minify'));
              onToolUsed('sql-formatter', 'ضغط SQL');
            }}
            className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            سطر واحد
          </button>
        </div>
        {(sqlOut || sqlIn) && (
          <button
            type="button"
            onClick={() => void copy(sqlOut || formatSqlQuery(sqlIn, 'pretty'), 'sql-copy')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedKey === 'sql-copy' ? 'تم النسخ' : 'نسخ SQL'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          rows={10}
          dir="ltr"
          value={sqlIn}
          onChange={(e) => setSqlIn(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
        />
        <textarea
          rows={10}
          dir="ltr"
          readOnly
          value={sqlOut || formatSqlQuery(sqlIn, 'pretty')}
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
        />
      </div>
    </section>
  );
}
