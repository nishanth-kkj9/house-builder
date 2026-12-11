import { Howl, Howler } from 'howler';
import type { LightingPreset, PartType } from './constructionRules';

export interface AudioBusSettings {
  master: number;
  music: number;
  sfx: number;
  ambience: number;
  muted: boolean;
}

export type SfxKind =
  | 'wood'
  | 'stone'
  | 'glass'
  | 'metal'
  | 'foliage'
  | 'demolish'
  | 'click'
  | 'coins'
  | 'fanfare';

const SAMPLE_RATE = 22050;

export function encodeWavPcm16(samples: Float32Array, sampleRate = SAMPLE_RATE): Uint8Array {
  const byteLength = 44 + samples.length * 2;
  const buf = new ArrayBuffer(byteLength);
  const view = new DataView(buf);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return new Uint8Array(buf);
}

function synthSamples(durationSec: number, fn: (t: number, i: number) => number): Float32Array {
  const len = Math.max(1, Math.floor(durationSec * SAMPLE_RATE));
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = fn(i / SAMPLE_RATE, i);
  }
  return out;
}

function makeBlobUrl(samples: Float32Array): string | null {
  if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) {
    return null;
  }
  const wavBytes = encodeWavPcm16(samples);
  const blob = new Blob([wavBytes.buffer as ArrayBuffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

function buildSfxSamples(kind: SfxKind): Float32Array {
  let seed = 0x13579bdf;
  const nextNoise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  switch (kind) {
    case 'wood':
      return synthSamples(0.14, (t) => {
        const env = Math.exp(-t * 28);
        return env * (Math.sin(2 * Math.PI * (240 - t * 420) * t) * 0.65 + nextNoise() * 0.25);
      });
    case 'stone':
      return synthSamples(0.18, (t) => {
        const env = Math.exp(-t * 20);
        return env * (Math.sin(2 * Math.PI * (115 - t * 210) * t) * 0.72 + nextNoise() * 0.28);
      });
    case 'glass':
      return synthSamples(0.16, (t) => {
        const env = Math.exp(-t * 24);
        return env * (Math.sin(2 * Math.PI * 1080 * t) * 0.5 + Math.sin(2 * Math.PI * 1620 * t) * 0.3);
      });
    case 'metal':
      return synthSamples(0.16, (t) => {
        const env = Math.exp(-t * 22);
        return env * (Math.sin(2 * Math.PI * 660 * t) * 0.45 + Math.sin(2 * Math.PI * 990 * t) * 0.35);
      });
    case 'foliage':
      return synthSamples(0.15, (t) => {
        const env = Math.exp(-t * 18);
        return env * (nextNoise() * 0.32 + Math.sin(2 * Math.PI * 170 * t) * 0.3);
      });
    case 'demolish':
      return synthSamples(0.22, (t) => {
        const env = Math.exp(-t * 14);
        return env * (nextNoise() * 0.5 + Math.sin(2 * Math.PI * (160 - t * 320) * t) * 0.45);
      });
    case 'click':
      return synthSamples(0.05, (t) => Math.exp(-t * 60) * Math.sin(2 * Math.PI * 780 * t) * 0.45);
    case 'coins':
      return synthSamples(0.22, (t) => {
        const freq = t < 0.08 ? 880 : 1318.5;
        const env = Math.exp(-((t < 0.08 ? t : t - 0.08) * 26));
        return env * Math.sin(2 * Math.PI * freq * t) * 0.45;
      });
    case 'fanfare':
      return synthSamples(0.55, (t) => {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        const idx = Math.min(3, Math.floor(t / 0.13));
        const localT = t - idx * 0.13;
        return Math.exp(-localT * 10) * Math.sin(2 * Math.PI * notes[idx] * t) * 0.42;
      });
  }
}

function buildLoopSamples(kind: 'music_day' | 'music_evening' | 'amb_day' | 'amb_rain'): Float32Array {
  let seed = 0x2468ace1;
  const nextNoise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  if (kind === 'amb_day') {
    return synthSamples(3.0, (t) => {
      const breeze = Math.sin(2 * Math.PI * 0.35 * t) * 0.04 * nextNoise();
      const chirpWin = t > 1.1 && t < 1.28 ? Math.sin(((t - 1.1) / 0.18) * Math.PI) : 0;
      const chirp = chirpWin * Math.sin(2 * Math.PI * (1950 + Math.sin(t * 45) * 220) * t) * 0.08;
      return breeze + chirp;
    });
  }
  if (kind === 'amb_rain') {
    return synthSamples(2.0, () => nextNoise() * 0.075);
  }

  const chords =
    kind === 'music_day'
      ? [
          [261.63, 329.63, 392.0],
          [220.0, 261.63, 329.63],
          [174.61, 220.0, 261.63],
          [196.0, 246.94, 293.66],
        ]
      : [
          [220.0, 261.63, 329.63],
          [196.0, 246.94, 293.66],
          [174.61, 220.0, 261.63],
          [164.81, 196.0, 246.94],
        ];

  return synthSamples(4.0, (t) => {
    const step = Math.min(3, Math.floor(t));
    const local = t - step;
    const fade = Math.sin(Math.min(1, local) * Math.PI) * 0.65 + 0.35;
    const triad = chords[step];
    let sum = 0;
    for (let k = 0; k < triad.length; k++) {
      sum += Math.sin(2 * Math.PI * triad[k] * t);
    }
    return (sum / 3) * fade * 0.11;
  });
}

export function classifyPartSfx(partType: PartType): SfxKind {
  if (
    partType === 'foundation_slab' ||
    partType === 'porch_footing' ||
    partType === 'garage_slab' ||
    partType === 'balcony_deck' ||
    partType === 'cobble_street' ||
    partType === 'plaza_fountain' ||
    partType === 'stone_chimney'
  ) {
    return 'stone';
  }
  if (partType === 'window_unit' || partType === 'skylight_roof' || partType === 'glass_greenhouse') {
    return 'glass';
  }
  if (
    partType === 'tv_entertainment' ||
    partType === 'refrigerator_unit' ||
    partType === 'washer_dryer' ||
    partType === 'gaming_pc_setup' ||
    partType === 'home_server_solar' ||
    partType === 'ev_wall_charger' ||
    (partType as string) === 'metal_roof' ||
    partType === 'hvac_utility'
  ) {
    return 'metal';
  }
  if (
    partType.includes('fig') ||
    partType.includes('monstera') ||
    partType.includes('tree') ||
    partType.includes('garden') ||
    partType.includes('maple') ||
    partType.includes('hedge') ||
    partType.includes('bamboo') ||
    partType.includes('oak')
  ) {
    return 'foliage';
  }
  return 'wood';
}

class VillageHowlerAudio {
  private initialized = false;
  private urls: string[] = [];
  private sfxHowls: Partial<Record<SfxKind, Howl>> = {};
  private musicDay: Howl | null = null;
  private musicEvening: Howl | null = null;
  private ambDay: Howl | null = null;
  private ambRain: Howl | null = null;
  private currentPreset: LightingPreset = 'morning';
  private isRaining = false;
  private bus: AudioBusSettings = {
    master: 0.85,
    music: 0.6,
    sfx: 0.85,
    ambience: 0.55,
    muted: false,
  };

  public ensureInitialized(): boolean {
    if (this.initialized) return true;
    if (typeof window === 'undefined' || typeof Blob === 'undefined') return false;
    try {
      const sfxKinds: SfxKind[] = [
        'wood',
        'stone',
        'glass',
        'metal',
        'foliage',
        'demolish',
        'click',
        'coins',
        'fanfare',
      ];
      for (const kind of sfxKinds) {
        const url = makeBlobUrl(buildSfxSamples(kind));
        if (url) {
          this.urls.push(url);
          this.sfxHowls[kind] = new Howl({ src: [url], format: ['wav'], volume: this.bus.sfx });
        }
      }
      const mDayUrl = makeBlobUrl(buildLoopSamples('music_day'));
      const mEveUrl = makeBlobUrl(buildLoopSamples('music_evening'));
      const aDayUrl = makeBlobUrl(buildLoopSamples('amb_day'));
      const aRainUrl = makeBlobUrl(buildLoopSamples('amb_rain'));
      if (mDayUrl) {
        this.urls.push(mDayUrl);
        this.musicDay = new Howl({ src: [mDayUrl], format: ['wav'], loop: true, volume: 0 });
      }
      if (mEveUrl) {
        this.urls.push(mEveUrl);
        this.musicEvening = new Howl({ src: [mEveUrl], format: ['wav'], loop: true, volume: 0 });
      }
      if (aDayUrl) {
        this.urls.push(aDayUrl);
        this.ambDay = new Howl({ src: [aDayUrl], format: ['wav'], loop: true, volume: 0 });
      }
      if (aRainUrl) {
        this.urls.push(aRainUrl);
        this.ambRain = new Howl({ src: [aRainUrl], format: ['wav'], loop: true, volume: 0 });
      }
      this.initialized = true;
      this.syncBusVolumes();
      return true;
    } catch {
      return false;
    }
  }

  public applySettings(next: AudioBusSettings): void {
    this.bus = { ...next };
    this.syncBusVolumes();
  }

  private syncBusVolumes(): void {
    if (typeof window === 'undefined') return;
    try {
      Howler.mute(this.bus.muted);
      Howler.volume(this.bus.master);
    } catch {
      // Ignore in headless environments without WebAudio
    }
    for (const h of Object.values(this.sfxHowls)) {
      h?.volume(this.bus.sfx);
    }
    if (this.musicDay) {
      this.musicDay.volume(this.currentPreset === 'evening' ? 0 : this.bus.music * 0.45);
    }
    if (this.musicEvening) {
      this.musicEvening.volume(this.currentPreset === 'evening' ? this.bus.music * 0.45 : 0);
    }
    if (this.ambDay) {
      this.ambDay.volume(this.isRaining ? this.bus.ambience * 0.15 : this.bus.ambience * 0.5);
    }
    if (this.ambRain) {
      this.ambRain.volume(this.isRaining ? this.bus.ambience * 0.65 : 0);
    }
  }

  public startMusicAndAmbience(): void {
    if (!this.ensureInitialized()) return;
    if (this.musicDay && !this.musicDay.playing()) this.musicDay.play();
    if (this.musicEvening && !this.musicEvening.playing()) this.musicEvening.play();
    if (this.ambDay && !this.ambDay.playing()) this.ambDay.play();
    if (this.ambRain && !this.ambRain.playing()) this.ambRain.play();
    this.syncBusVolumes();
  }

  public updateContext(preset: LightingPreset, isRaining: boolean): void {
    if (this.currentPreset === preset && this.isRaining === isRaining) return;
    this.currentPreset = preset;
    this.isRaining = isRaining;
    this.syncBusVolumes();
  }

  public playSfx(kind: SfxKind, rate = 1): void {
    if (this.bus.muted || this.bus.master <= 0 || this.bus.sfx <= 0) return;
    if (!this.ensureInitialized()) return;
    const howl = this.sfxHowls[kind];
    if (!howl) return;
    const id = howl.play();
    howl.rate(Math.max(0.75, Math.min(1.4, rate)), id);
  }

  public dispose(): void {
    for (const h of Object.values(this.sfxHowls)) h?.unload();
    this.musicDay?.unload();
    this.musicEvening?.unload();
    this.ambDay?.unload();
    this.ambRain?.unload();
    for (const url of this.urls) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
    this.urls = [];
    this.initialized = false;
  }
}

export const villageAudio2 = new VillageHowlerAudio();
