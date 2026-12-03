'use client';

import Image from 'next/image';

const SAFE_AVATAR_REGEX = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;

interface UserAvatarProps {
  name?: string;
  initials?: string;
  avatarDataUrl?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fallbackClassName?: string;
  className?: string;
}

const SIZE_MAP = {
  xs: { px: 28, cls: 'h-7 w-7 text-[10px]' },
  sm: { px: 32, cls: 'h-8 w-8 text-xs' },
  md: { px: 36, cls: 'h-9 w-9 text-xs' },
  lg: { px: 40, cls: 'h-10 w-10 text-sm' },
  xl: { px: 80, cls: 'h-20 w-20 text-2xl' },
};

export default function UserAvatar({
  name = 'مستخدم',
  initials = 'أ',
  avatarDataUrl,
  size = 'md',
  fallbackClassName = 'bg-gradient-to-br from-[#8c94ff] to-cyan-500 text-[#111322]',
  className = '',
}: UserAvatarProps) {
  const { px, cls } = SIZE_MAP[size];
  const validAvatar =
    typeof avatarDataUrl === 'string' && SAFE_AVATAR_REGEX.test(avatarDataUrl)
      ? avatarDataUrl
      : null;

  if (validAvatar) {
    return (
      <span
        className={`relative inline-flex shrink-0 overflow-hidden rounded-full ring-2 ring-white/25 ${cls} ${className}`}
      >
        <Image
          src={validAvatar}
          alt={name}
          width={px}
          height={px}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${cls} ${fallbackClassName} ${className}`}
      aria-label={name}
    >
      {initials.slice(0, 2)}
    </span>
  );
}
