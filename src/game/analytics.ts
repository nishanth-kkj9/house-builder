export const ANALYTICS_STORAGE_KEY = 'tm_analytics_v1';
export const MAX_ANALYTICS_EVENTS = 200;

export type AnalyticsEventName =
  | 'session_start'
  | 'mode_start'
  | 'preset_applied'
  | 'contract_complete'
  | 'achievement_unlocked'
  | 'share_code_exported'
  | 'share_code_imported';

export interface LocalAnalyticsEvent {
  name: AnalyticsEventName;
  ts: number;
  meta?: Record<string, string | number | boolean>;
}

export function isDntEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const dnt =
    navigator.doNotTrack ??
    (typeof window !== 'undefined'
      ? (window as unknown as { doNotTrack?: string }).doNotTrack
      : undefined);
  return dnt === '1' || dnt === 'yes';
}

export function readAnalyticsBuffer(): LocalAnalyticsEvent[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as LocalAnalyticsEvent[]) : [];
  } catch {
    return [];
  }
}

export function recordAnalyticsEvent(
  name: AnalyticsEventName,
  meta?: Record<string, string | number | boolean>,
): void {
  if (isDntEnabled()) return;
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const prev = readAnalyticsBuffer();
    const next: LocalAnalyticsEvent[] = [
      ...prev.slice(-(MAX_ANALYTICS_EVENTS - 1)),
      { name, ts: Date.now(), ...(meta ? { meta } : {}) },
    ];
    window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAnalyticsBuffer(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(ANALYTICS_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}
