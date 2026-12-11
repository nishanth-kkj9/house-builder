import type { SeasonLockMode } from '../state/settings';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonPalette {
  id: SeasonId;
  label: string;
  meadowHex: number;
  hillsHex: number;
  skyTintHex: number;
  winterUpkeepMultiplier: number;
  snowActive: boolean;
}

const SEASON_PALETTES: Record<SeasonId, SeasonPalette> = {
  spring: {
    id: 'spring',
    label: 'Spring Bloom',
    meadowHex: 0x5c7d47,
    hillsHex: 0x5f7b4c,
    skyTintHex: 0xcfe1ef,
    winterUpkeepMultiplier: 1.0,
    snowActive: false,
  },
  summer: {
    id: 'summer',
    label: 'High Summer',
    meadowHex: 0x53743f,
    hillsHex: 0x567144,
    skyTintHex: 0xc8dff0,
    winterUpkeepMultiplier: 1.0,
    snowActive: false,
  },
  autumn: {
    id: 'autumn',
    label: 'Golden Autumn',
    meadowHex: 0x7c703e,
    hillsHex: 0x82673a,
    skyTintHex: 0xe3ccb2,
    winterUpkeepMultiplier: 1.0,
    snowActive: false,
  },
  winter: {
    id: 'winter',
    label: 'Crisp Winter',
    meadowHex: 0xc7d2dc,
    hillsHex: 0xaab9c7,
    skyTintHex: 0xd5e2ef,
    winterUpkeepMultiplier: 1.1,
    snowActive: true,
  },
};

export function getSeasonForDay(
  villageDay: number,
  seasonLock: SeasonLockMode = 'cycle',
): SeasonPalette {
  if (seasonLock !== 'cycle') {
    return SEASON_PALETTES[seasonLock];
  }
  const safeDay = Math.max(1, Math.floor(villageDay));
  const cycleDay = (safeDay - 1) % 12; // 12-day year (3 days per season)
  if (cycleDay < 3) return SEASON_PALETTES.spring;
  if (cycleDay < 6) return SEASON_PALETTES.summer;
  if (cycleDay < 9) return SEASON_PALETTES.autumn;
  return SEASON_PALETTES.winter;
}
