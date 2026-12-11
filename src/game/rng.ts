export const DEFAULT_SIM_SEED = 133742;

export function normalizeSeed(seed: number): number {
  if (!Number.isFinite(seed)) return DEFAULT_SIM_SEED;
  const uint = (Math.floor(seed) >>> 0) || DEFAULT_SIM_SEED;
  return uint;
}

export function mulberry32(initialSeed: number): () => number {
  let state = normalizeSeed(initialSeed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SeededRng {
  next: () => number;
  nextInt: (maxExclusive: number) => number;
  pick: <T>(items: readonly T[]) => T;
  state: () => number;
}

export function createRng(initialSeed: number): SeededRng {
  let state = normalizeSeed(initialSeed);
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    nextInt: (maxExclusive: number) => {
      if (!Number.isFinite(maxExclusive) || maxExclusive <= 1) return 0;
      return Math.floor(next() * Math.floor(maxExclusive));
    },
    pick: <T>(items: readonly T[]): T => {
      if (items.length === 0) {
        throw new Error('Cannot pick from empty array');
      }
      const idx = Math.floor(next() * items.length);
      return items[idx];
    },
    state: () => state,
  };
}
