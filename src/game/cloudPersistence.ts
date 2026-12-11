import {
  MAX_STORY,
  MIN_STORY,
  PART_DEFINITIONS,
  SANDBOX_BUDGET,
  computeSandboxMetrics,
  createInitialGameState,
  type ConstructionGameState,
  type ExteriorStyleId,
  type PartType,
  type SandboxPlacement,
} from './constructionRules';

export const PROJECT_NAME_MAX_LENGTH = 60;
export const MAX_CLOUD_PLACEMENTS = 2500;
export const AUTOSAVE_PROJECT_ID = 'autosave_draft';
export const CLOUD_SCHEMA_VERSION = 2;
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

const VALID_STYLES = new Set<ExteriorStyleId>(['linen', 'sage', 'slate', 'terracotta']);

export interface CloudProjectPayload {
  id: string;
  ownerId: string;
  schemaVersion: number;
  name: string;
  selectedStyle: ExteriorStyleId;
  activeStory: number;
  budget: number;
  elapsedSeconds: number;
  houseCount: number;
  partsCount: number;
  footprintSqFt: number;
  maxStory: number;
  isAutosave: boolean;
  placements: SandboxPlacement[];
}

export interface CloudProjectSummary {
  id: string;
  ownerId: string;
  schemaVersion: number;
  name: string;
  selectedStyle: ExteriorStyleId;
  activeStory: number;
  budget: number;
  houseCount: number;
  partsCount: number;
  footprintSqFt: number;
  maxStory: number;
  isAutosave: boolean;
  updatedAtMs: number;
}

export interface CloudProjectRecord extends CloudProjectPayload {
  updatedAtMs: number;
}

export function sanitizeProjectName(raw: string): string {
  const cleaned = raw.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, PROJECT_NAME_MAX_LENGTH);
  return cleaned.length > 0 ? cleaned : 'Untitled Neighborhood';
}

export function sanitizeProjectId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  if (cleaned.length > 0 && ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `build_${Date.now().toString(36)}`;
}

export function createProjectSlotId(): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return sanitizeProjectId(`build_${Date.now().toString(36)}_${rand}`);
}

export function sanitizePlacementForCloud(p: SandboxPlacement): SandboxPlacement {
  const safeStory = Number.isFinite(p.story) ? p.story : 1;
  const clean: SandboxPlacement = {
    id: String(p.id).slice(0, 64),
    partType: p.partType,
    gx: Number.isFinite(p.gx) ? Math.round(p.gx) : 0,
    gz: Number.isFinite(p.gz) ? Math.round(p.gz) : 0,
    rotY: Number.isFinite(p.rotY) ? Math.round(p.rotY * 10000) / 10000 : 0,
    worldX: Number.isFinite(p.worldX) ? Math.round(p.worldX * 1000) / 1000 : 0,
    worldY: Number.isFinite(p.worldY) ? Math.round(p.worldY * 1000) / 1000 : 0,
    worldZ: Number.isFinite(p.worldZ) ? Math.round(p.worldZ * 1000) / 1000 : 0,
    story: Math.max(MIN_STORY, Math.min(MAX_STORY, Math.round(safeStory))),
  };
  if (typeof p.edgeKey === 'string' && p.edgeKey.length > 0) {
    clean.edgeKey = p.edgeKey.slice(0, 32);
  }
  if (p.variant === 'solid' || p.variant === 'window' || p.variant === 'door') {
    clean.variant = p.variant;
  }
  if (p.style && VALID_STYLES.has(p.style)) {
    clean.style = p.style;
  }
  return clean;
}

export function buildCloudProjectPayload(params: {
  id: string;
  ownerId: string;
  name: string;
  state: ConstructionGameState;
  elapsedSeconds: number;
  isAutosave: boolean;
}): CloudProjectPayload {
  const safePlacements = params.state.sandboxPlacements
    .filter((p) => p && typeof p.partType === 'string' && p.partType in PART_DEFINITIONS)
    .slice(0, MAX_CLOUD_PLACEMENTS)
    .map(sanitizePlacementForCloud);

  const metrics = computeSandboxMetrics(safePlacements);
  const selectedStyle = VALID_STYLES.has(params.state.selectedStyle)
    ? params.state.selectedStyle
    : 'linen';
  const rawBudget = Number.isFinite(params.state.budget) ? params.state.budget : SANDBOX_BUDGET;
  const rawElapsed = Number.isFinite(params.elapsedSeconds) ? params.elapsedSeconds : 0;
  const rawStory = Number.isFinite(params.state.activeStory) ? params.state.activeStory : 1;

  return {
    id: sanitizeProjectId(params.id),
    ownerId: params.ownerId,
    schemaVersion: CLOUD_SCHEMA_VERSION,
    name: sanitizeProjectName(params.name),
    selectedStyle,
    activeStory: Math.max(MIN_STORY, Math.min(MAX_STORY, Math.round(rawStory))),
    budget: Math.max(0, Math.min(10000000, Math.round(rawBudget))),
    elapsedSeconds: Math.max(0, Math.min(10000000, Math.round(rawElapsed))),
    houseCount: Math.max(0, Math.min(120, Math.round(metrics.houseCount))),
    partsCount: Math.max(0, Math.min(MAX_CLOUD_PLACEMENTS, safePlacements.length)),
    footprintSqFt: Math.max(0, Math.min(250000, Math.round(metrics.footprintSqFt))),
    maxStory: Math.max(MIN_STORY, Math.min(MAX_STORY, Math.round(metrics.stories))),
    isAutosave: Boolean(params.isAutosave),
    placements: safePlacements,
  };
}

function extractMillis(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value && typeof value === 'object' && 'toMillis' in value && typeof (value as { toMillis: () => number }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function parseCloudProjectSummary(
  docId: string,
  raw: Record<string, unknown>,
): CloudProjectSummary | null {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.ownerId !== 'string' || !ID_PATTERN.test(raw.ownerId)) return null;

  let schemaVersion = 1;
  if (raw.schemaVersion !== undefined) {
    if (
      typeof raw.schemaVersion !== 'number' ||
      !Number.isInteger(raw.schemaVersion) ||
      raw.schemaVersion < 1 ||
      raw.schemaVersion > 100
    ) {
      return null;
    }
    schemaVersion = raw.schemaVersion;
  }

  const selectedStyle: ExteriorStyleId =
    typeof raw.selectedStyle === 'string' && VALID_STYLES.has(raw.selectedStyle as ExteriorStyleId)
      ? (raw.selectedStyle as ExteriorStyleId)
      : 'linen';

  return {
    id: sanitizeProjectId(typeof raw.id === 'string' ? raw.id : docId),
    ownerId: raw.ownerId,
    schemaVersion,
    name: sanitizeProjectName(typeof raw.name === 'string' ? raw.name : 'Saved Build'),
    selectedStyle,
    activeStory:
      typeof raw.activeStory === 'number'
        ? Math.max(MIN_STORY, Math.min(MAX_STORY, Math.round(raw.activeStory)))
        : 1,
    budget: typeof raw.budget === 'number' && Number.isFinite(raw.budget) ? Math.max(0, raw.budget) : SANDBOX_BUDGET,
    houseCount: typeof raw.houseCount === 'number' ? Math.max(0, Math.round(raw.houseCount)) : 0,
    partsCount: typeof raw.partsCount === 'number' ? Math.max(0, Math.round(raw.partsCount)) : 0,
    footprintSqFt: typeof raw.footprintSqFt === 'number' ? Math.max(0, Math.round(raw.footprintSqFt)) : 0,
    maxStory:
      typeof raw.maxStory === 'number'
        ? Math.max(MIN_STORY, Math.min(MAX_STORY, Math.round(raw.maxStory)))
        : 1,
    isAutosave: Boolean(raw.isAutosave),
    updatedAtMs: extractMillis(raw.updatedAt),
  };
}

export function parseCloudProjectRecord(
  docId: string,
  raw: Record<string, unknown>,
): CloudProjectRecord | null {
  const summary = parseCloudProjectSummary(docId, raw);
  if (!summary || !Array.isArray(raw.placements)) return null;

  const placements: SandboxPlacement[] = [];
  for (const item of raw.placements) {
    if (!item || typeof item !== 'object') continue;
    const p = item as Partial<SandboxPlacement>;
    if (
      typeof p.id !== 'string' ||
      typeof p.partType !== 'string' ||
      !(p.partType in PART_DEFINITIONS) ||
      typeof p.gx !== 'number' ||
      typeof p.gz !== 'number' ||
      typeof p.story !== 'number'
    ) {
      continue;
    }
    placements.push(
      sanitizePlacementForCloud({
        id: p.id,
        partType: p.partType as PartType,
        gx: p.gx,
        gz: p.gz,
        rotY: typeof p.rotY === 'number' ? p.rotY : 0,
        worldX: typeof p.worldX === 'number' ? p.worldX : (p.gx - 1.5) * 2,
        worldY: typeof p.worldY === 'number' ? p.worldY : 0,
        worldZ: typeof p.worldZ === 'number' ? p.worldZ : (p.gz - 1) * 2,
        story: p.story,
        edgeKey: p.edgeKey,
        variant: p.variant,
        style: p.style,
      }),
    );
  }

  return {
    id: summary.id,
    ownerId: summary.ownerId,
    schemaVersion: summary.schemaVersion,
    name: summary.name,
    selectedStyle: summary.selectedStyle,
    activeStory: summary.activeStory,
    budget: summary.budget,
    elapsedSeconds:
      typeof raw.elapsedSeconds === 'number' && Number.isFinite(raw.elapsedSeconds)
        ? Math.max(0, raw.elapsedSeconds)
        : 0,
    houseCount: summary.houseCount,
    partsCount: placements.length,
    footprintSqFt: summary.footprintSqFt,
    maxStory: summary.maxStory,
    isAutosave: summary.isAutosave,
    placements,
    updatedAtMs: summary.updatedAtMs,
  };
}

export function toConstructionGameState(record: CloudProjectRecord): ConstructionGameState {
  return {
    ...createInitialGameState(),
    selectedStyle: record.selectedStyle,
    activeStory: record.activeStory,
    budget: record.budget,
    elapsedSeconds: record.elapsedSeconds,
    sandboxPlacements: record.placements,
  };
}

export function computeProjectDigest(state: ConstructionGameState): string {
  const firstId = state.sandboxPlacements[0]?.id ?? '';
  const lastId = state.sandboxPlacements[state.sandboxPlacements.length - 1]?.id ?? '';
  return [
    state.selectedStyle,
    state.activeStory,
    Math.round(state.budget),
    state.sandboxPlacements.length,
    firstId,
    lastId,
  ].join('|');
}
