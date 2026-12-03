'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileUp,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { PanelProps } from './DataFormatsPanels';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzIwMjYiLCJuYW1lIjoiVGVjaEF0bGFzIERldiIsInJvbGUiOiJlbmdpbmVlciIsImlhdCI6MTczNTAwMDAwMCwiZXhwIjoxODkzNDU2MDAwfQ.signature_not_verified_here';

function decodeBase64UrlUtf8(segment: string): string {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

function secureRandomUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export default function SecurityAuthPanels({ toolId, onToolUsed, onToast }: PanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 6. SHA-256 / SHA-512 Hash
  const [hashText, setHashText] = useState('TechAtlas-2026-SHA256');
  const [hashAlgo, setHashAlgo] = useState<'SHA-256' | 'SHA-512'>('SHA-256');
  const [hashUpper, setHashUpper] = useState(false);
  const [hashResult, setHashResult] = useState('');
  const [hashVerifyInput, setHashVerifyInput] = useState('');
  const [hashFileName, setHashFileName] = useState<string | null>(null);
  const [hashErr, setHashErr] = useState<string | null>(null);

  // 7. UUID Generator
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUpper, setUuidUpper] = useState(false);
  const [uuidNoHyphens, setUuidNoHyphens] = useState(false);
  const [uuidList, setUuidList] = useState<string[]>(() => [
    '550e8400-e29b-41d4-a716-446655440000',
  ]);

  // 8. JWT Decoder
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setNowMs(Date.now()), 0);
    return () => window.clearTimeout(t);
  }, []);

  // 28. Password Generator
  const [pwLen, setPwLen] = useState(16);
  const [pwUpper, setPwUpper] = useState(true);
  const [pwLower, setPwLower] = useState(true);
  const [pwNumbers, setPwNumbers] = useState(true);
  const [pwSymbols, setPwSymbols] = useState(true);
  const [pwNoAmbiguous, setPwNoAmbiguous] = useState(true);
  const [pwList, setPwList] = useState<string[]>([]);
  const [pwError, setPwError] = useState<string | null>(null);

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

  // Hash handlers
  const computeTextHash = async () => {
    try {
      setHashErr(null);
      setHashFileName(null);
      const data = new TextEncoder().encode(hashText);
      const digest = await crypto.subtle.digest(hashAlgo, data);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      setHashResult(hashUpper ? hex.toUpperCase() : hex);
      onToolUsed('sha256-hash', 'حاسبة البصمة SHA-256');
    } catch {
      setHashErr('متصفحك لا يدعم Web Crypto API في هذا السياق.');
    }
  };

  const handleFileHash = async (file: File | undefined) => {
    if (!file) return;
    try {
      setHashErr(null);
      const buf = await file.arrayBuffer();
      const digest = await crypto.subtle.digest(hashAlgo, buf);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      setHashFileName(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
      setHashResult(hashUpper ? hex.toUpperCase() : hex);
      onToolUsed('sha256-hash', 'حاسبة البصمة SHA-256');
    } catch {
      setHashErr('تعذر قراءة الملف محلياً.');
    }
  };

  const formattedHashResult = useMemo(() => {
    if (!hashResult) return '';
    return hashUpper ? hashResult.toUpperCase() : hashResult.toLowerCase();
  }, [hashResult, hashUpper]);

  const hashMatchState = useMemo(() => {
    const a = formattedHashResult.trim().toLowerCase();
    const b = hashVerifyInput.trim().toLowerCase();
    if (!a || !b) return null;
    return a === b;
  }, [formattedHashResult, hashVerifyInput]);

  // UUID handler
  const generateUuids = () => {
    const safeCount = Math.max(1, Math.min(25, uuidCount));
    const list: string[] = [];
    for (let i = 0; i < safeCount; i += 1) {
      let id = secureRandomUuidV4();
      if (uuidNoHyphens) id = id.replace(/-/g, '');
      if (uuidUpper) id = id.toUpperCase();
      list.push(id);
    }
    setUuidList(list);
    onToolUsed('uuid-generator', 'مولد المعرفات UUID');
  };

  // JWT evaluation
  const jwtParsed = useMemo(() => {
    const raw = jwtInput.trim();
    if (!raw) {
      return {
        error: null,
        header: '',
        payload: '',
        signature: '',
        expStatus: null as null | { expired: boolean; expDate: string; iatDate?: string },
      };
    }
    const parts = raw.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1]) {
      return {
        error: 'تنسيق JWT غير مكتمل: يجب أن يحتوي على 3 أجزاء مفصولة بنقطتين (header.payload.signature).',
        header: '',
        payload: '',
        signature: '',
        expStatus: null,
      };
    }
    try {
      const headerObj = JSON.parse(decodeBase64UrlUtf8(parts[0])) as Record<string, unknown>;
      const payloadObj = JSON.parse(decodeBase64UrlUtf8(parts[1])) as Record<string, unknown>;
      let expStatus: { expired: boolean; expDate: string; iatDate?: string } | null = null;
      if (typeof payloadObj.exp === 'number') {
        const expMs = payloadObj.exp * 1000;
        expStatus = {
          expired: nowMs > 0 ? nowMs > expMs : false,
          expDate: new Date(expMs).toLocaleString('ar-SA'),
          iatDate:
            typeof payloadObj.iat === 'number'
              ? new Date(payloadObj.iat * 1000).toLocaleString('ar-SA')
              : undefined,
        };
      }
      return {
        error: null,
        header: JSON.stringify(headerObj, null, 2),
        payload: JSON.stringify(payloadObj, null, 2),
        signature: parts[2],
        expStatus,
      };
    } catch {
      return {
        error: 'تعذر فك Base64Url أو تحليل JSON داخل الرمز.',
        header: '',
        payload: '',
        signature: '',
        expStatus: null,
      };
    }
  }, [jwtInput, nowMs]);

  // Password Generator
  const passwordPoolSize = useMemo(() => {
    let pool = 0;
    if (pwUpper) pool += pwNoAmbiguous ? 24 : 26;
    if (pwLower) pool += pwNoAmbiguous ? 24 : 26;
    if (pwNumbers) pool += pwNoAmbiguous ? 8 : 10;
    if (pwSymbols) pool += 14;
    return pool;
  }, [pwUpper, pwLower, pwNumbers, pwSymbols, pwNoAmbiguous]);

  const entropyBits = useMemo(() => {
    if (passwordPoolSize <= 1) return 0;
    return Math.round(pwLen * Math.log2(passwordPoolSize));
  }, [pwLen, passwordPoolSize]);

  const generatePasswords = (count = 1) => {
    let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let lower = 'abcdefghijklmnopqrstuvwxyz';
    let nums = '0123456789';
    const syms = '!@#$%^&*_-+=?';

    if (pwNoAmbiguous) {
      upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      lower = 'abcdefghijkmnopqrstuvwxyz';
      nums = '23456789';
    }

    const pools: string[] = [];
    if (pwUpper) pools.push(upper);
    if (pwLower) pools.push(lower);
    if (pwNumbers) pools.push(nums);
    if (pwSymbols) pools.push(syms);

    if (pools.length === 0) {
      setPwError('اختر نوع أحرف واحداً على الأقل لتوليد كلمة المرور.');
      return;
    }

    setPwError(null);
    const fullCharset = pools.join('');
    const results: string[] = [];

    for (let c = 0; c < count; c += 1) {
      const chars: string[] = [];
      // Guarantee at least one character from each selected charset using rejection-free modulo over CSPRNG
      const rand = new Uint32Array(pwLen);
      crypto.getRandomValues(rand);

      for (let i = 0; i < pwLen; i += 1) {
        if (i < pools.length) {
          const p = pools[i];
          chars.push(p[rand[i] % p.length]);
        } else {
          chars.push(fullCharset[rand[i] % fullCharset.length]);
        }
      }

      // Fisher-Yates shuffle via CSPRNG
      const shuffleRand = new Uint32Array(chars.length);
      crypto.getRandomValues(shuffleRand);
      for (let i = chars.length - 1; i > 0; i -= 1) {
        const j = shuffleRand[i] % (i + 1);
        const tmp = chars[i];
        chars[i] = chars[j];
        chars[j] = tmp;
      }
      results.push(chars.join(''));
    }

    setPwList(results);
    onToolUsed('password-generator', 'مولد كلمات المرور القوية');
  };

  if (toolId === 'sha256-hash') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={hashAlgo}
              onChange={(e) => setHashAlgo(e.target.value as 'SHA-256' | 'SHA-512')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#151928] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-white outline-none"
            >
              <option value="SHA-256">SHA-256</option>
              <option value="SHA-512">SHA-512</option>
            </select>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={hashUpper}
                onChange={(e) => setHashUpper(e.target.checked)}
              />
              <span>أحرف كبيرة (UPPERCASE)</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void computeTextHash()}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3.5 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
            >
              حساب بصمة النص
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer">
              <FileUp className="w-3.5 h-3.5" />
              <span>فحص ملف محلي</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => void handleFileHash(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        {hashErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{hashErr}</span>
          </div>
        )}

        <textarea
          rows={5}
          dir="ltr"
          value={hashText}
          onChange={(e) => setHashText(e.target.value)}
          placeholder="أدخل النص لحساب بصمته محلياً..."
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
        />

        {hashFileName && (
          <p className="text-xs text-indigo-600 dark:text-[#8c94ff]">
            تم حساب البصمة للملف المحلي: <strong>{hashFileName}</strong> (لم يتم رفعه لأي خادم)
          </p>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              البصمة الرقمية ({hashAlgo})
            </label>
            {formattedHashResult && (
              <button
                type="button"
                onClick={() => void copyText(formattedHashResult, 'hash')}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
              >
                {copiedKey === 'hash' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>نسخ</span>
              </button>
            )}
          </div>
          <input
            type="text"
            readOnly
            dir="ltr"
            value={formattedHashResult}
            placeholder="اضغط «حساب بصمة النص» أو اختر ملفاً محلياً..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2.5 font-mono text-xs text-emerald-700 dark:text-emerald-300 outline-none"
          />
        </div>

        <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-white/[0.05]">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            مطابقة مع بصمة متوقعة (اختياري)
          </label>
          <input
            type="text"
            dir="ltr"
            value={hashVerifyInput}
            onChange={(e) => setHashVerifyInput(e.target.value)}
            placeholder="الصق البصمة الأصلية للتحقق من التطابق..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
          />
          {hashMatchState !== null && (
            <div
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                hashMatchState
                  ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                  : 'border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
              }`}
            >
              {hashMatchState ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>تطابق تام! البصمتان متماثلتان تماماً.</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>عدم تطابق: البصمتان مختلفتان.</span>
                </>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (toolId === 'uuid-generator') {
    const joined = uuidList.join('\n');
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span>العدد:</span>
              <input
                type="number"
                min={1}
                max={25}
                value={uuidCount}
                onChange={(e) => setUuidCount(Math.max(1, Math.min(25, Number(e.target.value) || 1)))}
                className="w-16 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2 py-1 font-mono text-center text-slate-900 dark:text-white"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={uuidUpper}
                onChange={(e) => setUuidUpper(e.target.checked)}
              />
              <span>أحرف كبيرة</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={uuidNoHyphens}
                onChange={(e) => setUuidNoHyphens(e.target.checked)}
              />
              <span>بدون شرطات (-)</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={generateUuids}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>توليد UUID v4</span>
            </button>
            <button
              type="button"
              onClick={() => void copyText(joined, 'uuids')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {copiedKey === 'uuids' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>نسخ الكل</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {uuidList.map((id, idx) => (
            <div
              key={`${id}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] px-3 py-2"
            >
              <code dir="ltr" className="font-mono text-xs text-slate-900 dark:text-emerald-300 break-all">
                {id}
              </code>
              <button
                type="button"
                onClick={() => void copyText(id, `uuid-${idx}`)}
                className="text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] shrink-0 cursor-pointer"
              >
                {copiedKey === `uuid-${idx}` ? 'تم' : 'نسخ'}
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (toolId === 'jwt-decoder') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>تنبيه أمني مهم:</strong> هذه الأداة تفك ترميز أجزاء الرمز{' '}
            <code dir="ltr" className="font-mono">Header / Payload</code> محلياً داخل متصفحك فقط،{' '}
            <strong>ولا تتحقق من صحة التوقيع (Signature Verification is NOT performed)</strong> ولا يجب الاعتماد على محتواها للتحقق الأمني دون توثيق من الخادم.
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-500 dark:text-[#838ba7]">
            لا يتم إرسال أي رمز JWT خارج متصفحك إطلاقاً.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setJwtInput(SAMPLE_JWT);
                onToolUsed('jwt-decoder', 'محلل JWT');
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              مثال JWT
            </button>
            <button
              type="button"
              onClick={() => onToolUsed('jwt-decoder', 'محلل JWT')}
              className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-3.5 py-1.5 text-xs font-bold text-[#111322] cursor-pointer"
            >
              تحليل وتسجيل
            </button>
            <button
              type="button"
              onClick={() => setJwtInput('')}
              className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
              title="مسح"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <textarea
          rows={3}
          dir="ltr"
          value={jwtInput}
          onChange={(e) => setJwtInput(e.target.value)}
          placeholder="header.payload.signature"
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none focus:border-[#8c94ff]"
        />

        {jwtParsed.error ? (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{jwtParsed.error}</span>
          </div>
        ) : (
          <div className="space-y-4">
            {jwtParsed.expStatus && (
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span
                  className={`font-bold ${
                    jwtParsed.expStatus.expired
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {jwtParsed.expStatus.expired ? 'منتهي الصلاحية (Expired)' : 'صالح زمنياً (غير منتهٍ)'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-600 dark:text-slate-300">
                  انتهاء الصلاحية: {jwtParsed.expStatus.expDate}
                </span>
                {jwtParsed.expStatus.iatDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      تاريخ الإصدار: {jwtParsed.expStatus.iatDate}
                    </span>
                  </>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    الرأس (Header)
                  </span>
                  {jwtParsed.header && (
                    <button
                      type="button"
                      onClick={() => void copyText(jwtParsed.header, 'jwt-h')}
                      className="text-[11px] font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                    >
                      {copiedKey === 'jwt-h' ? 'تم' : 'نسخ'}
                    </button>
                  )}
                </div>
                <pre
                  dir="ltr"
                  className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-sky-700 dark:text-sky-300 overflow-x-auto"
                >
                  {jwtParsed.header || '{}'}
                </pre>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    الحمولة (Payload)
                  </span>
                  {jwtParsed.payload && (
                    <button
                      type="button"
                      onClick={() => void copyText(jwtParsed.payload, 'jwt-p')}
                      className="text-[11px] font-semibold text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                    >
                      {copiedKey === 'jwt-p' ? 'تم' : 'نسخ'}
                    </button>
                  )}
                </div>
                <pre
                  dir="ltr"
                  className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-indigo-700 dark:text-indigo-300 overflow-x-auto"
                >
                  {jwtParsed.payload || '{}'}
                </pre>
              </div>
            </div>

            {jwtParsed.signature && (
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] px-3 py-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">التوقيع (غير متحقق منه): </span>
                <code dir="ltr" className="font-mono text-slate-700 dark:text-slate-300 break-all">
                  {jwtParsed.signature}
                </code>
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  // 28. Password Generator
  const strengthLabel =
    entropyBits >= 90
      ? 'قوية جداً'
      : entropyBits >= 65
        ? 'قوية'
        : entropyBits >= 45
          ? 'متوسطة'
          : 'ضعيفة';

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
      <div className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>
          تُولَّد كلمات المرور محلياً عبر <code dir="ltr">crypto.getRandomValues()</code> دون حفظها أو إرسالها للخادم.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>طول كلمة المرور: {pwLen} حرفاً</span>
            <span className="tabular-nums text-indigo-600 dark:text-[#8c94ff]">
              الإنتروبيا: {entropyBits} bits · {strengthLabel}
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={pwLen}
            onChange={(e) => setPwLen(Number(e.target.value))}
            className="w-full accent-[#8c94ff]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 justify-end">
          <button
            type="button"
            onClick={() => generatePasswords(1)}
            className="rounded-lg bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
          >
            توليد كلمة مرور
          </button>
          <button
            type="button"
            onClick={() => generatePasswords(5)}
            className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#151928] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
          >
            توليد 5 خيارات
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={pwUpper} onChange={(e) => setPwUpper(e.target.checked)} />
          <span>أحرف كبيرة (A-Z)</span>
        </label>
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={pwLower} onChange={(e) => setPwLower(e.target.checked)} />
          <span>أحرف صغيرة (a-z)</span>
        </label>
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={pwNumbers} onChange={(e) => setPwNumbers(e.target.checked)} />
          <span>أرقام (0-9)</span>
        </label>
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={pwSymbols} onChange={(e) => setPwSymbols(e.target.checked)} />
          <span>رموز (!@#$)</span>
        </label>
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={pwNoAmbiguous}
            onChange={(e) => setPwNoAmbiguous(e.target.checked)}
          />
          <span>تجنب المحارف المتشابهة (0/O, 1/l/I)</span>
        </label>
      </div>

      {pwError && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{pwError}</span>
        </div>
      )}

      {pwList.length > 0 && (
        <div className="space-y-2">
          {pwList.map((pwd, idx) => (
            <div
              key={`${pwd}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3.5 py-2.5"
            >
              <code dir="ltr" className="font-mono text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 break-all">
                {pwd}
              </code>
              <button
                type="button"
                onClick={() => void copyText(pwd, `pw-${idx}`)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-[#8c94ff] shrink-0 cursor-pointer"
              >
                {copiedKey === `pw-${idx}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>نسخ</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
