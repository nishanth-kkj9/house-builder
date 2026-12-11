import {
  EXTERIOR_STYLE_OPTIONS,
  GRID_MAX_GX,
  GRID_MAX_GZ,
  GRID_MIN_GX,
  GRID_MIN_GZ,
  MAX_STORY,
  PART_DEFINITIONS,
  createInitialGameState,
  createSandboxPreset,
  getStoryBaseY,
  resolveSandboxPlacementTarget,
  type ConstructionGameState,
  type ExteriorStyleId,
  type PartType,
  type SandboxPlacement,
  type SandboxPresetId,
  type StoryLevel,
} from './constructionRules';

export const SHARE_CODE_PREFIX = 'TM1:';
export const MAX_SHARE_PLACEMENTS = 2500;

type CompactEntry = [
  string, // partType
  number, // gx
  number, // gz
  number, // story
  number, // rotSteps (0..3) or radians*100
  string?, // edgeKey
  string?, // variant
  string?, // style
];

interface SharePayloadV1 {
  v: 1;
  s?: number;
  p: CompactEntry[];
}

const VALID_STYLES = new Set<string>(EXTERIOR_STYLE_OPTIONS.map((s) => s.id));
const VALID_VARIANTS = new Set(['solid', 'window', 'door']);

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(bin)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64Url: string): string {
  const padded = b64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const full = padded + '='.repeat(padLen);
  if (typeof atob === 'function') {
    const bin = atob(full);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(full, 'base64').toString('utf-8');
}

function rotYToSteps(rotY: number): number {
  const norm = ((Math.round(rotY / (Math.PI / 2)) % 4) + 4) % 4;
  return norm;
}

export function encodeShareCode(
  placements: SandboxPlacement[],
  simSeed?: number,
): string {
  const capped = placements.slice(0, MAX_SHARE_PLACEMENTS);
  const compact: CompactEntry[] = capped.map((p) => {
    const entry: CompactEntry = [
      p.partType,
      p.gx,
      p.gz,
      p.story,
      rotYToSteps(p.rotY),
    ];
    if (p.edgeKey || p.variant || p.style) {
      entry.push(p.edgeKey ?? '');
    }
    if (p.variant || p.style) {
      entry.push(p.variant ?? '');
    }
    if (p.style) {
      entry.push(p.style);
    }
    return entry;
  });

  const payload: SharePayloadV1 = {
    v: 1,
    ...(typeof simSeed === 'number' ? { s: simSeed } : {}),
    p: compact,
  };
  return `${SHARE_CODE_PREFIX}${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeShareCode(rawCode: string): {
  ok: true;
  state: ConstructionGameState;
  placementCount: number;
} | {
  ok: false;
  error: string;
} {
  const trimmed = rawCode.trim();
  if (!trimmed.startsWith(SHARE_CODE_PREFIX)) {
    return { ok: false, error: 'Share code must start with "TM1:".' };
  }
  const encodedBody = trimmed.slice(SHARE_CODE_PREFIX.length);
  if (!encodedBody || encodedBody.length > 500000) {
    return { ok: false, error: 'Share code is empty or exceeds size limit.' };
  }

  let parsed: SharePayloadV1;
  try {
    parsed = JSON.parse(fromBase64Url(encodedBody)) as SharePayloadV1;
  } catch {
    return { ok: false, error: 'Invalid or corrupted share code.' };
  }

  if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.p)) {
    return { ok: false, error: 'Unsupported share code format.' };
  }
  if (parsed.p.length === 0) {
    return { ok: false, error: 'Share code contains no built parts.' };
  }
  if (parsed.p.length > MAX_SHARE_PLACEMENTS) {
    return { ok: false, error: `Share code exceeds ${MAX_SHARE_PLACEMENTS} parts limit.` };
  }

  const placements: SandboxPlacement[] = [];
  for (let i = 0; i < parsed.p.length; i++) {
    const row = parsed.p[i];
    if (!Array.isArray(row) || row.length < 5) {
      return { ok: false, error: `Malformed part entry at index ${i}.` };
    }
    const [rawPart, rawGx, rawGz, rawStory, rawRotSteps, rawEdgeKey, rawVariant, rawStyle] = row;
    if (
      typeof rawPart !== 'string' ||
      rawPart.length > 40 ||
      !(rawPart in PART_DEFINITIONS)
    ) {
      return { ok: false, error: `Unknown part type in share code at index ${i}.` };
    }
    if (
      typeof rawGx !== 'number' ||
      typeof rawGz !== 'number' ||
      !Number.isInteger(rawGx) ||
      !Number.isInteger(rawGz) ||
      rawGx < GRID_MIN_GX ||
      rawGx > GRID_MAX_GX ||
      rawGz < GRID_MIN_GZ ||
      rawGz > GRID_MAX_GZ
    ) {
      return { ok: false, error: `Out-of-bounds grid coordinate at index ${i}.` };
    }
    if (
      typeof rawStory !== 'number' ||
      !Number.isInteger(rawStory) ||
      rawStory < 1 ||
      rawStory > MAX_STORY
    ) {
      return { ok: false, error: `Invalid story level at index ${i}.` };
    }

    const partType = rawPart as PartType;
    const story = rawStory as StoryLevel;
    const rotSteps = typeof rawRotSteps === 'number' && Number.isFinite(rawRotSteps)
      ? ((Math.round(rawRotSteps) % 4) + 4) % 4
      : 0;
    const edgeKey = typeof rawEdgeKey === 'string' && rawEdgeKey.length > 0 ? rawEdgeKey : undefined;
    const variant =
      typeof rawVariant === 'string' && VALID_VARIANTS.has(rawVariant)
        ? (rawVariant as 'solid' | 'window' | 'door')
        : undefined;
    const style =
      typeof rawStyle === 'string' && VALID_STYLES.has(rawStyle)
        ? (rawStyle as ExteriorStyleId)
        : 'linen';

    let worldX = (rawGx - 1.5) * 2;
    let worldZ = (rawGz - 1) * 2;
    let worldY = getStoryBaseY(story);
    let rotY = (rotSteps * Math.PI) / 2;

    if (edgeKey) {
      const parts = edgeKey.split(':');
      const dir = parts[0];
      const egx = Number(parts[1]);
      const egz = Number(parts[2]);
      if ((dir === 'H' || dir === 'V') && Number.isFinite(egx) && Number.isFinite(egz)) {
        worldX = dir === 'H' ? (egx - 1.5) * 2 : (egx - 2) * 2;
        worldZ = dir === 'H' ? (egz - 1.5) * 2 : (egz - 1) * 2;
        worldY = partType === 'garden_fence' ? 0 : getStoryBaseY(story) + 0.25;
      } else {
        const resolved = resolveSandboxPlacementTarget(worldX, worldZ, partType, rotSteps, story, placements);
        worldX = resolved.worldX;
        worldY = resolved.worldY;
        worldZ = resolved.worldZ;
        rotY = resolved.rotY;
      }
    } else {
      const resolved = resolveSandboxPlacementTarget(worldX, worldZ, partType, rotSteps, story, placements);
      worldX = resolved.worldX;
      worldY = resolved.worldY;
      worldZ = resolved.worldZ;
      rotY = resolved.rotY;
    }

    placements.push({
      id: `share_${i}`,
      partType,
      gx: rawGx,
      gz: rawGz,
      edgeKey,
      rotY,
      worldX,
      worldY,
      worldZ,
      story,
      variant,
      style,
    });
  }

  const base = createInitialGameState();
  const state: ConstructionGameState = {
    ...base,
    simSeed: typeof parsed.s === 'number' && Number.isFinite(parsed.s) ? parsed.s : base.simSeed,
    sandboxPlacements: placements,
    budget: 5000000,
    startingBudget: 5000000,
  };

  return { ok: true, state, placementCount: placements.length };
}

export interface CuratedGalleryItem {
  id: string;
  title: string;
  district: string;
  summary: string;
  preset: SandboxPresetId;
  style: ExteriorStyleId;
  badge: string;
}

export const CURATED_GALLERY_BUILDS: CuratedGalleryItem[] = [
  {
    id: 'gallery_cottage',
    title: 'Cedar Starter Cottage',
    district: 'Center Lot',
    summary: 'Warm timber starter cottage with hardwood floors and front porch.',
    preset: 'cottage',
    style: 'linen',
    badge: 'Starter',
  },
  {
    id: 'gallery_villa',
    title: 'Sage L-Wing Villa',
    district: 'Center Lot',
    summary: 'Two-story L-shaped residence with recessed window & door cutouts.',
    preset: 'l_villa',
    style: 'sage',
    badge: '2-Story',
  },
  {
    id: 'gallery_townhouse',
    title: 'Slate Townhouse Row',
    district: 'East Lot',
    summary: 'Three-story tall urban townhouse with slate siding and walk-up entry.',
    preset: 'townhouse',
    style: 'slate',
    badge: '3-Story',
  },
  {
    id: 'gallery_manor',
    title: 'Terracotta Timber Manor',
    district: 'Center Lot',
    summary: 'Grand 2-story manor with standing-seam metal roof, hearth, and piano.',
    preset: 'manor',
    style: 'terracotta',
    badge: 'Manor',
  },
  {
    id: 'gallery_farmstead',
    title: 'Sunny Meadow Farmstead',
    district: 'Center Lot',
    summary: 'Country farmhouse paired with craft barn, windmill, greenhouse, and livestock.',
    preset: 'farmstead',
    style: 'linen',
    badge: 'Farm',
  },
  {
    id: 'gallery_hamlet',
    title: 'Grand Timber Hamlet',
    district: 'All 6 Districts',
    summary: 'Full multi-district living village with market plaza, bakery, cottages & lanes.',
    preset: 'hamlet',
    style: 'linen',
    badge: 'Full Town',
  },
];

export function buildGalleryItemState(item: CuratedGalleryItem): {
  state: ConstructionGameState;
  shareCode: string;
} {
  const generated = createSandboxPreset(item.preset, 'center', item.style);
  const base = createInitialGameState();
  const state: ConstructionGameState = {
    ...base,
    activeStory: generated.recommendedStory,
    selectedStyle: item.style,
    sandboxPlacements: generated.placements,
    budget: 5000000,
    startingBudget: 5000000,
  };
  return {
    state,
    shareCode: encodeShareCode(generated.placements, state.simSeed),
  };
}
