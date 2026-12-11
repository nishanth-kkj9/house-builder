export const TM_SETTINGS_KEY = 'tm_settings_v1';
export const MAX_HISTORY_ENTRIES = 100;

export type QualityPreset = 'auto' | 'high' | 'low';
export type SeasonLockMode = 'cycle' | 'spring' | 'summer' | 'autumn' | 'winter';

export interface GameSettings {
  master: number;
  music: number;
  sfx: number;
  ambience: number;
  quality: QualityPreset;
  ambientOcclusion: boolean;
  fov: number;
  allowEventsInSandbox: boolean;
  seasonLock: SeasonLockMode;
  reducedMotion: boolean;
  colorblindGhosts: boolean;
  uiScale: number;
  keymap: Record<string, string>;
}

export const DEFAULT_KEYMAP: Record<string, string> = {
  rotate: 'KeyR',
  move: 'KeyG',
  demolish: 'KeyX',
  undo: 'KeyZ',
  cutaway: 'KeyC',
  walk: 'KeyV',
  lighting: 'KeyL',
  focus: 'KeyF',
  mute: 'KeyM',
  dock: 'KeyH',
  pause: 'KeyP',
};

export const DEFAULT_SETTINGS: GameSettings = {
  master: 0.85,
  music: 0.6,
  sfx: 0.85,
  ambience: 0.55,
  quality: 'auto',
  ambientOcclusion: true,
  fov: 46,
  allowEventsInSandbox: false,
  seasonLock: 'cycle',
  reducedMotion: false,
  colorblindGhosts: false,
  uiScale: 1,
  keymap: { ...DEFAULT_KEYMAP },
};

function clampUnit(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

function clampScale(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0.85, Math.min(1.25, Math.round(value * 100) / 100));
}

function clampFov(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(30, Math.min(85, Math.round(value)));
}

export function normalizeSettings(raw: Partial<GameSettings> | null | undefined): GameSettings {
  const input = raw && typeof raw === 'object' ? raw : {};
  const quality: QualityPreset =
    input.quality === 'high' || input.quality === 'low' || input.quality === 'auto'
      ? input.quality
      : DEFAULT_SETTINGS.quality;

  const seasonLock: SeasonLockMode =
    input.seasonLock === 'spring' ||
    input.seasonLock === 'summer' ||
    input.seasonLock === 'autumn' ||
    input.seasonLock === 'winter' ||
    input.seasonLock === 'cycle'
      ? input.seasonLock
      : DEFAULT_SETTINGS.seasonLock;

  const keymap: Record<string, string> = { ...DEFAULT_KEYMAP };
  if (input.keymap && typeof input.keymap === 'object') {
    for (const [action, code] of Object.entries(input.keymap)) {
      if (typeof action === 'string' && typeof code === 'string' && code.length > 0 && code.length <= 24) {
        keymap[action] = code;
      }
    }
  }

  return {
    master: clampUnit(input.master, DEFAULT_SETTINGS.master),
    music: clampUnit(input.music, DEFAULT_SETTINGS.music),
    sfx: clampUnit(input.sfx, DEFAULT_SETTINGS.sfx),
    ambience: clampUnit(input.ambience, DEFAULT_SETTINGS.ambience),
    quality,
    ambientOcclusion:
      typeof input.ambientOcclusion === 'boolean'
        ? input.ambientOcclusion
        : DEFAULT_SETTINGS.ambientOcclusion,
    fov: clampFov(input.fov, DEFAULT_SETTINGS.fov),
    allowEventsInSandbox:
      typeof input.allowEventsInSandbox === 'boolean'
        ? input.allowEventsInSandbox
        : DEFAULT_SETTINGS.allowEventsInSandbox,
    seasonLock,
    reducedMotion:
      typeof input.reducedMotion === 'boolean'
        ? input.reducedMotion
        : DEFAULT_SETTINGS.reducedMotion,
    colorblindGhosts:
      typeof input.colorblindGhosts === 'boolean'
        ? input.colorblindGhosts
        : DEFAULT_SETTINGS.colorblindGhosts,
    uiScale: clampScale(input.uiScale, DEFAULT_SETTINGS.uiScale),
    keymap,
  };
}

export function parseSettings(rawJson: string | null): GameSettings {
  if (!rawJson) {
    return normalizeSettings(DEFAULT_SETTINGS);
  }
  try {
    const parsed = JSON.parse(rawJson) as Partial<GameSettings>;
    return normalizeSettings(parsed);
  } catch {
    return normalizeSettings(DEFAULT_SETTINGS);
  }
}

export function loadSettings(): GameSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return normalizeSettings(DEFAULT_SETTINGS);
    }
    const raw = window.localStorage.getItem(TM_SETTINGS_KEY);
    if (!raw && typeof window.matchMedia === 'function') {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return normalizeSettings({ ...DEFAULT_SETTINGS, reducedMotion: prefersReduced });
    }
    return parseSettings(raw);
  } catch {
    return normalizeSettings(DEFAULT_SETTINGS);
  }
}

export function saveSettings(settings: GameSettings): GameSettings {
  const normalized = normalizeSettings(settings);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(TM_SETTINGS_KEY, JSON.stringify(normalized));
    }
  } catch {
    // Ignore storage quota or private-browsing errors
  }
  return normalized;
}

export function pushCappedHistory<T>(
  stack: readonly T[],
  entry: T,
  maxEntries = MAX_HISTORY_ENTRIES,
): T[] {
  const cap = Math.max(1, Math.floor(maxEntries));
  const next = [...stack, entry];
  if (next.length > cap) {
    return next.slice(next.length - cap);
  }
  return next;
}
