'use client';

import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { AlertCircle, Copy, Download, Upload } from 'lucide-react';
import {
  getContrastRatio,
  hslToRgb,
  parseHexColor,
  rgbToHex,
  rgbToHsl,
} from '@/lib/devtools/engines';
import type { PanelProps } from './DataFormatsPanels';

export default function DesignMediaPanels({ toolId, onToolUsed, onToast }: PanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 21. Color Picker + WCAG Contrast
  const [fgHex, setFgHex] = useState('#ffffff');
  const [bgHex, setBgHex] = useState('#1c2030');

  // 22. Bidirectional HEX / RGB / HSL Converter
  const [convHex, setConvHex] = useState('#8c94ff');
  const [convErr, setConvErr] = useState<string | null>(null);

  // 23. CSS Gradient
  const [gradType, setGradType] = useState<'linear' | 'radial'>('linear');
  const [gradAngle, setGradAngle] = useState(135);
  const [gradC1, setGradC1] = useState('#8c94ff');
  const [gradC2, setGradC2] = useState('#38bdf8');
  const [gradC3, setGradC3] = useState('#10b981');
  const [gradThreeStops, setGradThreeStops] = useState(false);

  // 24. CSS Box Shadow
  const [shX, setShX] = useState(0);
  const [shY, setShY] = useState(12);
  const [shBlur, setShBlur] = useState(28);
  const [shSpread, setShSpread] = useState(-4);
  const [shColor, setShColor] = useState('#4f46e5');
  const [shOpacity, setShOpacity] = useState(0.35);
  const [shInset, setShInset] = useState(false);

  // 25. CSS Units
  const [unitPx, setUnitPx] = useState('16');
  const [unitBase, setUnitBase] = useState('16');
  const [unitVwWidth, setUnitVwWidth] = useState('1440');

  // 26. Image Compressor
  const [imgOriginalUrl, setImgOriginalUrl] = useState<string | null>(null);
  const [imgOriginalName, setImgOriginalName] = useState('image');
  const [imgOriginalBytes, setImgOriginalBytes] = useState(0);
  const [imgDims, setImgDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [imgQuality, setImgQuality] = useState(0.75);
  const [imgMaxWidth, setImgMaxWidth] = useState(1280);
  const [imgFormat, setImgFormat] = useState<'image/webp' | 'image/jpeg'>('image/webp');
  const [imgCompressedUrl, setImgCompressedUrl] = useState<string | null>(null);
  const [imgCompressedBytes, setImgCompressedBytes] = useState(0);

  // 27. QR Code Generator
  const [qrText, setQrText] = useState('https://techatlas.sa');
  const [qrFg, setQrFg] = useState('#111322');
  const [qrBg, setQrBg] = useState('#ffffff');
  const [qrEcc, setQrEcc] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');
  const [qrErr, setQrErr] = useState<string | null>(null);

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

  // Generate QR locally whenever inputs change
  useEffect(() => {
    if (toolId !== 'qr-generator') return;
    if (!qrText.trim()) {
      const t = window.setTimeout(() => {
        setQrDataUrl('');
        setQrSvg('');
        setQrErr('أدخل نصاً أو رابطاً لتوليد رمز QR.');
      }, 0);
      return () => window.clearTimeout(t);
    }
    let active = true;
    const opts = {
      errorCorrectionLevel: qrEcc,
      margin: 2,
      width: 260,
      color: { dark: qrFg, light: qrBg },
    };
    Promise.all([
      QRCode.toDataURL(qrText, opts),
      QRCode.toString(qrText, { ...opts, type: 'svg' }),
    ])
      .then(([pngUrl, svgStr]) => {
        if (!active) return;
        setQrDataUrl(pngUrl);
        setQrSvg(svgStr);
        setQrErr(null);
      })
      .catch(() => {
        if (!active) return;
        setQrErr('النص أطول من الحد المسموح أو يحتوي على صيغة غير مدعومة.');
      });
    return () => {
      active = false;
    };
  }, [toolId, qrText, qrFg, qrBg, qrEcc]);

  // Re-compress image cleanly when file/settings change
  useEffect(() => {
    if (toolId !== 'image-compressor' || !imgOriginalUrl) return;
    let active = true;
    const image = new Image();
    image.onload = () => {
      if (!active) return;
      const scale = image.width > imgMaxWidth ? imgMaxWidth / image.width : 1;
      const targetW = Math.max(1, Math.round(image.width * scale));
      const targetH = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(image, 0, 0, targetW, targetH);
      canvas.toBlob(
        (blob) => {
          if (!active || !blob) return;
          setImgCompressedBytes(blob.size);
          setImgCompressedUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        },
        imgFormat,
        imgQuality
      );
    };
    image.src = imgOriginalUrl;
    return () => {
      active = false;
    };
  }, [toolId, imgOriginalUrl, imgQuality, imgMaxWidth, imgFormat]);

  const parsedConv = useMemo(() => {
    const rgb = parseHexColor(convHex);
    if (!rgb) return null;
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return { ...rgb, ...hsl };
  }, [convHex]);

  if (toolId === 'color-picker') {
    const ratio = getContrastRatio(fgHex, bgHex);
    const passAA = ratio !== null && ratio >= 4.5;
    const passAAA = ratio !== null && ratio >= 7;

    return (
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            منتقي الألوان وفاحص التباين (WCAG)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1.5">
              <span className="font-semibold text-slate-500">لون النص (Foreground)</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={parseHexColor(fgHex)?.hex || '#ffffff'}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-slate-200 dark:border-white/[0.1] cursor-pointer"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-slate-900 dark:text-white"
                />
              </div>
            </label>

            <label className="space-y-1.5">
              <span className="font-semibold text-slate-500">لون الخلفية (Background)</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={parseHexColor(bgHex)?.hex || '#1c2030'}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-slate-200 dark:border-white/[0.1] cursor-pointer"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-slate-900 dark:text-white"
                />
              </div>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['#8c94ff', '#38bdf8', '#10b981', '#f59e0b', '#f43f5e', '#0f172a', '#ffffff'].map(
              (swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setFgHex(swatch)}
                  className="h-7 w-7 rounded-lg border border-slate-300 dark:border-white/20 cursor-pointer"
                  style={{ backgroundColor: swatch }}
                  title={swatch}
                />
              )
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
          <div
            className="rounded-xl p-6 space-y-2 border border-white/10"
            style={{ backgroundColor: parseHexColor(bgHex)?.hex || '#1c2030', color: parseHexColor(fgHex)?.hex || '#ffffff' }}
          >
            <p className="text-lg font-bold">معاينة تباين القراءة في أطلس التقنية</p>
            <p className="text-xs opacity-90">
              النصوص الواضحة ترفع قابلية الاستخدام وتلبي معايير الوصول القياسية WCAG AA/AAA.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
            <div>
              نسبة التباين:{' '}
              <strong className="text-base text-indigo-600 dark:text-[#8c94ff]">
                {ratio !== null ? `${ratio} : 1` : 'غير صالح'}
              </strong>
            </div>
            <div className="flex items-center gap-3 font-semibold">
              <span className={passAA ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}>
                AA: {passAA ? 'ناجح' : 'ضعيف'}
              </span>
              <span className={passAAA ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}>
                AAA: {passAAA ? 'ممتاز' : 'أقل من 7:1'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onToolUsed('color-picker', 'منتقي الألوان')}
              className="rounded-lg bg-[#8c94ff] px-3 py-1.5 font-bold text-[#111322] cursor-pointer"
            >
              تسجيل (+XP)
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (toolId === 'color-converter') {
    const updateFromRgb = (r: number, g: number, b: number) => {
      setConvErr(null);
      setConvHex(rgbToHex(r, g, b));
    };
    const updateFromHsl = (h: number, s: number, l: number) => {
      setConvErr(null);
      const rgb = hslToRgb(h, s, l);
      setConvHex(rgbToHex(rgb.r, rgb.g, rgb.b));
    };

    const rgbCss = parsedConv ? `rgb(${parsedConv.r}, ${parsedConv.g}, ${parsedConv.b})` : '';
    const hslCss = parsedConv ? `hsl(${parsedConv.h}, ${parsedConv.s}%, ${parsedConv.l}%)` : '';

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* HEX */}
          <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-4 space-y-2">
            <span className="font-bold text-slate-700 dark:text-slate-200">HEX</span>
            <input
              type="text"
              dir="ltr"
              value={convHex}
              onChange={(e) => {
                setConvHex(e.target.value);
                setConvErr(parseHexColor(e.target.value) ? null : 'صيغة HEX غير صحيحة');
              }}
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] px-3 py-2 font-mono text-slate-900 dark:text-white"
            />
            {parsedConv && (
              <button
                type="button"
                onClick={() => {
                  void copy(parsedConv.hex, 'hex-c');
                  onToolUsed('color-converter', 'محول الألوان');
                }}
                className="text-indigo-600 dark:text-[#8c94ff] font-semibold cursor-pointer"
              >
                {copiedKey === 'hex-c' ? 'تم النسخ' : 'نسخ HEX'}
              </button>
            )}
          </div>

          {/* RGB */}
          <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-4 space-y-2">
            <span className="font-bold text-slate-700 dark:text-slate-200">RGB</span>
            <div className="grid grid-cols-3 gap-2">
              {(['r', 'g', 'b'] as const).map((ch) => (
                <input
                  key={ch}
                  type="number"
                  min={0}
                  max={255}
                  dir="ltr"
                  value={parsedConv ? parsedConv[ch] : 0}
                  onChange={(e) => {
                    if (!parsedConv) return;
                    const v = Number(e.target.value);
                    updateFromRgb(
                      ch === 'r' ? v : parsedConv.r,
                      ch === 'g' ? v : parsedConv.g,
                      ch === 'b' ? v : parsedConv.b
                    );
                  }}
                  className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] px-2 py-1.5 font-mono text-center text-slate-900 dark:text-white"
                />
              ))}
            </div>
            {rgbCss && (
              <button
                type="button"
                onClick={() => {
                  void copy(rgbCss, 'rgb-c');
                  onToolUsed('color-converter', 'محول الألوان');
                }}
                className="text-indigo-600 dark:text-[#8c94ff] font-semibold cursor-pointer"
              >
                {copiedKey === 'rgb-c' ? 'تم النسخ' : `نسخ ${rgbCss}`}
              </button>
            )}
          </div>

          {/* HSL */}
          <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-4 space-y-2">
            <span className="font-bold text-slate-700 dark:text-slate-200">HSL</span>
            <div className="grid grid-cols-3 gap-2">
              {(['h', 's', 'l'] as const).map((ch) => (
                <input
                  key={ch}
                  type="number"
                  min={0}
                  max={ch === 'h' ? 360 : 100}
                  dir="ltr"
                  value={parsedConv ? parsedConv[ch] : 0}
                  onChange={(e) => {
                    if (!parsedConv) return;
                    const v = Number(e.target.value);
                    updateFromHsl(
                      ch === 'h' ? v : parsedConv.h,
                      ch === 's' ? v : parsedConv.s,
                      ch === 'l' ? v : parsedConv.l
                    );
                  }}
                  className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] px-2 py-1.5 font-mono text-center text-slate-900 dark:text-white"
                />
              ))}
            </div>
            {hslCss && (
              <button
                type="button"
                onClick={() => {
                  void copy(hslCss, 'hsl-c');
                  onToolUsed('color-converter', 'محول الألوان');
                }}
                className="text-indigo-600 dark:text-[#8c94ff] font-semibold cursor-pointer"
              >
                {copiedKey === 'hsl-c' ? 'تم النسخ' : `نسخ ${hslCss}`}
              </button>
            )}
          </div>
        </div>

        {convErr && (
          <p className="text-xs text-rose-500 font-semibold">{convErr}</p>
        )}
        {parsedConv && (
          <div
            className="h-14 rounded-xl border border-white/10"
            style={{ backgroundColor: parsedConv.hex }}
          />
        )}
      </section>
    );
  }

  if (toolId === 'css-gradient') {
    const stops = gradThreeStops ? `${gradC1}, ${gradC2}, ${gradC3}` : `${gradC1}, ${gradC2}`;
    const cssRule =
      gradType === 'linear'
        ? `linear-gradient(${gradAngle}deg, ${stops})`
        : `radial-gradient(circle, ${stops})`;

    return (
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#141724] p-1">
              {(['linear', 'radial'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setGradType(t)}
                  className={`rounded-md px-3 py-1.5 font-semibold cursor-pointer ${
                    gradType === t
                      ? 'bg-white dark:bg-[#25293e] text-slate-900 dark:text-white'
                      : 'text-slate-500'
                  }`}
                >
                  {t === 'linear' ? 'خطي Linear' : 'دائري Radial'}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={gradThreeStops}
                onChange={(e) => setGradThreeStops(e.target.checked)}
                className="accent-[#8c94ff]"
              />
              <span>3 ألوان</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2">
              <span>لون 1:</span>
              <input type="color" value={gradC1} onChange={(e) => setGradC1(e.target.value)} className="h-9 w-11 rounded cursor-pointer" />
            </label>
            <label className="flex items-center gap-2">
              <span>لون 2:</span>
              <input type="color" value={gradC2} onChange={(e) => setGradC2(e.target.value)} className="h-9 w-11 rounded cursor-pointer" />
            </label>
            {gradThreeStops && (
              <label className="flex items-center gap-2">
                <span>لون 3:</span>
                <input type="color" value={gradC3} onChange={(e) => setGradC3(e.target.value)} className="h-9 w-11 rounded cursor-pointer" />
              </label>
            )}
          </div>

          {gradType === 'linear' && (
            <label className="block space-y-1 tabular-nums">
              <span>الزاوية: {gradAngle}°</span>
              <input
                type="range"
                min={0}
                max={360}
                value={gradAngle}
                onChange={(e) => setGradAngle(Number(e.target.value))}
                className="w-full accent-[#8c94ff]"
              />
            </label>
          )}

          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3">
            <code dir="ltr" className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300 break-all">
              background: {cssRule};
            </code>
            <button
              type="button"
              onClick={() => {
                void copy(`background: ${cssRule};`, 'grad-c');
                onToolUsed('css-gradient', 'صانع التدرجات CSS');
              }}
              className="shrink-0 rounded-lg bg-[#8c94ff] px-3 py-1.5 font-bold text-[#111322] cursor-pointer"
            >
              {copiedKey === 'grad-c' ? 'تم النسخ' : 'نسخ'}
            </button>
          </div>
        </div>

        <div
          className="min-h-[240px] rounded-xl border border-white/10 shadow-inner"
          style={{ background: cssRule }}
        />
      </section>
    );
  }

  if (toolId === 'css-shadow') {
    const parsedShadowColor = parseHexColor(shColor) || { r: 79, g: 70, b: 229 };
    const rgba = `rgba(${parsedShadowColor.r}, ${parsedShadowColor.g}, ${parsedShadowColor.b}, ${shOpacity})`;
    const shadowValue = `${shInset ? 'inset ' : ''}${shX}px ${shY}px ${shBlur}px ${shSpread}px ${rgba}`;

    return (
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-3 text-xs tabular-nums">
          {[
            { label: `الإزاحة الأفقية X (${shX}px)`, val: shX, set: setShX, min: -60, max: 60 },
            { label: `الإزاحة العمودية Y (${shY}px)`, val: shY, set: setShY, min: -60, max: 60 },
            { label: `الضبابية Blur (${shBlur}px)`, val: shBlur, set: setShBlur, min: 0, max: 100 },
            { label: `الانتشار Spread (${shSpread}px)`, val: shSpread, set: setShSpread, min: -30, max: 40 },
          ].map((ctrl) => (
            <label key={ctrl.label} className="block space-y-1">
              <span>{ctrl.label}</span>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-[#8c94ff]"
              />
            </label>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2">
              <span>لون الظل:</span>
              <input type="color" value={shColor} onChange={(e) => setShColor(e.target.value)} className="h-8 w-10 rounded cursor-pointer" />
            </label>
            <label className="flex items-center gap-2">
              <span>الشفافية ({shOpacity}):</span>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={shOpacity}
                onChange={(e) => setShOpacity(Number(e.target.value))}
                className="w-24 accent-[#8c94ff]"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={shInset} onChange={(e) => setShInset(e.target.checked)} className="accent-[#8c94ff]" />
              <span>داخلي (inset)</span>
            </label>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3">
            <code dir="ltr" className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300 break-all">
              box-shadow: {shadowValue};
            </code>
            <button
              type="button"
              onClick={() => {
                void copy(`box-shadow: ${shadowValue};`, 'sh-c');
                onToolUsed('css-shadow', 'صانع الظلال CSS');
              }}
              className="shrink-0 rounded-lg bg-[#8c94ff] px-3 py-1.5 font-bold text-[#111322] cursor-pointer"
            >
              {copiedKey === 'sh-c' ? 'تم النسخ' : 'نسخ'}
            </button>
          </div>
        </div>

        <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-100 dark:bg-[#141724] p-8">
          <div
            className="flex h-36 w-56 items-center justify-center rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1c2030] text-xs font-bold text-slate-800 dark:text-white"
            style={{ boxShadow: shadowValue }}
          >
            بطاقة معاينة الظل
          </div>
        </div>
      </section>
    );
  }

  if (toolId === 'css-units') {
    const px = Number(unitPx) || 0;
    const base = Math.max(1, Number(unitBase) || 16);
    const vp = Math.max(1, Number(unitVwWidth) || 1440);
    const rem = (px / base).toFixed(4).replace(/\.?0+$/, '');
    const pct = ((px / base) * 100).toFixed(2).replace(/\.?0+$/, '');
    const vw = ((px / vp) * 100).toFixed(3).replace(/\.?0+$/, '');
    const pt = (px * 0.75).toFixed(2).replace(/\.?0+$/, '');

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="space-y-1">
            <span className="font-semibold text-slate-500">القيمة بـ px</span>
            <input type="number" dir="ltr" value={unitPx} onChange={(e) => setUnitPx(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-500">حجم الخط الجذري (px)</span>
            <input type="number" dir="ltr" value={unitBase} onChange={(e) => setUnitBase(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-500">عرض الشاشة لحساب vw (px)</span>
            <input type="number" dir="ltr" value={unitVwWidth} onChange={(e) => setUnitVwWidth(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
          {[
            { label: 'REM / EM', val: `${rem}rem` },
            { label: 'النسبة %', val: `${pct}%` },
            { label: 'عرض الشاشة VW', val: `${vw}vw` },
            { label: 'نقاط الطباعة PT', val: `${pt}pt` },
          ].map((u) => (
            <div key={u.label} className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-3 flex items-center justify-between gap-2">
              <div>
                <span className="text-[11px] text-slate-500">{u.label}</span>
                <strong dir="ltr" className="block font-mono text-sm text-indigo-600 dark:text-[#8c94ff]">{u.val}</strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  void copy(u.val, u.label);
                  onToolUsed('css-units', 'محول وحدات CSS');
                }}
                className="text-slate-400 hover:text-indigo-500 cursor-pointer"
                aria-label="نسخ"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (toolId === 'image-compressor') {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        onToast('يرجى اختيار ملف صورة صالح (PNG, JPEG, WebP).');
        return;
      }
      setImgOriginalName(file.name.replace(/\.[^.]+$/, ''));
      setImgOriginalBytes(file.size);
      const url = URL.createObjectURL(file);
      const probe = new Image();
      probe.onload = () => setImgDims({ w: probe.width, h: probe.height });
      probe.src = url;
      setImgOriginalUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      onToolUsed('image-compressor', 'ضاغط الصور المحلي');
    };

    const savedPct =
      imgOriginalBytes > 0 && imgCompressedBytes > 0
        ? Math.round(((imgOriginalBytes - imgCompressedBytes) / imgOriginalBytes) * 100)
        : 0;

    return (
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] px-4 py-2.5 font-bold text-[#111322] cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>اختيار صورة من جهازك</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
          </label>

          <div className="flex flex-wrap items-center gap-3 tabular-nums">
            <label className="flex items-center gap-1.5">
              <span>الصيغة:</span>
              <select
                value={imgFormat}
                onChange={(e) => setImgFormat(e.target.value as 'image/webp' | 'image/jpeg')}
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1.5 text-slate-900 dark:text-white"
              >
                <option value="image/webp">WebP</option>
                <option value="image/jpeg">JPEG</option>
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              <span>الجودة ({Math.round(imgQuality * 100)}%):</span>
              <input
                type="range"
                min={0.1}
                max={0.95}
                step={0.05}
                value={imgQuality}
                onChange={(e) => setImgQuality(Number(e.target.value))}
                className="w-24 accent-[#8c94ff]"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span>أقصى عرض:</span>
              <input
                type="number"
                dir="ltr"
                value={imgMaxWidth}
                onChange={(e) => setImgMaxWidth(Math.max(100, Number(e.target.value) || 1280))}
                className="w-20 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2 py-1 font-mono"
              />
            </label>
          </div>
        </div>

        {!imgOriginalUrl ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/[0.1] p-10 text-center text-slate-500">
            اختر صورة ليتم ضغطها وتحويلها محلياً داخل المتصفح دون إرسالها إلى أي خادم.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-3 space-y-2">
              <div className="flex justify-between tabular-nums">
                <span className="font-bold">الأصلية ({imgDims.w}×{imgDims.h})</span>
                <span>{(imgOriginalBytes / 1024).toFixed(1)} KB</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgOriginalUrl} alt="الصورة الأصلية" className="max-h-56 w-full object-contain rounded-lg" />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#141724] p-3 space-y-2">
              <div className="flex justify-between items-center tabular-nums">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  المضغوطة ({savedPct >= 0 ? `توفير ${savedPct}%` : 'أكبر'})
                </span>
                <span>{(imgCompressedBytes / 1024).toFixed(1)} KB</span>
              </div>
              {imgCompressedUrl && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgCompressedUrl} alt="الصورة المضغوطة" className="max-h-56 w-full object-contain rounded-lg" />
                  <a
                    href={imgCompressedUrl}
                    download={`${imgOriginalName}-compressed.${imgFormat === 'image/webp' ? 'webp' : 'jpg'}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#8c94ff] py-2 font-bold text-[#111322]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل الصورة المضغوطة</span>
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }

  // qr-generator
  const downloadQrSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'techatlas-qr.svg';
    link.click();
    URL.revokeObjectURL(link.href);
    onToolUsed('qr-generator', 'مولد رموز QR');
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4">
      <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 space-y-4 text-xs">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setQrText('https://techatlas.sa')}
            className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1 font-semibold cursor-pointer"
          >
            رابط موقع
          </button>
          <button
            type="button"
            onClick={() => setQrText('WIFI:T:WPA;S:MyNetwork;P:SecretPass;;')}
            className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1 font-semibold cursor-pointer"
          >
            شبكة Wi-Fi
          </button>
          <button
            type="button"
            onClick={() => setQrText('mailto:dev@techatlas.sa?subject=Hello')}
            className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2.5 py-1 font-semibold cursor-pointer"
          >
            بريد إلكتروني
          </button>
        </div>

        <textarea
          rows={5}
          dir="ltr"
          value={qrText}
          onChange={(e) => setQrText(e.target.value)}
          placeholder="أدخل النص أو الرابط أو بيانات Wi-Fi..."
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] p-3 font-mono text-xs text-slate-900 dark:text-white outline-none"
        />

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2">
            <span>لون الرمز:</span>
            <input type="color" value={qrFg} onChange={(e) => setQrFg(e.target.value)} className="h-8 w-10 rounded cursor-pointer" />
          </label>
          <label className="flex items-center gap-2">
            <span>الخلفية:</span>
            <input type="color" value={qrBg} onChange={(e) => setQrBg(e.target.value)} className="h-8 w-10 rounded cursor-pointer" />
          </label>
          <label className="flex items-center gap-2">
            <span>التصحيح:</span>
            <select
              value={qrEcc}
              onChange={(e) => setQrEcc(e.target.value as 'L' | 'M' | 'Q' | 'H')}
              className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#141724] px-2 py-1"
            >
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </label>
        </div>

        {qrErr && (
          <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-rose-600 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{qrErr}</span>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-5 flex flex-col items-center justify-center gap-4">
        {qrDataUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="رمز QR" className="h-52 w-52 rounded-xl border border-slate-200 dark:border-white/10" />
            <div className="flex items-center gap-2 text-xs">
              <a
                href={qrDataUrl}
                download="techatlas-qr.png"
                onClick={() => onToolUsed('qr-generator', 'مولد QR')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#8c94ff] px-3.5 py-2 font-bold text-[#111322]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل PNG</span>
              </a>
              <button
                type="button"
                onClick={downloadQrSvg}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-3.5 py-2 font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل SVG</span>
              </button>
            </div>
          </>
        ) : (
          <span className="text-xs text-slate-400">سيظهر رمز QR هنا</span>
        )}
      </div>
    </section>
  );
}
