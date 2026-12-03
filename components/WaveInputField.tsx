'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Lock, Mail } from 'lucide-react';
import { attachWaveRipple } from '@/lib/wave-ripple-fx';

export interface WavePasswordRule {
  label: string;
  fix: string;
  test: (value: string) => boolean;
}

export const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '1234567890',
  '0123456789',
  'qwerty',
  'qwerty123',
  'qwertyuiop',
  'abc123',
  'letmein',
  'iloveyou',
  'admin',
  'welcome',
  'monkey',
  'dragon',
  'football',
  '111111',
  '000000',
  'passw0rd',
  'p@ssw0rd',
  'changeme',
  'princess',
  'sunshine',
  'master',
  'login',
  'trustno1',
]);

export const ATLAS_PASSWORD_RULES: WavePasswordRule[] = [
  {
    label: '6 أحرف أو أكثر',
    fix: 'استخدم 6 أحرف على الأقل.',
    test: (v) => v.length >= 6,
  },
  {
    label: 'حرف ورقم على الأقل',
    fix: 'أضف حرفاً ورقماً لتقوية كلمة المرور.',
    test: (v) => /\p{L}/u.test(v) && /\d/.test(v),
  },
  {
    label: 'ليست كلمة مرور شائعة',
    fix: 'كلمة المرور هذه شائعة جداً.',
    test: (v) => v.length > 0 && !COMMON_PASSWORDS.has(v.toLowerCase()),
  },
];

interface WaveInputFieldProps {
  id?: string;
  name?: string;
  label: string;
  type?: 'password' | 'email' | 'text';
  variant?: 'bordered' | 'filled';
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  dir?: 'ltr' | 'rtl';
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  minLength?: number;
  maxLength?: number;
  rules?: WavePasswordRule[];
  showStrengthBar?: boolean;
  showPasswordToggle?: boolean;
  showPasswordState?: boolean;
  onToggleShowPassword?: (next: boolean) => void;
  showCapsWarning?: boolean;
  errorMessage?: string;
  helperText?: string;
  className?: string;
}

export default function WaveInputField({
  id,
  name,
  label,
  type = 'text',
  variant = 'bordered',
  value,
  onChange,
  onBlur,
  placeholder,
  dir = 'ltr',
  autoComplete,
  required,
  disabled = false,
  minLength,
  maxLength,
  rules,
  showStrengthBar,
  showPasswordToggle,
  showPasswordState,
  onToggleShowPassword,
  showCapsWarning = true,
  errorMessage,
  helperText,
  className = '',
}: WaveInputFieldProps) {
  const reactId = useId().replace(/:/g, '');
  const inputId = id || `wave-input-${reactId}`;
  const rulesId = `${inputId}-rules`;
  const msgId = `${inputId}-msg`;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pointerDownRecentRef = useRef(false);

  const [internalShowPw, setInternalShowPw] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [touched, setTouched] = useState(false);
  const [noGl, setNoGl] = useState(false);
  const [pupilX, setPupilX] = useState('0px');

  const isPassword = type === 'password';
  const isEmail = type === 'email';
  const showPassword = isPassword
    ? typeof showPasswordState === 'boolean'
      ? showPasswordState
      : internalShowPw
    : false;
  const effectiveInputType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const canToggleEye = isPassword && (showPasswordToggle ?? true) && !disabled;

  const updatePupilLook = (targetEl?: HTMLInputElement | null) => {
    const el = targetEl || inputRef.current;
    const val = el?.value ?? value;
    const caret = el?.selectionStart ?? val.length;
    const offset = val ? (Math.min(caret, 16) / 16 - 0.5) * 6 : 0;
    setPupilX(`${offset.toFixed(2)}px`);
  };

  useEffect(() => {
    const box = boxRef.current;
    const input = inputRef.current;
    if (!box || !input) return;

    const controller = attachWaveRipple(box, {
      variant,
      borderRadius: 999,
      clipToBounds: false,
      onWebGLUnsupported: () => setNoGl(true),
    });

    const handlePointerDown = (e: PointerEvent) => {
      if (disabled) return;
      pointerDownRecentRef.current = true;
      window.setTimeout(() => {
        pointerDownRecentRef.current = false;
      }, 220);
      controller.rippleAtEvent(e);
    };

    const handleFocus = () => {
      controller.setFocused(true);
      if (!pointerDownRecentRef.current && !disabled) {
        controller.rippleCenter();
      }
    };

    const handleBlur = () => {
      controller.setFocused(false);
    };

    box.addEventListener('pointerdown', handlePointerDown);
    input.addEventListener('focus', handleFocus);
    input.addEventListener('blur', handleBlur);

    return () => {
      box.removeEventListener('pointerdown', handlePointerDown);
      input.removeEventListener('focus', handleFocus);
      input.removeEventListener('blur', handleBlur);
      controller.destroy();
    };
  }, [variant, disabled]);

  const ruleResults = useMemo(() => {
    if (!rules || rules.length === 0) return [];
    return rules.map((r) => r.test(value));
  }, [rules, value]);

  const ruleRatio = useMemo(() => {
    if (!rules || rules.length === 0) return 0;
    const okCount = ruleResults.filter(Boolean).length;
    return okCount / rules.length;
  }, [rules, ruleResults]);

  const failedRuleIndex = ruleResults.indexOf(false);
  const autoRuleError =
    touched && value.length > 0 && failedRuleIndex > -1 && rules
      ? rules[failedRuleIndex].fix
      : '';
  const visibleMsg = errorMessage || autoRuleError;
  const emailValid = isEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleToggleEye = () => {
    if (!canToggleEye) return;
    const input = inputRef.current;
    const s = input?.selectionStart ?? null;
    const e = input?.selectionEnd ?? null;
    const next = !showPassword;
    if (onToggleShowPassword) {
      onToggleShowPassword(next);
    } else {
      setInternalShowPw(next);
    }
    window.requestAnimationFrame(() => {
      if (input && s !== null && e !== null) {
        try {
          input.setSelectionRange(s, e);
        } catch {
          // ignore unsupported selection restoration
        }
      }
      updatePupilLook(input);
    });
  };

  const handleKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isPassword && showCapsWarning) {
      setCapsOn(Boolean(e.getModifierState?.('CapsLock')));
    }
    updatePupilLook(e.currentTarget);
  };

  const shouldRenderLevelBar = Boolean(
    isPassword && (showStrengthBar ?? (rules && rules.length > 0))
  );

  const hasMessageArea = Boolean(visibleMsg || (rules && rules.length > 0));
  const describedBy =
    [rules && rules.length > 0 ? rulesId : '', hasMessageArea ? msgId : '']
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div
      ref={rootRef}
      data-variant={variant}
      data-show={String(showPassword)}
      data-caps={String(capsOn)}
      style={{ ['--px' as string]: pupilX }}
      className={`ui-field ui-pass ${noGl ? 'ui-nogl' : ''} ${
        disabled ? 'opacity-65' : ''
      } ${className}`}
    >
      <label htmlFor={inputId} className="ui-field__label text-xs font-semibold">
        {label}
      </label>

      <div ref={boxRef} className="ui-field__box">
        {shouldRenderLevelBar && (
          <span className="ui-pass__level" aria-hidden="true">
            <i
              style={{
                ['--lv' as string]: value ? Math.max(ruleRatio, 0.08) : 0,
                ['--lvc' as string]:
                  ruleRatio >= 1
                    ? 'var(--ui-ok)'
                    : ruleRatio > 0.4
                      ? 'var(--ui-warn)'
                      : 'var(--ui-bad)',
              }}
            />
          </span>
        )}

        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type={effectiveInputType}
          dir={dir}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          minLength={minLength}
          maxLength={maxLength}
          value={value}
          placeholder={placeholder}
          aria-describedby={describedBy}
          onChange={(e) => {
            onChange(e.target.value);
            updatePupilLook(e.currentTarget);
          }}
          onFocus={(e) => updatePupilLook(e.currentTarget)}
          onClick={(e) => updatePupilLook(e.currentTarget)}
          onKeyDown={handleKeyEvent}
          onKeyUp={handleKeyEvent}
          onBlur={() => {
            setTouched(true);
            setCapsOn(false);
            onBlur?.();
          }}
          className={`ui-field__input ${dir === 'ltr' ? 'text-left' : 'text-right'}`}
        />

        {isPassword && showCapsWarning && (
          <span className="ui-pass__caps" role="status">
            {capsOn ? 'Caps Lock' : ''}
          </span>
        )}

        {canToggleEye && (
          <button
            type="button"
            className="ui-pass__eye"
            aria-pressed={showPassword}
            aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
            onPointerDown={(e) => e.preventDefault()}
            onClick={handleToggleEye}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <g className="ui-pass__shut">
                <path d="M2.5 9q7.5 6.5 15 0" />
                <path d="M5.2 12.4l-1.1 1.9M10 13.6v2.3M14.8 12.4l1.1 1.9" />
              </g>
              <g className="ui-pass__open">
                <path d="M2 10q8-7.6 16 0-8 7.6-16 0z" />
                <circle className="ui-pass__pupil" cx="10" cy="10" r="2.5" />
              </g>
            </svg>
          </button>
        )}

        {isEmail && (
          <span
            className={`relative z-[1] ml-2.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
              emailValid
                ? 'bg-emerald-500/15 text-emerald-500 scale-105'
                : 'text-slate-400 dark:text-[#7e87a4]'
            }`}
            aria-hidden="true"
          >
            {disabled ? (
              <Lock className="w-3.5 h-3.5" />
            ) : emailValid ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Mail className="w-3.5 h-3.5" />
            )}
          </span>
        )}
      </div>

      {rules && rules.length > 0 && (
        <ul id={rulesId} className="ui-pass__rules">
          {rules.map((rule, idx) => (
            <li key={rule.label} data-ok={String(Boolean(ruleResults[idx]))}>
              <svg className="ui-pass__tick" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="8.5" />
                <path pathLength={1} d="M6.2 10.4l2.6 2.6 5-5.2" />
              </svg>
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>
      )}

      {helperText && !visibleMsg && (
        <p className="mt-1.5 mr-1 text-[11px] text-slate-500 dark:text-[#8690ab]">{helperText}</p>
      )}

      {hasMessageArea && (
        <p id={msgId} className="ui-field__msg" data-on={String(Boolean(visibleMsg))} aria-live="polite">
          {visibleMsg}
        </p>
      )}
    </div>
  );
}
