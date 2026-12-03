'use client';

export type WaveRippleVariant = 'filled' | 'bordered' | 'overlay';

export interface WaveRipplePreset {
  speed: number;
  duration: number;
  pulses: number;
  gap: number;
  decay: number;
  focusRate: number;
  wavelength: number;
  width: number;
  warp: number;
  idle: number;
  focusTh: number;
  thPulse: number;
  glow: number;
  hi: number;
  lo: number;
  click: number;
}

export const WAVE_RIPPLE_DEFAULT_PRESET: WaveRipplePreset = {
  speed: 310,
  duration: 5.5,
  pulses: 1,
  gap: 0.05,
  decay: 2.45,
  focusRate: 30,
  wavelength: 81,
  width: 27,
  warp: 9,
  idle: 1.2,
  focusTh: 3.4,
  thPulse: 1.6,
  glow: 0.65,
  hi: 0.36,
  lo: 0.45,
  click: 1.35,
};

export const WAVE_RIPPLE_OVERLAY_PRESET: WaveRipplePreset = {
  ...WAVE_RIPPLE_DEFAULT_PRESET,
  speed: 360,
  duration: 2.35,
  pulses: 2,
  gap: 0.14,
  decay: 2.1,
  wavelength: 74,
  width: 30,
  warp: 4,
  idle: 0,
  focusTh: 2.4,
  thPulse: 2.2,
  glow: 0.72,
  hi: 0.42,
  lo: 0.44,
  click: 1.4,
};

export interface WaveRippleOptions {
  variant?: WaveRippleVariant;
  preset?: Partial<WaveRipplePreset>;
  borderRadius?: number;
  clipToBounds?: boolean;
  inkColor?: string;
  hiColor?: string;
  loColor?: string;
  onWebGLUnsupported?: () => void;
}

export interface WaveRippleController {
  ripple: (x: number, y: number, overrideInk?: string) => void;
  rippleCenter: (overrideInk?: string) => void;
  rippleAtEvent: (
    e: { clientX: number; clientY: number } | null | undefined,
    overrideInk?: string
  ) => void;
  setFocused: (focused: boolean) => void;
  poke: () => void;
  destroy: () => void;
}

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_canvas,u_box,u_click;
uniform float u_pad,u_t,u_amp,u_focus,u_variant,u_dpr,u_radius;
uniform float u_speed,u_k,u_g,u_pulses,u_gap,u_decay,u_dur,u_warp,u_idle,u_fth,u_thp,u_glow,u_hib,u_lob;
uniform vec3 u_ink,u_fill,u_fillf,u_line,u_hi,u_lo;
vec4 over(vec4 d,vec3 c,float a){return vec4(c*a,a)+d*(1.-a);}
float rbox(vec2 p,vec2 h,float r){
  float rad=min(r,min(h.x,h.y));
  vec2 d=abs(p)-(h-vec2(rad));
  return length(max(d,0.))+min(max(d.x,d.y),0.)-rad;
}
void main(){
  vec2 f=vec2(gl_FragCoord.x,u_canvas.y*u_dpr-gl_FragCoord.y)/u_dpr;
  vec2 p=f-vec2(u_pad);
  vec2 h=u_box*.5;
  vec2 dv=p-u_click;
  float d=length(dv);
  vec2 dir=dv/max(d,1.);
  float w=0.;
  for(int i=0;i<6;i++){
    if(float(i)>=u_pulses)break;
    float ti=u_t-float(i)*u_gap;
    if(ti>0.){
      float x=d-ti*u_speed;
      w+=cos(x*u_k)*exp(-x*x*u_g)*exp(-ti*u_decay)*(1.-.15*float(i));
    }
  }
  w*=u_amp*(1.-smoothstep(u_dur*.7,u_dur,u_t));
  vec2 q=p-dir*(w*u_warp);
  float s=rbox(q-h,h,u_radius);
  float inside=1.-smoothstep(-.8,.8,s);
  vec4 col=vec4(0.);
  if(u_variant<.5){
    col=over(col,mix(u_fill,u_fillf,u_focus),inside);
    col=over(col,u_hi,inside*u_hib*clamp(w,0.,1.));
    col=over(col,u_lo,inside*u_lob*clamp(-w,0.,1.));
  }else if(u_variant<1.5){
    float activeGlow=max(u_focus,clamp(abs(w)*1.4,0.,1.));
    col=over(col,mix(u_fill,u_fillf,u_focus),inside*.35);
    col=over(col,u_hi,inside*u_hib*.7*clamp(w,0.,1.));
    col=over(col,u_lo,inside*u_lob*.55*clamp(-w,0.,1.));
    col=over(col,u_ink,inside*.24*abs(w));
    float th=mix(u_idle,u_fth,u_focus)+u_thp*abs(w);
    float st=(1.-smoothstep(th*.5-.7,th*.5+.7,abs(s+th*.5+.4)))*smoothstep(0.,.4,th);
    col=over(col,mix(u_line,u_ink,activeGlow),st);
    float gw=exp(-max(s,0.)/7.)*u_glow*abs(w)*activeGlow;
    col=over(col,u_ink,clamp(gw,0.,1.)*(1.-inside));
  }else{
    float waveEnv=clamp(abs(w)*2.2,0.,1.);
    col=over(col,u_hi,inside*u_hib*.82*clamp(w,0.,1.));
    col=over(col,u_lo,inside*u_lob*.65*clamp(-w,0.,1.));
    col=over(col,u_ink,inside*.32*waveEnv);
    float th=u_focus*u_fth+u_thp*abs(w);
    float st=(1.-smoothstep(th*.5-.7,th*.5+.7,abs(s+th*.5+.25)))*smoothstep(0.,.25,th);
    col=over(col,u_ink,st*waveEnv);
    float innerEdge=exp(-max(-s,0.)/16.)*u_glow*clamp(abs(w)*1.8,0.,1.)*inside;
    col=over(col,u_ink,clamp(innerEdge,0.,1.));
  }
  gl_FragColor=col;
}`;

const UNIFORM_NAMES = [
  'canvas',
  'box',
  'pad',
  'click',
  't',
  'amp',
  'focus',
  'variant',
  'dpr',
  'radius',
  'ink',
  'fill',
  'fillf',
  'line',
  'hi',
  'lo',
  'speed',
  'k',
  'g',
  'pulses',
  'gap',
  'decay',
  'dur',
  'warp',
  'idle',
  'fth',
  'thp',
  'glow',
  'hib',
  'lob',
] as const;

let colorProbe: CanvasRenderingContext2D | null = null;
function getColorProbe(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!colorProbe) {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    colorProbe = c.getContext('2d', { willReadFrequently: true });
  }
  return colorProbe;
}

function resolveColorRgb(
  el: HTMLElement,
  cssVarName: string,
  overrideColor?: string
): [number, number, number] {
  const probe = getColorProbe();
  if (!probe) return [0.55, 0.58, 1];
  const raw =
    overrideColor || getComputedStyle(el).getPropertyValue(cssVarName).trim() || '#888888';
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = raw;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

function createProgram(cv: HTMLCanvasElement) {
  const gl = cv.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl || gl.isContextLost()) return null;

  const compile = (type: number, source: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VS);
  const fs = compile(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const loc = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const name of UNIFORM_NAMES) {
    uniforms[name] = gl.getUniformLocation(program, `u_${name}`);
  }

  return { gl, uniforms, program, vs, fs, buf };
}

function detectBorderRadius(el: HTMLElement, explicit?: number): number {
  if (typeof explicit === 'number' && Number.isFinite(explicit)) return explicit;
  const raw = parseFloat(getComputedStyle(el).borderTopLeftRadius || '0');
  return Number.isFinite(raw) && raw > 0 ? raw : 16;
}

/**
 * Attaches the WebGL liquid wave ripple shader to any HTML box/container element.
 * Dynamically creates and manages its own <canvas> so React StrictMode remounts
 * never encounter a poisoned/lost WebGL context.
 */
export function attachWaveRipple(
  box: HTMLElement,
  options: WaveRippleOptions = {}
): WaveRippleController {
  const variant: WaveRippleVariant = options.variant || 'bordered';
  const basePreset =
    variant === 'overlay' ? WAVE_RIPPLE_OVERLAY_PRESET : WAVE_RIPPLE_DEFAULT_PRESET;
  const preset: WaveRipplePreset = { ...basePreset, ...(options.preset || {}) };
  const variantNum = variant === 'filled' ? 0 : variant === 'bordered' ? 1 : 2;
  const clipToBounds = options.clipToBounds ?? variant === 'overlay';

  let setRelativePosition = false;
  if (getComputedStyle(box).position === 'static') {
    box.style.position = 'relative';
    setRelativePosition = true;
  }

  const cv = document.createElement('canvas');
  cv.className = 'ui-field__fx';
  cv.setAttribute('aria-hidden', 'true');
  if (variant === 'overlay') {
    cv.style.zIndex = '20';
  }
  box.prepend(cv);

  const bundle = createProgram(cv);
  if (!bundle) {
    cv.remove();
    if (setRelativePosition && !box.querySelector(':scope > .ui-field__fx')) {
      box.style.position = '';
    }
    options.onWebGLUnsupported?.();
    return {
      ripple() {},
      rippleCenter() {},
      rippleAtEvent() {},
      setFocused() {},
      poke() {},
      destroy() {},
    };
  }

  const { gl, uniforms, program, vs, fs, buf } = bundle;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.35 : 1;

  let activeInkOverride = options.inkColor;
  const colors = {
    ink: [1, 1, 1] as [number, number, number],
    hi: [1, 1, 1] as [number, number, number],
    lo: [0, 0, 0] as [number, number, number],
    fill: [0.16, 0.16, 0.18] as [number, number, number],
    fillf: [0.22, 0.22, 0.24] as [number, number, number],
    line: [0.23, 0.23, 0.25] as [number, number, number],
  };

  const refreshColors = () => {
    colors.ink = resolveColorRgb(box, '--ui-ink', activeInkOverride);
    colors.hi = resolveColorRgb(box, '--ui-hi', options.hiColor);
    colors.lo = resolveColorRgb(box, '--ui-lo', options.loColor);
    colors.fill = resolveColorRgb(box, '--ui-fill');
    colors.fillf = resolveColorRgb(box, '--ui-fill-f');
    colors.line = resolveColorRgb(box, '--ui-line');
  };

  let pad = clipToBounds ? 0 : 20;
  let width = 0;
  let height = 0;
  let radius = 24;
  let focusVal = variant === 'overlay' ? 1 : 0;
  let targetFocus = variant === 'overlay' ? 1 : 0;
  let rip = { x: 0, y: 0, t0: 0, amp: 0 };
  let rafId = 0;
  let lastTime = 0;
  let disposed = false;

  const drawFrame = (now: number) => {
    if (disposed || width <= 0 || height <= 0 || gl.isContextLost()) return false;
    const t = Math.max(0.0001, (now - rip.t0) / 1000);
    const run = rip.amp > 0 && t < preset.duration;

    const setF1 = (key: string, val: number) => {
      const loc = uniforms[key];
      if (loc) gl.uniform1f(loc, val);
    };

    if (uniforms.canvas) gl.uniform2f(uniforms.canvas, width + pad * 2, height + pad * 2);
    if (uniforms.box) gl.uniform2f(uniforms.box, width, height);
    if (uniforms.click) gl.uniform2f(uniforms.click, rip.x, rip.y);

    setF1('pad', pad);
    setF1('t', run ? t : 99);
    setF1('amp', run ? rip.amp : 0);
    setF1('focus', focusVal);
    setF1('variant', variantNum);
    setF1('dpr', dpr);
    setF1('radius', radius);
    setF1('speed', preset.speed);
    setF1('k', (Math.PI * 2) / preset.wavelength);
    setF1('g', 1 / (2 * preset.width * preset.width));
    setF1('pulses', preset.pulses);
    setF1('gap', preset.gap);
    setF1('decay', preset.decay);
    setF1('dur', preset.duration);
    setF1('warp', preset.warp);
    setF1('idle', preset.idle);
    setF1('fth', preset.focusTh);
    setF1('thp', preset.thPulse);
    setF1('glow', preset.glow);
    setF1('hib', preset.hi);
    setF1('lob', preset.lo);

    (['ink', 'fill', 'fillf', 'line', 'hi', 'lo'] as const).forEach((key) => {
      const loc = uniforms[key];
      if (loc) gl.uniform3fv(loc, colors[key]);
    });

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return run;
  };

  const tick = (now: number) => {
    if (disposed) return;
    const dt = Math.max(0.001, Math.min((now - lastTime) / 1000, 0.05));
    lastTime = now;
    focusVal += (targetFocus - focusVal) * (1 - Math.exp(-dt * preset.focusRate));
    if (Math.abs(targetFocus - focusVal) < 0.003) focusVal = targetFocus;

    const keepRunning = drawFrame(now) || focusVal !== targetFocus;
    rafId = keepRunning ? window.requestAnimationFrame(tick) : 0;
  };

  const kick = () => {
    if (disposed) return;
    if (!rafId) {
      refreshColors();
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const resize = () => {
    if (disposed) return;
    pad = clipToBounds
      ? 0
      : Math.min(22, Math.ceil(10 + preset.warp * Math.max(preset.click, 1) * 0.9));
    width = box.offsetWidth;
    height = box.offsetHeight;
    radius = detectBorderRadius(box, options.borderRadius);
    if (width <= 0 || height <= 0) return;

    const cw = width + pad * 2;
    const ch = height + pad * 2;
    cv.style.left = `${-pad}px`;
    cv.style.top = `${-pad}px`;
    cv.style.width = `${cw}px`;
    cv.style.height = `${ch}px`;
    cv.width = Math.round(cw * dpr);
    cv.height = Math.round(ch * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    refreshColors();
    drawFrame(performance.now());
  };

  const onContextLost = (e: Event) => {
    if (!disposed) {
      e.preventDefault();
    }
  };
  cv.addEventListener('webglcontextlost', onContextLost);

  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onThemeChange = () => {
    refreshColors();
    kick();
  };

  const themeObserver = new MutationObserver(() => {
    refreshColors();
    kick();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-theme'],
  });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(box);
  mq.addEventListener('change', onThemeChange);
  resize();

  const ripple = (x: number, y: number, overrideInk?: string) => {
    if (disposed) return;
    const amp = preset.click * calm;
    if (amp <= 0) return;
    if (overrideInk !== undefined) {
      activeInkOverride = overrideInk;
    } else if (options.inkColor !== undefined) {
      activeInkOverride = options.inkColor;
    }
    refreshColors();
    rip = { x, y, t0: performance.now(), amp };
    kick();
  };

  const rippleCenter = (overrideInk?: string) => {
    ripple(width * 0.5 || box.offsetWidth * 0.5, height * 0.5 || box.offsetHeight * 0.5, overrideInk);
  };

  const rippleAtEvent = (
    e: { clientX: number; clientY: number } | null | undefined,
    overrideInk?: string
  ) => {
    if (!e || (e.clientX === 0 && e.clientY === 0)) {
      rippleCenter(overrideInk);
      return;
    }
    const r = box.getBoundingClientRect();
    ripple(e.clientX - r.left, e.clientY - r.top, overrideInk);
  };

  return {
    ripple,
    rippleCenter,
    rippleAtEvent,
    setFocused: (focused: boolean) => {
      targetFocus = focused ? 1 : 0;
      kick();
    },
    poke: () => {
      resize();
      kick();
    },
    destroy: () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      cv.removeEventListener('webglcontextlost', onContextLost);
      mq.removeEventListener('change', onThemeChange);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      cv.remove();
      if (!gl.isContextLost()) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      if (setRelativePosition && !box.querySelector(':scope > .ui-field__fx')) {
        box.style.position = '';
      }
    },
  };
}

// Active on-demand transient controllers per element so repeated clicks never leak WebGL contexts
const transientMap = new WeakMap<
  HTMLElement,
  { controller: WaveRippleController; timerId: number }
>();

/**
 * Triggers a one-shot WebGL liquid wave ripple overlay on ANY DOM container or element,
 * then automatically tears down the WebGL context once the wave settles.
 * Zero idle WebGL contexts — safe for hundreds of cards across the UI.
 */
export function triggerWaveOnElement(
  el: HTMLElement | null | undefined,
  origin?: { clientX: number; clientY: number } | { x: number; y: number } | null,
  options: Omit<WaveRippleOptions, 'variant'> = {}
) {
  if (!el || typeof window === 'undefined') return;

  const prev = transientMap.get(el);
  if (prev) {
    window.clearTimeout(prev.timerId);
    prev.controller.destroy();
    transientMap.delete(el);
  }

  const preset = { ...WAVE_RIPPLE_OVERLAY_PRESET, ...(options.preset || {}) };
  let fallbackUsed = false;

  const controller = attachWaveRipple(el, {
    ...options,
    variant: 'overlay',
    preset,
    clipToBounds: options.clipToBounds ?? true,
    onWebGLUnsupported: () => {
      fallbackUsed = true;
    },
  });

  if (fallbackUsed) {
    // Graceful CSS ripple fallback when WebGL is unavailable
    el.classList.add('ui-wave-fallback-pulse');
    window.setTimeout(() => el.classList.remove('ui-wave-fallback-pulse'), 650);
    return;
  }

  if (origin && 'clientX' in origin) {
    controller.rippleAtEvent(origin, options.inkColor);
  } else if (origin && 'x' in origin) {
    controller.ripple(origin.x, origin.y, options.inkColor);
  } else {
    controller.rippleCenter(options.inkColor);
  }

  const ttl = Math.round(preset.duration * 1000) + 140;
  const timerId = window.setTimeout(() => {
    controller.destroy();
    if (transientMap.get(el)?.timerId === timerId) {
      transientMap.delete(el);
    }
  }, ttl);

  transientMap.set(el, { controller, timerId });
}

/**
 * Convenience helper for any click handler inside a container (e.g. Favorite button click).
 * Finds the closest ancestor matching `containerSelector` (defaults to `[data-wave-container]`),
 * falling back to `event.currentTarget`, and launches the WebGL wave from the exact click coordinates.
 */
export function triggerWaveFromEvent(
  event: { currentTarget: EventTarget | null; clientX?: number; clientY?: number },
  options: Omit<WaveRippleOptions, 'variant'> & { containerSelector?: string } = {}
) {
  const target = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
  if (!target) return;

  const selector = options.containerSelector || '[data-wave-container]';
  const container = (target.closest(selector) as HTMLElement | null) || target;

  const origin =
    typeof event.clientX === 'number' && typeof event.clientY === 'number'
      ? { clientX: event.clientX, clientY: event.clientY }
      : null;

  triggerWaveOnElement(container, origin, options);
}
