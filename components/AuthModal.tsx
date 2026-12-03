'use client';

import { useState } from 'react';
import { LogIn, UserPlus, X, Sparkles } from 'lucide-react';
import WaveInputField, { ATLAS_PASSWORD_RULES } from '@/components/WaveInputField';
import type { UserPublic } from '@/lib/types';

interface AuthModalProps {
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onAuthenticated: (user: UserPublic, token: string) => void;
}

export default function AuthModal({
  initialMode = 'login',
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestRegister, setSuggestRegister] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuggestRegister(false);

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (mode === 'register' && cleanName.length < 2) {
      setError('يرجى إدخال الاسم الكامل (حرفان على الأقل).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (password.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }

    setLoading(true);

    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? { name: cleanName, email: cleanEmail, password, roleTitle: roleTitle.trim() }
          : { email: cleanEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'TechAtlas',
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        user?: UserPublic;
        token?: string;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.user || !data.token) {
        setError(data.error || 'تعذر إتمام العملية، يرجى المحاولة مرة أخرى.');
        if (data.code === 'USER_NOT_FOUND') {
          setSuggestRegister(true);
        }
        return;
      }

      onAuthenticated(data.user, data.token);
      onClose();
    } catch {
      setError('حدث خطأ في الاتصال بالخادم. تأكد من استمرار تشغيل الخادم.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] overflow-y-auto overflow-x-hidden rounded-3xl border border-slate-200/80 dark:border-white/[0.1] bg-white/95 dark:bg-[#161a29]/95 backdrop-blur-2xl px-6 sm:px-7 py-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.06] pb-3.5 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8c94ff]/20 text-[#8c94ff]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                بوابة حسابات أطلس التقنية
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-[#838ba7]">
                انشر مشاريعك وبيئات العمل وتفاعل مع مجتمع المطورين
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 dark:bg-[#111422] p-1 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setSuggestRegister(false);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white dark:bg-[#25293e] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-[#838ba7]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>تسجيل الدخول</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setSuggestRegister(false);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-white dark:bg-[#25293e] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-[#838ba7]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>إنشاء حساب جديد</span>
          </button>
        </div>

        <form noValidate onSubmit={(e) => void handleSubmit(e)} className="ui-wave-group space-y-4 text-xs">
          {mode === 'register' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: أحمد المنصور"
                  className="w-full h-12 rounded-full border border-slate-300/80 dark:border-[#3a3f54] bg-slate-50 dark:bg-[#121523] px-5 text-sm text-slate-900 dark:text-white outline-none focus:border-slate-900 dark:focus:border-white transition-colors"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  التخصص التقني (اختياري)
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="مطور ويب، مهندس AI..."
                  className="w-full h-12 rounded-full border border-slate-300/80 dark:border-[#3a3f54] bg-slate-50 dark:bg-[#121523] px-5 text-sm text-slate-900 dark:text-white outline-none focus:border-slate-900 dark:focus:border-white transition-colors"
                />
              </div>
            </div>
          )}

          <WaveInputField
            key={`auth-email-${mode}`}
            id={`auth-email-${mode}`}
            name="email"
            label="البريد الإلكتروني *"
            type="email"
            variant="bordered"
            dir="ltr"
            autoComplete="email"
            required
            value={email}
            onChange={setEmail}
            placeholder="developer@example.com"
          />

          <WaveInputField
            key={`auth-password-${mode}`}
            id={`auth-password-${mode}`}
            name="password"
            label="كلمة المرور *"
            type="password"
            variant="bordered"
            dir="ltr"
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={setPassword}
            placeholder={mode === 'register' ? 'اختر كلمة مرور قوية...' : 'أدخل كلمة المرور...'}
            rules={mode === 'register' ? ATLAS_PASSWORD_RULES : undefined}
            showStrengthBar={mode === 'register'}
            showCapsWarning
          />

          {error && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-rose-500 dark:text-rose-400 font-semibold space-y-2">
              <p>{error}</p>
              {suggestRegister && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setSuggestRegister(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 hover:bg-indigo-500/30 px-3 py-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-200 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>إنشاء الحساب الآن بهذا البريد</span>
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#8c94ff] hover:bg-[#7b84fb] disabled:opacity-60 py-3 text-xs font-bold text-[#111322] shadow-lg shadow-indigo-500/20 transition-all cursor-pointer"
          >
            {loading
              ? 'جارٍ التحقق...'
              : mode === 'register'
                ? 'إنشاء الحساب والدخول'
                : 'تسجيل الدخول'}
          </button>
        </form>
      </div>
    </div>
  );
}
