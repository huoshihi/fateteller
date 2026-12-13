import type {
  AiDailyFortune,
  AiSettings,
  DailyTodoItem,
  DrawnLotRecord,
  JournalEntry,
  SuJianBackupPayload,
  UserProfile,
} from '../types';

const PROFILES_KEY = 'sujian_profiles_v1';
const ACTIVE_PROFILE_KEY = 'sujian_active_profile_v1';
const AI_SETTINGS_KEY = 'sujian_ai_settings_v1';
const FORTUNE_CACHE_KEY = 'sujian_fortune_cache_v1';
const TODOS_KEY = 'sujian_todos_v1';
const JOURNAL_KEY = 'sujian_journal_v1';
const DRAWN_LOTS_KEY = 'sujian_drawn_lots_v1';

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

export function loadTodos(): DailyTodoItem[] {
  try {
    const raw = localStorage.getItem(TODOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DailyTodoItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTodos(todos: DailyTodoItem[]): void {
  try {
    localStorage.setItem(TODOS_KEY, JSON.stringify(todos.slice(-150)));
  } catch {
    // ignore
  }
}

export function loadJournalEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(JOURNAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as JournalEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveJournalEntries(entries: JournalEntry[]): void {
  try {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function loadDrawnLots(): Record<string, DrawnLotRecord> {
  try {
    const raw = localStorage.getItem(DRAWN_LOTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, DrawnLotRecord>;
  } catch {
    return {};
  }
}

export function saveDrawnLots(map: Record<string, DrawnLotRecord>): void {
  try {
    const keys = Object.keys(map);
    if (keys.length > 60) {
      for (const k of keys.slice(0, keys.length - 60)) {
        delete map[k];
      }
    }
    localStorage.setItem(DRAWN_LOTS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

/**
 * Exports all local user data as a portable JSON backup.
 * Deliberately excludes Gemini API keys for security.
 */
export function buildBackupPayload(params: {
  profiles: UserProfile[];
  journal: JournalEntry[];
  todos: DailyTodoItem[];
  drawnLots: Record<string, DrawnLotRecord>;
}): SuJianBackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profiles: params.profiles,
    journal: params.journal,
    todos: params.todos,
    drawnLots: params.drawnLots,
  };
}

export function parseBackupPayload(jsonText: string): SuJianBackupPayload {
  const parsed = JSON.parse(jsonText) as Partial<SuJianBackupPayload>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('備份檔案格式不正確。');
  }
  if (!Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
    throw new Error('備份檔案中找不到有效的命盤資料。');
  }
  return {
    version: 1,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    profiles: parsed.profiles,
    journal: Array.isArray(parsed.journal) ? parsed.journal : [],
    todos: Array.isArray(parsed.todos) ? parsed.todos : [],
    drawnLots:
      parsed.drawnLots && typeof parsed.drawnLots === 'object'
        ? parsed.drawnLots
        : {},
  };
}
