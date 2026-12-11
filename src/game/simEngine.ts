import type { LightingPreset } from './constructionRules';
import { DEFAULT_SIM_SEED, createRng, normalizeSeed } from './rng';
import {
  INCOME_INTERVAL_SECONDS,
  MAYOR_DISPATCH_EVENTS,
  type ActiveMayorBuff,
  type GameMode,
  type MayorDispatchEvent,
} from './villageGameplay';

export const SIM_STEP_SECONDS = 0.25;

export interface SimRuntimeState {
  simSeed: number;
  elapsedSeconds: number;
  incomeTimer: number;
  incomeCycleCount: number;
  skyCycleTimer: number;
  dispatchTimer: number;
  hazardCooldownSec: number;
  stormRemainingSec: number;
  truckCooldown: number;
  buffTimerSec: number;
  villageDay: number;
  lightingPreset: LightingPreset;
  autoCycleSky: boolean;
  activeBuff: ActiveMayorBuff | null;
  pendingDispatch: MayorDispatchEvent | null;
  expressTruckReady: boolean;
}

export interface SimStepContext {
  gameMode: GameMode;
  population: number;
  incomePerCycle: number;
  bakeryCount: number;
  stallCount: number;
  allowEventsInSandbox?: boolean;
  hasActiveFire?: boolean;
}

export interface SimStepEffects {
  budgetDelta: number;
  incomePayouts: number[];
  caravanBonusTotal: number;
  triggeredDispatches: MayorDispatchEvent[];
  expiredBuffLabels: string[];
  lightingChanged: boolean;
  dayIncremented: number;
  truckRespawned: boolean;
  fireTriggered: boolean;
  stormEnded: boolean;
}

export function createInitialSimRuntimeState(
  options?: {
    simSeed?: number;
    elapsedSeconds?: number;
    lightingPreset?: LightingPreset;
    autoCycleSky?: boolean;
    expressTruckReady?: boolean;
  },
): SimRuntimeState {
  return {
    simSeed: normalizeSeed(options?.simSeed ?? DEFAULT_SIM_SEED),
    elapsedSeconds: options?.elapsedSeconds ?? 0,
    incomeTimer: 0,
    incomeCycleCount: 0,
    skyCycleTimer: 0,
    dispatchTimer: 0,
    hazardCooldownSec: 0,
    stormRemainingSec: 0,
    truckCooldown: 0,
    buffTimerSec: 0,
    villageDay: 1,
    lightingPreset: options?.lightingPreset ?? 'morning',
    autoCycleSky: options?.autoCycleSky ?? false,
    activeBuff: null,
    pendingDispatch: null,
    expressTruckReady: options?.expressTruckReady ?? true,
  };
}

export function createEmptySimEffects(): SimStepEffects {
  return {
    budgetDelta: 0,
    incomePayouts: [],
    caravanBonusTotal: 0,
    triggeredDispatches: [],
    expiredBuffLabels: [],
    lightingChanged: false,
    dayIncremented: 0,
    truckRespawned: false,
    fireTriggered: false,
    stormEnded: false,
  };
}

export function stepSimQuantum(
  prev: SimRuntimeState,
  ctx: SimStepContext,
  effects: SimStepEffects = createEmptySimEffects(),
  dtStep = SIM_STEP_SECONDS,
): SimRuntimeState {
  const rng = createRng(prev.simSeed);
  let simSeed = prev.simSeed;
  const elapsedSeconds = prev.elapsedSeconds + dtStep;

  let lightingPreset = prev.lightingPreset;
  let skyCycleTimer = prev.skyCycleTimer;
  let villageDay = prev.villageDay;

  if (prev.autoCycleSky) {
    skyCycleTimer += dtStep;
    if (skyCycleTimer >= 20) {
      skyCycleTimer -= 20;
      effects.lightingChanged = true;
      if (lightingPreset === 'morning') {
        lightingPreset = 'golden';
      } else if (lightingPreset === 'golden') {
        lightingPreset = 'evening';
      } else {
        lightingPreset = 'morning';
        villageDay += 1;
        effects.dayIncremented += 1;
      }
    }
  }

  let activeBuff = prev.activeBuff;
  let buffTimerSec = prev.buffTimerSec;
  if (activeBuff) {
    buffTimerSec += dtStep;
    if (buffTimerSec >= 1) {
      const wholeStep = Math.floor(buffTimerSec);
      buffTimerSec -= wholeStep;
      const nextRem = activeBuff.remainingSeconds - wholeStep;
      if (nextRem <= 0) {
        effects.expiredBuffLabels.push(activeBuff.label);
        activeBuff = null;
      } else {
        activeBuff = { ...activeBuff, remainingSeconds: nextRem };
      }
    }
  } else {
    buffTimerSec = 0;
  }

  let stormRemainingSec = prev.stormRemainingSec;
  if (stormRemainingSec > 0) {
    stormRemainingSec = Math.max(0, stormRemainingSec - dtStep);
    if (stormRemainingSec === 0) {
      effects.stormEnded = true;
    }
  }

  const eventsActive = ctx.gameMode === 'career' || Boolean(ctx.allowEventsInSandbox);
  let hazardCooldownSec = prev.hazardCooldownSec;
  if (eventsActive && villageDay >= 3 && !ctx.hasActiveFire && stormRemainingSec <= 0) {
    hazardCooldownSec += dtStep;
    if (hazardCooldownSec >= 95) {
      hazardCooldownSec = 0;
      const roll = rng.next();
      simSeed = rng.state();
      if (roll < 0.35) {
        effects.fireTriggered = true;
      }
    }
  }

  if (ctx.gameMode !== 'career') {
    return {
      ...prev,
      simSeed,
      elapsedSeconds,
      lightingPreset,
      skyCycleTimer,
      villageDay,
      activeBuff,
      buffTimerSec,
      hazardCooldownSec,
      stormRemainingSec,
    };
  }

  let expressTruckReady = prev.expressTruckReady;
  let truckCooldown = prev.truckCooldown;
  if (!expressTruckReady) {
    truckCooldown += dtStep;
    if (truckCooldown >= 20) {
      truckCooldown = 0;
      expressTruckReady = true;
      effects.truckRespawned = true;
    }
  }

  let pendingDispatch = prev.pendingDispatch;
  let dispatchTimer = prev.dispatchTimer;
  if (!pendingDispatch && ctx.population >= 4) {
    dispatchTimer += dtStep;
    if (dispatchTimer >= 26) {
      dispatchTimer = 0;
      const picked = rng.pick(MAYOR_DISPATCH_EVENTS);
      simSeed = rng.state();
      pendingDispatch = picked;
      effects.triggeredDispatches.push(picked);
    }
  }

  let incomeTimer = prev.incomeTimer;
  let incomeCycleCount = prev.incomeCycleCount;
  if (ctx.incomePerCycle <= 0) {
    incomeTimer = 0;
  } else {
    incomeTimer += dtStep;
    if (incomeTimer >= INCOME_INTERVAL_SECONDS) {
      incomeTimer -= INCOME_INTERVAL_SECONDS;
      incomeCycleCount += 1;
      if (incomeCycleCount % 3 === 0) {
        villageDay += 1;
        effects.dayIncremented += 1;
      }

      const caravanBonus =
        incomeCycleCount % 3 === 0 && ctx.bakeryCount + ctx.stallCount > 0
          ? ctx.bakeryCount * 450 + ctx.stallCount * 220
          : 0;
      const totalPayout = ctx.incomePerCycle + caravanBonus;
      effects.budgetDelta += totalPayout;
      effects.incomePayouts.push(totalPayout);
      effects.caravanBonusTotal += caravanBonus;
    }
  }

  return {
    simSeed,
    elapsedSeconds,
    incomeTimer,
    incomeCycleCount,
    skyCycleTimer,
    dispatchTimer,
    hazardCooldownSec,
    stormRemainingSec,
    truckCooldown,
    buffTimerSec,
    villageDay,
    lightingPreset,
    autoCycleSky: prev.autoCycleSky,
    activeBuff,
    pendingDispatch,
    expressTruckReady,
  };
}

export function advanceSimulationFixedStep(
  prev: SimRuntimeState,
  accumulatorSec: number,
  simDt: number,
  ctx: SimStepContext,
): {
  sim: SimRuntimeState;
  accumulatorSec: number;
  effects: SimStepEffects;
} {
  const clampedDt = Number.isFinite(simDt) ? Math.max(0, Math.min(2, simDt)) : 0;
  let acc = Math.max(0, accumulatorSec) + clampedDt;
  let sim = prev;
  const effects = createEmptySimEffects();

  while (acc >= SIM_STEP_SECONDS) {
    acc -= SIM_STEP_SECONDS;
    sim = stepSimQuantum(sim, ctx, effects, SIM_STEP_SECONDS);
  }

  return {
    sim,
    accumulatorSec: acc,
    effects,
  };
}
