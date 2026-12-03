import { DEFAULT_FORUM_THEME, isValidForumTheme } from './forum-themes';
import type { ForumThemeId, HardwareProfile } from './types';

const THEME_KEY = 'techAtlasTheme';
const FORUM_THEME_KEY = 'techAtlasForumTheme';
const HARDWARE_KEY = 'techAtlasHardwareProfile';
const AUTH_TOKEN_KEY = 'techAtlasAuthToken';

export const DEFAULT_HARDWARE_PROFILE: HardwareProfile = {
  ramGB: 16,
  vramGB: 8,
  os: 'Windows',
  offlineMode: false,
};

export function loadSavedTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  const saved = localStorage.getItem(THEME_KEY);
  return saved === 'light' ? 'light' : 'dark';
}

export function saveTheme(theme: 'dark' | 'light'): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(THEME_KEY, theme);
}

export function loadSavedForumTheme(): ForumThemeId {
  if (typeof window === 'undefined') return DEFAULT_FORUM_THEME;
  const saved = localStorage.getItem(FORUM_THEME_KEY);
  return isValidForumTheme(saved) ? saved : DEFAULT_FORUM_THEME;
}

export function saveForumTheme(theme: ForumThemeId): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(FORUM_THEME_KEY, theme);
}

export function loadSavedAuthToken(): string | null {
  return null;
}

export function saveAuthToken(_token: string): void {
  void _token;
}

export function clearAuthToken(): void {}

export function loadHardwareProfile(): HardwareProfile {
  if (typeof window === 'undefined') return DEFAULT_HARDWARE_PROFILE;
  try {
    const raw = localStorage.getItem(HARDWARE_KEY);
    if (!raw) return DEFAULT_HARDWARE_PROFILE;
    const parsed = JSON.parse(raw) as Partial<HardwareProfile>;
    return {
      ramGB: Number(parsed.ramGB) > 0 ? Number(parsed.ramGB) : 16,
      vramGB: Number(parsed.vramGB) >= 0 ? Number(parsed.vramGB) : 8,
      os:
        parsed.os === 'Linux' || parsed.os === 'macOS' || parsed.os === 'Windows'
          ? parsed.os
          : 'Windows',
      offlineMode: Boolean(parsed.offlineMode),
    };
  } catch {
    return DEFAULT_HARDWARE_PROFILE;
  }
}

export function saveHardwareProfile(profile: HardwareProfile): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(HARDWARE_KEY, JSON.stringify(profile));
}
