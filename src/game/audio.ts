import { classifyPartSfx, villageAudio2 } from './audio2';
import type { PartType } from './constructionRules';

class ConstructionAudioSynth {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volumeScale = 0.85;
  private streakCount = 0;
  private lastPlaceMs = 0;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(volume: number) {
    if (!Number.isFinite(volume)) return;
    this.volumeScale = Math.max(0, Math.min(1, volume));
  }

  public getVolume(): number {
    return this.volumeScale;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private pitchFactor(): number {
    return 0.92 + Math.random() * 0.16;
  }

  public playPlacement(partType: PartType, synergyLinks = 0) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastPlaceMs < 1800) {
      this.streakCount = Math.min(5, this.streakCount + 1);
    } else {
      this.streakCount = 0;
    }
    this.lastPlaceMs = nowMs;

    const pentatonic = [1, 1.122, 1.26, 1.498, 1.682, 2.0];
    const streakPitch = pentatonic[this.streakCount];
    villageAudio2.playSfx(classifyPartSfx(partType), streakPitch);

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const p = this.pitchFactor() * (0.9 + (streakPitch - 1) * 0.35);

    if (synergyLinks > 0) {
      const baseSparkle = 587.33 * streakPitch;
      this.playTone(ctx, now + 0.05, 'sine', baseSparkle, baseSparkle * 1.25, 0.14, 0.07);
    }

    if (
      partType === 'foundation_slab' ||
      partType === 'porch_footing' ||
      partType === 'garage_slab' ||
      partType === 'balcony_deck' ||
      partType === 'stone_chimney' ||
      partType === 'fireplace_hearth'
    ) {
      // Heavy concrete / stone thud + granular pour
      this.playNoiseBurst(ctx, now, 0.18, 280 * p, 0.24);
      this.playTone(ctx, now, 'triangle', 105 * p, 48 * p, 0.22, 0.28);
    } else if (
      partType === 'stud_wall' ||
      partType === 'window_frame' ||
      partType === 'door_frame' ||
      partType === 'interior_wall' ||
      partType === 'roof_truss' ||
      partType === 'porch_frame' ||
      partType === 'arch_opening' ||
      partType === 'pergola_patio' ||
      partType === 'garden_fence'
    ) {
      // Pneumatic framing nailer double pop + timber knock
      this.playTone(ctx, now, 'sawtooth', 260 * p, 95 * p, 0.06, 0.16);
      this.playTone(ctx, now + 0.065, 'triangle', 320 * p, 120 * p, 0.08, 0.2);
      this.playNoiseBurst(ctx, now, 0.05, 1600 * p, 0.12);
    } else if (partType === 'wall_cladding' || partType === 'garage_door') {
      // Masonry brick tap / garage panel thump
      this.playTone(ctx, now, 'sine', 420 * p, 210 * p, 0.09, 0.16);
      this.playNoiseBurst(ctx, now + 0.02, 0.11, 900 * p, 0.12);
    } else if (partType === 'window_unit' || partType === 'skylight_roof') {
      // Crisp double-pane glass chime + wooden casing tap
      this.playTone(ctx, now, 'sine', 1120 * p, 980 * p, 0.14, 0.12);
      this.playTone(ctx, now + 0.04, 'triangle', 360 * p, 190 * p, 0.06, 0.12);
    } else if (
      partType === 'door_unit' ||
      partType === 'hardwood_floor' ||
      partType === 'porch_deck' ||
      partType === 'sofa_set' ||
      partType === 'dining_set' ||
      partType === 'bed_set' ||
      partType === 'kitchen_counter' ||
      partType === 'desk_set' ||
      partType === 'staircase_unit' ||
      partType === 'bathroom_vanity'
    ) {
      // Solid oak knock / furniture set
      this.playTone(ctx, now, 'triangle', 220 * p, 115 * p, 0.11, 0.22);
      this.playTone(ctx, now + 0.05, 'sine', 540 * p, 420 * p, 0.07, 0.09);
    } else if (
      partType === 'tv_entertainment' ||
      partType === 'refrigerator_unit' ||
      partType === 'washer_dryer' ||
      partType === 'gaming_pc_setup' ||
      partType === 'espresso_microwave' ||
      partType === 'home_server_solar' ||
      partType === 'home_theater_projector' ||
      partType === 'ev_wall_charger' ||
      partType === 'metal_roof'
    ) {
      // Crisp smart appliance chime + relay click
      this.playTone(ctx, now, 'sine', 660 * p, 880 * p, 0.09, 0.14);
      this.playTone(ctx, now + 0.06, 'sine', 990 * p, 1180 * p, 0.11, 0.12);
    } else if (
      partType === 'potted_fiddle_fig' ||
      partType === 'monstera_planter' ||
      partType === 'olive_tree_pot' ||
      partType === 'flower_garden_bed' ||
      partType === 'japanese_maple' ||
      partType === 'cypress_hedge' ||
      partType === 'bamboo_planter' ||
      partType === 'koi_water_garden'
    ) {
      // Soft terracotta pot thump & foliage rustle
      this.playTone(ctx, now, 'triangle', 165 * p, 90 * p, 0.1, 0.18);
      this.playNoiseBurst(ctx, now + 0.02, 0.14, 1400 * p, 0.11);
    } else if (
      partType === 'golden_retriever' ||
      partType === 'tabby_cat_tree' ||
      partType === 'aquarium_fish_tank' ||
      partType === 'backyard_chicken_coop' ||
      partType === 'songbird_bath_feeder' ||
      partType === 'cottontail_bunny_hutch' ||
      partType === 'village_folk'
    ) {
      // Warm cheerful double chirp / lively village greeting
      this.playTone(ctx, now, 'sine', 520 * p, 780 * p, 0.08, 0.13);
      this.playTone(ctx, now + 0.075, 'triangle', 680 * p, 920 * p, 0.1, 0.11);
    } else if (partType === 'plaza_fountain') {
      // Stone splash + shimmering chime
      this.playNoiseBurst(ctx, now, 0.2, 1600 * p, 0.15);
      this.playTone(ctx, now + 0.03, 'sine', 740 * p, 1040 * p, 0.14, 0.12);
    } else if (partType === 'clock_tower') {
      // Deep civic bell toll
      this.playTone(ctx, now, 'sine', 330 * p, 328 * p, 0.42, 0.2);
      this.playTone(ctx, now + 0.02, 'triangle', 660 * p, 656 * p, 0.26, 0.1);
    } else if (
      partType === 'cobble_street' ||
      partType === 'village_lamp_bench' ||
      partType === 'market_stall' ||
      partType === 'bakery_cafe' ||
      partType === 'village_gazebo' ||
      partType === 'craft_barn' ||
      partType === 'timber_bridge'
    ) {
      // Village civic timber & stone set
      this.playTone(ctx, now, 'triangle', 145 * p, 72 * p, 0.15, 0.22);
      this.playNoiseBurst(ctx, now + 0.02, 0.12, 850 * p, 0.15);
    } else {
      // Shingles & roof panels
      this.playTone(ctx, now, 'triangle', 170 * p, 75 * p, 0.14, 0.22);
      this.playNoiseBurst(ctx, now, 0.12, 700 * p, 0.16);
    }
  }

  public playDemolish() {
    villageAudio2.playSfx('demolish');
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, now, 'sawtooth', 190, 62, 0.18, 0.18);
    this.playNoiseBurst(ctx, now + 0.02, 0.16, 480, 0.18);
  }

  public playBlocked() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, now, 'square', 150, 115, 0.09, 0.08);
  }

  public playPhaseComplete() {
    villageAudio2.playSfx('fanfare', 1.0);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      this.playTone(ctx, now + idx * 0.08, 'triangle', freq, freq, 0.28, 0.14);
    });
  }

  public playHouseComplete() {
    villageAudio2.playSfx('fanfare', 1.12);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      this.playTone(ctx, now + idx * 0.1, 'triangle', freq, freq, 0.45, 0.16);
    });
  }

  public playIncomeChime() {
    villageAudio2.playSfx('coins');
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, now, 'sine', 880, 900, 0.11, 0.08);
    this.playTone(ctx, now + 0.075, 'sine', 1174.66, 1185, 0.16, 0.09);
  }

  public playContractComplete() {
    villageAudio2.playSfx('fanfare', 1.06);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    notes.forEach((freq, idx) => {
      this.playTone(ctx, now + idx * 0.075, 'triangle', freq, freq, 0.34, 0.14);
    });
  }

  public playTruckHorn() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, now, 'sawtooth', 311.13, 308, 0.12, 0.08);
    this.playTone(ctx, now + 0.14, 'sawtooth', 392.0, 388, 0.2, 0.09);
  }

  public playCitizenChirp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const p = this.pitchFactor();
    this.playTone(ctx, now, 'sine', 640 * p, 860 * p, 0.08, 0.1);
    this.playTone(ctx, now + 0.07, 'triangle', 880 * p, 1080 * p, 0.09, 0.08);
  }

  private playTone(
    ctx: AudioContext,
    start: number,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    duration: number,
    gainPeak: number,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);

    const scaledPeak = Math.max(0.0002, gainPeak * this.volumeScale);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(scaledPeak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  private playNoiseBurst(
    ctx: AudioContext,
    start: number,
    duration: number,
    filterFreq: number,
    gainPeak: number,
  ) {
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.45));
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, start);

    const scaledPeak = Math.max(0.0002, gainPeak * this.volumeScale);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(scaledPeak, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(start);
  }
}

export const constructionAudio = new ConstructionAudioSynth();
