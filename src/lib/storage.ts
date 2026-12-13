import type { AiDailyFortune, AiSettings, UserProfile } from '../types';

const PROFILES_KEY = 'sujian_profiles_v1';
const ACTIVE_PROFILE_KEY = 'sujian_active_profile_v1';
const AI_SETTINGS_KEY = 'sujian_ai_settings_v1';
const FORTUNE_CACHE_KEY = 'sujian_fortune_cache_v1';

export const DEFAULT_PROFILE: UserProfile = {
  id: 'default-self',
  name: '我的命盤',
  birthYear: 1995,
  birthMonth: 8,
  birthDay: 15,
  birthHour: 'unknown',
  gender: 'female',
  relation: '本人',
  createdAt: Date.now(),
};

export const DEFAULT_AI_SETTINGS: AiSettings = {
  apiKey: '',
  model: 'gemini-4-hydrogen',
  tone: 'modern',
};

export function loadProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return [DEFAULT_PROFILE];
    const parsed = JSON.parse(raw) as UserProfile[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [DEFAULT_PROFILE];
  } catch {
    return [DEFAULT_PROFILE];
  }
}

export function saveProfiles(profiles: UserProfile[]): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveProfileId(profiles: UserProfile[]): string {
  try {
    const id = localStorage.getItem(ACTIVE_PROFILE_KEY);
    if (id && profiles.some((p) => p.id === id)) return id;
  } catch {
    // ignore
  }
  return profiles[0]?.id ?? DEFAULT_PROFILE.id;
}

export function saveActiveProfileId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  } catch {
    // ignore
  }
}

export function loadAiSettings(): AiSettings {
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY);
    if (!raw) return DEFAULT_AI_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AiSettings>;
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model:
        parsed.model === 'gemini-3.5-flash-lite' ||
        parsed.model === 'gemini-4-neon' ||
        parsed.model === 'gemini-4-hydrogen'
          ? parsed.model
          : 'gemini-4-hydrogen',
      tone: parsed.tone === 'classical' ? 'classical' : 'modern',
    };
  } catch {
    return DEFAULT_AI_SETTINGS;
  }
}

export function saveAiSettings(settings: AiSettings): void {
  try {
    localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function makeFortuneCacheKey(
  profile: UserProfile,
  dateStr: string,
  settings: AiSettings,
): string {
  return [
    profile.birthYear,
    profile.birthMonth,
    profile.birthDay,
    profile.birthHour,
    profile.gender,
    dateStr,
    settings.model,
    settings.tone,
  ].join('|');
}

export function loadCachedDailyFortune(cacheKey: string): AiDailyFortune | null {
  try {
    const raw = localStorage.getItem(FORTUNE_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, AiDailyFortune>;
    return map[cacheKey] ?? null;
  } catch {
    return null;
  }
}

export function saveCachedDailyFortune(
  cacheKey: string,
  fortune: AiDailyFortune,
): void {
  try {
    const raw = localStorage.getItem(FORTUNE_CACHE_KEY);
    const map: Record<string, AiDailyFortune> = raw ? JSON.parse(raw) : {};
    // Keep cache compact (max 16 entries)
    const keys = Object.keys(map);
    if (keys.length >= 16) {
      delete map[keys[0]];
    }
    map[cacheKey] = fortune;
    localStorage.setItem(FORTUNE_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}
