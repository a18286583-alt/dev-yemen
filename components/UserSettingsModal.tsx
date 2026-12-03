'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  KeyRound,
  Palette,
  Trash2,
  Upload,
  UserCog,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import UserAvatar from '@/components/UserAvatar';
import WaveInputField, { ATLAS_PASSWORD_RULES } from '@/components/WaveInputField';
import { FORUM_THEMES } from '@/lib/forum-themes';
import type { ForumThemeId, UserPublic } from '@/lib/types';

interface UserSettingsModalProps {
  open: boolean;
  currentUser: UserPublic;
  forumTheme: ForumThemeId;
  initialTab?: 'profile' | 'password' | 'forum-theme';
  onClose: () => void;
  onSaveProfile: (payload: {
    name: string;
    email?: string;
    roleTitle: string;
    avatarDataUrl: string | null;
  }) => Promise<boolean>;
  onChangePassword: (payload: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onChangeForumTheme: (themeId: ForumThemeId) => Promise<void> | void;
}

function cropSquareToDataUrl(
  source: HTMLImageElement | HTMLVideoElement,
  srcWidth: number,
  srcHeight: number,
  mirror = false
): string {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const side = Math.min(srcWidth, srcHeight);
  const sx = (srcWidth - side) / 2;
  const sy = (srcHeight - side) / 2;

  ctx.save();
  if (mirror) {
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, sx, sy, side, side, 0, 0, size, size);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.84);
}

export default function UserSettingsModal({
  open,
  currentUser,
  forumTheme,
  initialTab = 'profile',
  onClose,
  onSaveProfile,
  onChangePassword,
  onChangeForumTheme,
}: UserSettingsModalProps) {
  const [tab, setTab] = useState<'profile' | 'password' | 'forum-theme'>(initialTab);

  // Profile tab state
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [roleTitle, setRoleTitle] = useState(currentUser.roleTitle);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    currentUser.avatarDataUrl || null
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Camera capture state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Password tab state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPw, setShowNewPw] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  if (!open) return null;

  const startCamera = async () => {
    setCameraError('');
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError('المتصفح أو الإطار الحالي لا يدعم الوصول المباشر للكاميرا. يمكنك رفع صورة من جهازك.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 512 }, height: { ideal: 512 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
      }, 30);
    } catch {
      setCameraError('تعذر تشغيل الكاميرا أو تم رفض الإذن. يمكنك رفع صورة من ملفاتك بدلاً من ذلك.');
      stopCamera();
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('يرجى الانتظار لحظة حتى تكتمل صورة الكاميرا.');
      return;
    }
    const dataUrl = cropSquareToDataUrl(video, video.videoWidth, video.videoHeight, true);
    if (dataUrl) {
      setAvatarPreview(dataUrl);
      setProfileError('');
    }
    stopCamera();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileError('يرجى اختيار ملف صورة صالح (PNG / JPG / WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      const img = new window.Image();
      img.onload = () => {
        const resized = cropSquareToDataUrl(img, img.width, img.height, false);
        if (resized) {
          setAvatarPreview(resized);
          setProfileError('');
        }
      };
      img.onerror = () => {
        setProfileError('تعذر قراءة ملف الصورة المختار.');
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (name.trim().length < 2) {
      setProfileError('يجب أن لا يقل الاسم عن حرفين.');
      return;
    }
    if (!currentUser.isOwner && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setProfileError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    setProfileError('');
    setSavingProfile(true);
    const ok = await onSaveProfile({
      name: name.trim(),
      ...(currentUser.isOwner ? {} : { email: cleanEmail }),
      roleTitle: roleTitle.trim() || currentUser.roleTitle,
      avatarDataUrl: avatarPreview,
    });
    setSavingProfile(false);
    if (ok) {
      stopCamera();
      onClose();
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!currentPassword) {
      setPasswordFeedback({ type: 'error', text: 'يرجى إدخال كلمة المرور الحالية.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({
        type: 'error',
        text: 'كلمة المرور الجديدة يجب أن تكون 6 محارف على الأقل.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'تأكيد كلمة المرور الجديدة غير متطابق.',
      });
      return;
    }

    setSavingPassword(true);
    const res = await onChangePassword({ currentPassword, newPassword });
    setSavingPassword(false);

    if (!res.ok) {
      setPasswordFeedback({
        type: 'error',
        text: res.error || 'تعذر تغيير كلمة المرور.',
      });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordFeedback({
      type: 'success',
      text: 'تم تحديث كلمة المرور بنجاح وتأمين جلستك.',
    });
  };

  const solidThemes = FORUM_THEMES.filter((t) => t.kind === 'solid');
  const gradientThemes = FORUM_THEMES.filter((t) => t.kind === 'gradient');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      onClick={() => {
        stopCamera();
        onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl border border-slate-200/80 dark:border-white/[0.1] bg-white/95 dark:bg-[#161a29]/95 backdrop-blur-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 dark:border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8c94ff] to-cyan-500 text-white shadow-sm">
              <UserCog className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                إعدادات حساب المستخدم
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-[#8891ad] truncate">
                {currentUser.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1.5 border-b border-slate-200/70 dark:border-white/[0.08] px-5 py-2.5 bg-slate-50/70 dark:bg-white/[0.02]">
          {[
            { id: 'profile' as const, label: 'الصورة والملف', icon: Camera },
            { id: 'password' as const, label: 'كلمة المرور', icon: KeyRound },
            { id: 'forum-theme' as const, label: 'ثيم المنتدى (٥)', icon: Palette },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id !== 'profile') stopCamera();
                  setTab(item.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white dark:bg-[#8c94ff] dark:text-[#111322] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-6 sm:px-7 py-5">
          {tab === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
              {/* Avatar + Camera / Upload */}
              <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.03] p-4">
                <UserAvatar
                  name={name || currentUser.name}
                  initials={(name || currentUser.name).slice(0, 1) || currentUser.initials}
                  avatarDataUrl={avatarPreview}
                  size="xl"
                />

                <div className="flex-1 space-y-2.5 text-center sm:text-right">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      الصورة الشخصية
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-[#8690ab]">
                      ارفع صورة من جهازك أو التقط صورة مباشرة بالكاميرا.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleFileSelected}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#1f2438] px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-200 hover:border-[#8c94ff] cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-indigo-500 dark:text-[#8c94ff]" />
                      <span>رفع صورة</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (cameraActive) stopCamera();
                        else void startCamera();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 dark:bg-[#252a42] border border-indigo-200 dark:border-[#8c94ff]/40 px-3 py-1.5 font-semibold text-indigo-700 dark:text-[#a8afff] hover:opacity-90 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{cameraActive ? 'إغلاق الكاميرا' : 'تصوير بالكاميرا'}</span>
                    </button>

                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={() => setAvatarPreview(null)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 px-2.5 py-1.5 font-semibold text-rose-600 dark:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {cameraError && (
                <div className="rounded-xl border border-amber-300/60 bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-[11px] font-medium text-amber-800 dark:text-amber-300">
                  {cameraError}
                </div>
              )}

              {cameraActive && (
                <div className="rounded-2xl border border-indigo-300/60 dark:border-[#8c94ff]/40 bg-slate-950 p-3 space-y-3">
                  <div className="relative mx-auto aspect-square max-w-[240px] overflow-hidden rounded-2xl border border-white/15 bg-black">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="h-full w-full object-cover -scale-x-100"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={captureFromCamera}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8c94ff] to-cyan-400 px-4 py-2 font-bold text-slate-950 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>التقاط الصورة</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="rounded-xl border border-white/20 px-3.5 py-2 font-semibold text-white/80 hover:bg-white/10 cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}

              <div className="ui-wave-group space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      اسم المستخدم (USER) *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-12 rounded-full border border-slate-300/80 dark:border-[#3a3f54] bg-slate-50 dark:bg-[#121523] px-5 text-sm text-slate-900 dark:text-white outline-none focus:border-slate-900 dark:focus:border-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      المسمى / التخصص
                    </label>
                    <input
                      type="text"
                      maxLength={50}
                      disabled={Boolean(currentUser.isOwner)}
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      className="w-full h-12 rounded-full border border-slate-300/80 dark:border-[#3a3f54] bg-slate-50 dark:bg-[#121523] px-5 text-sm text-slate-900 dark:text-white outline-none focus:border-slate-900 dark:focus:border-white disabled:opacity-60 transition-colors"
                    />
                  </div>
                </div>

                <WaveInputField
                  id="profile-email"
                  name="email"
                  label="البريد الإلكتروني *"
                  type="email"
                  variant="bordered"
                  dir="ltr"
                  autoComplete="email"
                  required
                  disabled={Boolean(currentUser.isOwner)}
                  value={email}
                  onChange={setEmail}
                  placeholder="developer@example.com"
                  helperText={
                    currentUser.isOwner
                      ? 'البريد الإلكتروني الرسمي للمالك محمي ولا يمكن تعديله.'
                      : 'يمكنك تحديث بريدك الإلكتروني مباشرة بتأثير الموجة التفاعلي.'
                  }
                />
              </div>

              {profileError && (
                <p className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 text-rose-700 dark:text-rose-300 font-medium">
                  {profileError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    onClose();
                  }}
                  className="rounded-xl border border-slate-200 dark:border-white/[0.1] px-4 py-2 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] disabled:opacity-50 px-5 py-2 font-bold text-[#111322] cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{savingProfile ? 'جارٍ الحفظ...' : 'حفظ التعديلات'}</span>
                </button>
              </div>
            </form>
          )}

          {tab === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="ui-wave-group space-y-4 text-xs">
              <div className="rounded-2xl border border-slate-200/70 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.03] p-3.5">
                <p className="font-bold text-slate-900 dark:text-white">تغيير كلمة المرور</p>
                <p className="text-[11px] text-slate-500 dark:text-[#8690ab] mt-0.5">
                  أدخل كلمة المرور الحالية ثم اختر كلمة مرور جديدة لا تقل عن 6 محارف.
                </p>
              </div>

              <WaveInputField
                id="profile-current-pw"
                name="current-password"
                label="كلمة المرور الحالية *"
                type="password"
                variant="bordered"
                dir="ltr"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={setCurrentPassword}
                placeholder="أدخل كلمة المرور الحالية..."
                showCapsWarning
              />

              <WaveInputField
                id="profile-new-pw"
                name="new-password"
                label="كلمة المرور الجديدة *"
                type="password"
                variant="bordered"
                dir="ltr"
                autoComplete="new-password"
                required
                minLength={6}
                value={newPassword}
                onChange={setNewPassword}
                placeholder="اختر كلمة مرور جديدة قوية..."
                showPasswordState={showNewPw}
                onToggleShowPassword={setShowNewPw}
                rules={ATLAS_PASSWORD_RULES}
                showStrengthBar
                showCapsWarning
              />

              <WaveInputField
                id="profile-confirm-pw"
                name="confirm-password"
                label="تأكيد كلمة المرور الجديدة *"
                type="password"
                variant="bordered"
                dir="ltr"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="أعد كتابة كلمة المرور الجديدة..."
                showPasswordState={showNewPw}
                onToggleShowPassword={setShowNewPw}
                showStrengthBar={false}
                showCapsWarning
                rules={[
                  {
                    label: 'تطابق كلمة المرور الجديدة',
                    fix: 'تأكد من تطابق كلمة المرور الجديدة مع الحقل السابق.',
                    test: (v) => v.length > 0 && v === newPassword,
                  },
                ]}
              />

              {passwordFeedback && (
                <div
                  className={`rounded-2xl border px-3.5 py-2.5 font-semibold ${
                    passwordFeedback.type === 'success'
                      ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-rose-300 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {passwordFeedback.text}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#8c94ff] hover:bg-[#7b84fb] disabled:opacity-50 px-5 py-2.5 font-bold text-[#111322] cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{savingPassword ? 'جارٍ التحديث...' : 'تحديث كلمة المرور'}</span>
                </button>
              </div>
            </form>
          )}

          {tab === 'forum-theme' && (
            <div className="space-y-4 text-xs">
              <div className="rounded-2xl border border-slate-200/70 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.03] p-3.5">
                <p className="font-bold text-slate-900 dark:text-white">
                  تخصيص ثيم المنتدى بالكامل (٥ ثيمات)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-[#8690ab] mt-0.5">
                  اختر ما يناسبك بين لونين عاديين (٢) وثلاثة تدرجات لونية (٣ Gradient).
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-bold text-slate-500 dark:text-[#8e97b4]">
                  ألوان عادية ({solidThemes.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {solidThemes.map((t) => {
                    const selected = forumTheme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => void onChangeForumTheme(t.id)}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-right transition-all cursor-pointer ${
                          selected
                            ? 'border-[#8c94ff] bg-indigo-50/70 dark:bg-[#25293e] ring-2 ring-[#8c94ff]/30'
                            : 'border-slate-200 dark:border-white/[0.08] hover:border-[#8c94ff]/50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`h-8 w-8 shrink-0 rounded-xl border ${t.swatchClass}`} />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {t.name}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-[#8690ab] truncate">
                              {t.subtitle}
                            </p>
                          </div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#8c94ff] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-bold text-slate-500 dark:text-[#8e97b4]">
                  تدرجات لونية Gradient ({gradientThemes.length})
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  {gradientThemes.map((t) => {
                    const selected = forumTheme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => void onChangeForumTheme(t.id)}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-right transition-all cursor-pointer ${
                          selected
                            ? 'border-[#8c94ff] bg-indigo-50/70 dark:bg-[#25293e] ring-2 ring-[#8c94ff]/30'
                            : 'border-slate-200 dark:border-white/[0.08] hover:border-[#8c94ff]/50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`h-8 w-8 shrink-0 rounded-xl border ${t.swatchClass}`} />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {t.name}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-[#8690ab] truncate">
                              {t.subtitle}
                            </p>
                          </div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#8c94ff] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
