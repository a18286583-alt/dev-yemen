'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FileUp,
  Lock,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import type { PowerPanelProps } from './PowerDataCodePanels';

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export default function DesignMediaSecurityExtraPanels({
  toolId,
  onToolUsed,
  onToast,
  workflowInput,
}: PowerPanelProps) {
  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    onToast('تم النسخ للحافظة.');
  };

  // 1. CSS UI Effects
  const [effectTab, setEffectTab] = useState<'glass' | 'neu' | 'radius' | 'keyframes'>('glass');
  const [glassBlur, setGlassBlur] = useState(14);
  const [glassAlpha, setGlassAlpha] = useState(0.22);
  const [neuDist, setNeuDist] = useState(10);
  const [radTL, setRadTL] = useState(28);
  const [radTR, setRadTR] = useState(10);
  const [radBR, setRadBR] = useState(28);
  const [radBL, setRadBL] = useState(10);
  const [animPreset, setAnimPreset] = useState<'pulse' | 'float' | 'shimmer'>('float');

  // 2. CSS Layout Studio (Flexbox & Grid)
  const [layoutMode, setLayoutMode] = useState<'flex' | 'grid'>('grid');
  const [gridCols, setGridCols] = useState(3);
  const [layoutGap, setLayoutGap] = useState(12);
  const [flexJustify, setFlexJustify] = useState<'center' | 'space-between' | 'flex-start'>('space-between');
  const [flexAlign, setFlexAlign] = useState<'center' | 'stretch' | 'flex-start'>('center');

  // 3. Image Base64 + Color Palette
  const [imgDataUri, setImgDataUri] = useState('');
  const [paletteColors, setPaletteColors] = useState<string[]>(['#8c94ff', '#38bdf8', '#1c2030']);
  const imgPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgFileRef = useRef<HTMLInputElement | null>(null);

  // 4. AES-GCM Crypto Vault
  const [aesMode, setAesMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [aesSecret, setAesSecret] = useState('');
  const [aesInput, setAesInput] = useState('بيانات تجريبية سرية لاختبار التشفير المحلي.');
  const [aesOutput, setAesOutput] = useState('');
  const [aesError, setAesError] = useState<string | null>(null);

  // 5. CSP & SRI Builder
  const [secTab, setSecTab] = useState<'csp' | 'sri'>('csp');
  const [cspDefault, setCspDefault] = useState("'self'");
  const [cspScript, setCspScript] = useState("'self'");
  const [cspImg, setCspImg] = useState("'self' data: https:");
  const [cspConnect, setCspConnect] = useState("'self'");
  const [sriScriptContent, setSriScriptContent] = useState('console.log("TechAtlas SRI Verified");');
  const [sriHash, setSriHash] = useState('');

  useEffect(() => {
    if (!workflowInput) return;
    const timer = window.setTimeout(() => {
      if (toolId === 'aes-crypto-vault') setAesInput(workflowInput);
      else if (toolId === 'security-policy-sri') setSriScriptContent(workflowInput);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [workflowInput, toolId]);

  const effectCss = useMemo(() => {
    if (effectTab === 'glass') {
      return `background: rgba(255, 255, 255, ${glassAlpha});\nbackdrop-filter: blur(${glassBlur}px);\n-webkit-backdrop-filter: blur(${glassBlur}px);\nborder: 1px solid rgba(255, 255, 255, 0.22);\nborder-radius: 16px;`;
    }
    if (effectTab === 'neu') {
      return `background: #1c2030;\nborder-radius: 18px;\nbox-shadow: ${neuDist}px ${neuDist}px ${neuDist * 2}px #121520, -${neuDist}px -${neuDist}px ${neuDist * 2}px #262b40;`;
    }
    if (effectTab === 'radius') {
      return `border-radius: ${radTL}px ${radTR}px ${radBR}px ${radBL}px;`;
    }
    if (animPreset === 'pulse') {
      return `@keyframes atlasPulse {\n  0%, 100% { transform: scale(1); opacity: 1; }\n  50% { transform: scale(1.04); opacity: 0.85; }\n}\n.animated-card { animation: atlasPulse 2s ease-in-out infinite; }`;
    }
    if (animPreset === 'shimmer') {
      return `@keyframes atlasShimmer {\n  0% { background-position: -200% 0; }\n  100% { background-position: 200% 0; }\n}\n.shimmer-box { background: linear-gradient(90deg, #1c2030 25%, #2b314a 50%, #1c2030 75%); background-size: 200% 100%; animation: atlasShimmer 1.8s infinite; }`;
    }
    return `@keyframes atlasFloat {\n  0%, 100% { transform: translateY(0px); }\n  50% { transform: translateY(-8px); }\n}\n.floating-card { animation: atlasFloat 3s ease-in-out infinite; }`;
  }, [effectTab, glassBlur, glassAlpha, neuDist, radTL, radTR, radBR, radBL, animPreset]);

  const layoutCss = useMemo(() => {
    if (layoutMode === 'grid') {
      return `.atlas-grid {\n  display: grid;\n  grid-template-columns: repeat(${gridCols}, minmax(0, 1fr));\n  gap: ${layoutGap}px;\n}`;
    }
    return `.atlas-flex {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: ${flexJustify};\n  align-items: ${flexAlign};\n  gap: ${layoutGap}px;\n}`;
  }, [layoutMode, gridCols, layoutGap, flexJustify, flexAlign]);

  const cspHeader = useMemo(
    () =>
      `default-src ${cspDefault}; script-src ${cspScript}; style-src 'self' 'unsafe-inline'; img-src ${cspImg}; connect-src ${cspConnect}; object-src 'none'; base-uri 'self'; frame-ancestors 'none';`,
    [cspDefault, cspScript, cspImg, cspConnect]
  );

  if (toolId === 'css-ui-effects') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
          {[
            { id: 'glass' as const, label: 'Glassmorphism' },
            { id: 'neu' as const, label: 'Neumorphism' },
            { id: 'radius' as const, label: 'Border Radius' },
            { id: 'keyframes' as const, label: 'CSS Keyframes' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setEffectTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                effectTab === tab.id ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3 text-xs">
            {effectTab === 'glass' && (
              <>
                <label className="block space-y-1">
                  <span>درجة الضبابية Blur: {glassBlur}px</span>
                  <input type="range" min={2} max={32} value={glassBlur} onChange={(e) => setGlassBlur(Number(e.target.value))} className="w-full" />
                </label>
                <label className="block space-y-1">
                  <span>الشفافية Alpha: {glassAlpha}</span>
                  <input type="range" min={0.05} max={0.65} step={0.01} value={glassAlpha} onChange={(e) => setGlassAlpha(Number(e.target.value))} className="w-full" />
                </label>
              </>
            )}

            {effectTab === 'neu' && (
              <label className="block space-y-1">
                <span>عمق الظل Distance: {neuDist}px</span>
                <input type="range" min={4} max={24} value={neuDist} onChange={(e) => setNeuDist(Number(e.target.value))} className="w-full" />
              </label>
            )}

            {effectTab === 'radius' && (
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'أعلى يسار', val: radTL, set: setRadTL },
                  { label: 'أعلى يمين', val: radTR, set: setRadTR },
                  { label: 'أسفل يمين', val: radBR, set: setRadBR },
                  { label: 'أسفل يسار', val: radBL, set: setRadBL },
                ].map((c) => (
                  <label key={c.label} className="space-y-1">
                    <span>{c.label}: {c.val}px</span>
                    <input type="range" min={0} max={72} value={c.val} onChange={(e) => c.set(Number(e.target.value))} className="w-full" />
                  </label>
                ))}
              </div>
            )}

            {effectTab === 'keyframes' && (
              <div className="flex flex-wrap gap-2">
                {(['float', 'pulse', 'shimmer'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAnimPreset(p)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-xs cursor-pointer ${
                      animPreset === p ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            <div className="pt-2">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold">كود CSS الجاهز</span>
                <button
                  type="button"
                  onClick={() => {
                    copyText(effectCss);
                    onToolUsed('css-ui-effects', 'استوديو تأثيرات CSS');
                  }}
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ</span>
                </button>
              </div>
              <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-[11px] overflow-auto">
                {effectCss}
              </pre>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-gradient-to-br from-indigo-600/30 via-slate-900 to-cyan-600/30 p-8 flex items-center justify-center min-h-[240px]">
            <div
              className="w-56 h-36 flex flex-col items-center justify-center text-center text-white p-4 transition-all"
              style={
                effectTab === 'glass'
                  ? {
                      background: `rgba(255,255,255,${glassAlpha})`,
                      backdropFilter: `blur(${glassBlur}px)`,
                      border: '1px solid rgba(255,255,255,0.22)',
                      borderRadius: '16px',
                    }
                  : effectTab === 'neu'
                    ? {
                        background: '#1c2030',
                        borderRadius: '18px',
                        boxShadow: `${neuDist}px ${neuDist}px ${neuDist * 2}px #121520, -${neuDist}px -${neuDist}px ${neuDist * 2}px #262b40`,
                      }
                    : effectTab === 'radius'
                      ? {
                          background: '#6366f1',
                          borderRadius: `${radTL}px ${radTR}px ${radBR}px ${radBL}px`,
                        }
                      : {
                          background: 'rgba(140,148,255,0.25)',
                          border: '1px solid rgba(140,148,255,0.6)',
                          borderRadius: '16px',
                        }
              }
            >
              <p className="text-sm font-bold">معاينة حية</p>
              <p className="text-[11px] opacity-80 mt-1">TechAtlas UI Studio</p>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (toolId === 'css-layout-studio') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3 text-xs">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              className={`rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
                layoutMode === 'grid' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'
              }`}
            >
              CSS Grid
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('flex')}
              className={`rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
                layoutMode === 'flex' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'
              }`}
            >
              Flexbox
            </button>
          </div>

          {layoutMode === 'grid' ? (
            <label className="block space-y-1">
              <span>عدد الأعمدة: {gridCols}</span>
              <input type="range" min={1} max={6} value={gridCols} onChange={(e) => setGridCols(Number(e.target.value))} className="w-full" />
            </label>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <select value={flexJustify} onChange={(e) => setFlexJustify(e.target.value as typeof flexJustify)} className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-2">
                <option value="flex-start">justify: flex-start</option>
                <option value="center">justify: center</option>
                <option value="space-between">justify: space-between</option>
              </select>
              <select value={flexAlign} onChange={(e) => setFlexAlign(e.target.value as typeof flexAlign)} className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-2">
                <option value="stretch">align: stretch</option>
                <option value="center">align: center</option>
                <option value="flex-start">align: flex-start</option>
              </select>
            </div>
          )}

          <label className="block space-y-1">
            <span>الفراغ Gap: {layoutGap}px</span>
            <input type="range" min={0} max={32} value={layoutGap} onChange={(e) => setLayoutGap(Number(e.target.value))} className="w-full" />
          </label>

          <div className="flex items-center justify-between pt-1">
            <span className="font-bold">كود CSS</span>
            <button
              type="button"
              onClick={() => {
                copyText(layoutCss);
                onToolUsed('css-layout-studio', 'باني التخطيطات');
              }}
              className="inline-flex items-center gap-1 text-indigo-600 dark:text-[#8c94ff] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>نسخ</span>
            </button>
          </div>
          <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs">
            {layoutCss}
          </pre>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4">
          <div
            className="min-h-[220px] rounded-xl border border-dashed border-indigo-400/50 bg-slate-50 dark:bg-[#141724] p-3"
            style={
              layoutMode === 'grid'
                ? { display: 'grid', gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`, gap: `${layoutGap}px` }
                : { display: 'flex', flexWrap: 'wrap', justifyContent: flexJustify, alignItems: flexAlign, gap: `${layoutGap}px` }
            }
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-lg bg-indigo-500/20 border border-indigo-400/40 px-4 py-3 text-center font-mono text-xs font-bold text-indigo-700 dark:text-[#a8afff]"
              >
                Item {n}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (toolId === 'image-base64-palette') {
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        setImgDataUri(result);
        const img = new window.Image();
        img.onload = () => {
          const sampleCanvas = document.createElement('canvas');
          sampleCanvas.width = 48;
          sampleCanvas.height = 48;
          const sctx = sampleCanvas.getContext('2d');
          if (sctx) {
            sctx.drawImage(img, 0, 0, 48, 48);
            const data = sctx.getImageData(0, 0, 48, 48).data;
            const buckets = new Map<string, number>();
            for (let i = 0; i < data.length; i += 16) {
              if (data[i + 3] < 128) continue;
              const r = Math.round(data[i] / 24) * 24;
              const g = Math.round(data[i + 1] / 24) * 24;
              const b = Math.round(data[i + 2] / 24) * 24;
              const hex =
                '#' +
                [Math.min(255, r), Math.min(255, g), Math.min(255, b)]
                  .map((v) => v.toString(16).padStart(2, '0'))
                  .join('');
              buckets.set(hex, (buckets.get(hex) || 0) + 1);
            }
            const top = Array.from(buckets.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 6)
              .map(([hex]) => hex);
            if (top.length > 0) setPaletteColors(top);
          }

          const preview = imgPreviewCanvasRef.current;
          if (preview) {
            const maxW = 360;
            const scale = Math.min(1, maxW / Math.max(1, img.width));
            preview.width = Math.max(1, Math.round(img.width * scale));
            preview.height = Math.max(1, Math.round(img.height * scale));
            preview.getContext('2d')?.drawImage(img, 0, 0, preview.width, preview.height);
          }
          onToolUsed('image-base64-palette', 'صور Base64 والألوان');
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => imgFileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] px-3.5 py-2 text-xs font-bold text-[#111322] cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              <span>رفع صورة من جهازك</span>
            </button>
            <input ref={imgFileRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            {imgDataUri && (
              <button
                type="button"
                onClick={() => copyText(imgDataUri)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/[0.08] px-3 py-2 text-xs font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ Data URI</span>
              </button>
            )}
          </div>

          <textarea
            dir="ltr"
            rows={7}
            value={imgDataUri}
            onChange={(e) => setImgDataUri(e.target.value)}
            placeholder="data:image/png;base64,..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-[11px] outline-none"
          />

          <div className="space-y-1.5">
            <p className="text-xs font-bold">الألوان المستخرجة (انقر للنسخ)</p>
            <div className="flex flex-wrap gap-2">
              {paletteColors.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => copyText(hex)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 font-mono text-xs cursor-pointer"
                >
                  <span className="w-4 h-4 rounded" style={{ backgroundColor: hex }} />
                  <span>{hex}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 flex flex-col items-center justify-center min-h-[240px] gap-3">
          {imgDataUri ? (
            <>
              <canvas
                ref={imgPreviewCanvasRef}
                className="max-h-56 rounded-xl border border-slate-200 dark:border-white/[0.08]"
              />
              <a
                href={imgDataUri}
                download="atlas-decoded-image.png"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8c94ff] px-3 py-1.5 text-xs font-bold text-[#111322]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل الصورة</span>
              </a>
            </>
          ) : (
            <p className="text-xs text-slate-500 dark:text-[#838ba7]">
              ارفع صورة لتحويلها إلى Base64 واستخراج ألوانها الغالبة محلياً.
            </p>
          )}
        </section>
      </div>
    );
  }

  if (toolId === 'aes-crypto-vault') {
    const deriveAesKey = async (passphrase: string, salt: Uint8Array) => {
      const enc = new TextEncoder();
      const baseKey = await crypto.subtle.importKey(
        'raw',
        enc.encode(passphrase),
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
      );
      return crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt: salt.buffer as ArrayBuffer,
          iterations: 100_000,
          hash: 'SHA-256',
        },
        baseKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
    };

    const runAes = async () => {
      setAesError(null);
      if (!aesSecret) {
        setAesError('أدخل عبارة المرور السرية أولاً.');
        return;
      }
      try {
        if (aesMode === 'encrypt') {
          const salt = crypto.getRandomValues(new Uint8Array(16));
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const key = await deriveAesKey(aesSecret, salt);
          const cipherBuf = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv },
            key,
            new TextEncoder().encode(aesInput)
          );
          const payload = `${bytesToBase64(salt)}.${bytesToBase64(iv)}.${bytesToBase64(new Uint8Array(cipherBuf))}`;
          setAesOutput(payload);
        } else {
          const parts = aesInput.trim().split('.');
          if (parts.length !== 3) throw new Error('صيغة النص المشفر يجب أن تكون salt.iv.cipher');
          const salt = base64ToBytes(parts[0]);
          const iv = base64ToBytes(parts[1]);
          const cipher = base64ToBytes(parts[2]);
          const key = await deriveAesKey(aesSecret, salt);
          const plainBuf = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
            key,
            cipher.buffer as ArrayBuffer
          );
          setAesOutput(new TextDecoder().decode(plainBuf));
        }
        onToolUsed('aes-crypto-vault', 'خزنة AES-GCM');
      } catch (err) {
        setAesError(err instanceof Error ? err.message : 'فشل التشفير أو فك التشفير (تأكد من عبارة المرور).');
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAesMode('encrypt')}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              aesMode === 'encrypt' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>تشفير Encrypt</span>
          </button>
          <button
            type="button"
            onClick={() => setAesMode('decrypt')}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              aesMode === 'decrypt' ? 'bg-[#8c94ff] text-[#111322]' : 'bg-slate-100 dark:bg-[#151928]'
            }`}
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>فك تشفير Decrypt</span>
          </button>

          <input
            type="password"
            value={aesSecret}
            onChange={(e) => setAesSecret(e.target.value)}
            placeholder="عبارة المرور السرية (لا تُحفظ)"
            className="flex-1 min-w-[200px] rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-1.5 text-xs outline-none"
          />

          <button
            type="button"
            onClick={runAes}
            className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 cursor-pointer"
          >
            تنفيذ
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <textarea
            rows={6}
            value={aesInput}
            onChange={(e) => setAesInput(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
          />
          <textarea
            dir="ltr"
            rows={6}
            readOnly
            value={aesOutput}
            placeholder="النتيجة المشفرة أو المفكوكة..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
          />
        </div>
        {aesError && <p className="text-xs text-rose-500">{aesError}</p>}
      </section>
    );
  }

  // Default: security-policy-sri
  const computeSri = async () => {
    const digest = await crypto.subtle.digest('SHA-384', new TextEncoder().encode(sriScriptContent));
    const b64 = bytesToBase64(new Uint8Array(digest));
    setSriHash(`sha384-${b64}`);
    onToolUsed('security-policy-sri', 'باني CSP و SRI');
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-3">
        <button
          type="button"
          onClick={() => setSecTab('csp')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            secTab === 'csp' ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
          }`}
        >
          باني ترويسة Content-Security-Policy
        </button>
        <button
          type="button"
          onClick={() => setSecTab('sri')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            secTab === 'sri' ? 'bg-[#8c94ff] text-[#111322] font-bold' : 'bg-slate-100 dark:bg-[#151928]'
          }`}
        >
          حاسبة Subresource Integrity (SRI)
        </button>
      </div>

      {secTab === 'csp' ? (
        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3 text-xs">
          <div dir="ltr" className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
            <label className="space-y-1">
              <span>default-src</span>
              <input value={cspDefault} onChange={(e) => setCspDefault(e.target.value)} className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span>script-src</span>
              <input value={cspScript} onChange={(e) => setCspScript(e.target.value)} className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span>img-src</span>
              <input value={cspImg} onChange={(e) => setCspImg(e.target.value)} className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span>connect-src</span>
              <input value={cspConnect} onChange={(e) => setCspConnect(e.target.value)} className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2" />
            </label>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              الترويسة المولدة
            </span>
            <button
              type="button"
              onClick={() => {
                copyText(`Content-Security-Policy: ${cspHeader}`);
                onToolUsed('security-policy-sri', 'باني CSP و SRI');
              }}
              className="rounded-lg bg-[#8c94ff] px-3 py-1 text-[11px] font-bold text-[#111322] cursor-pointer"
            >
              نسخ الترويسة
            </button>
          </div>
          <pre dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs whitespace-pre-wrap break-all">
            Content-Security-Policy: {cspHeader}
          </pre>
        </section>
      ) : (
        <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 space-y-3">
          <textarea
            dir="ltr"
            rows={5}
            value={sriScriptContent}
            onChange={(e) => setSriScriptContent(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs outline-none"
          />
          <button
            type="button"
            onClick={computeSri}
            className="rounded-lg bg-[#8c94ff] px-4 py-2 text-xs font-bold text-[#111322] cursor-pointer"
          >
            توليد بصمة sha384 SRI
          </button>
          {sriHash && (
            <div dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs break-all">
              {`<script src="/bundle.js" integrity="${sriHash}" crossorigin="anonymous"></script>`}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
