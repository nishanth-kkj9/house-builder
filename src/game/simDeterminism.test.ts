import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_KEYMAP,
  DEFAULT_SETTINGS,
  MAX_HISTORY_ENTRIES,
  TM_SETTINGS_KEY,
  normalizeSettings,
  parseSettings,
  pushCappedHistory,
} from '../state/settings';
import { applyPresetToPlot } from './constructionRules';
import { DEFAULT_SIM_SEED, createRng, mulberry32 } from './rng';
import {
  SIM_STEP_SECONDS,
  advanceSimulationFixedStep,
  createInitialSimRuntimeState,
} from './simEngine';
import { computeVillageSimulation, pickCitizenThought } from './villageGameplay';

test('mulberry32 and createRng produce identical deterministic streams for a fixed seed', () => {
  const a = mulberry32(424242);
  const b = mulberry32(424242);
  for (let i = 0; i < 25; i++) {
    assert.equal(a(), b());
  }

  const r1 = createRng(9911);
  const r2 = createRng(9911);
  const picks1 = [r1.nextInt(100), r1.pick(['alpha', 'beta', 'gamma']), r1.state()];
  const picks2 = [r2.nextInt(100), r2.pick(['alpha', 'beta', 'gamma']), r2.state()];
  assert.deepEqual(picks1, picks2);
});

test('1000 fixed 250ms simulation steps produce identical budget, day, and dispatch outcomes', () => {
  const hamlet = applyPresetToPlot([], 'hamlet', 'center');
  const stats = computeVillageSimulation(hamlet.placements);
  const ctx = {
    gameMode: 'career' as const,
    population: stats.population,
    incomePerCycle: stats.incomePerCycle,
    bakeryCount: stats.bakeryCount,
    stallCount: stats.stallCount,
  };

  function runScriptedSim(seed: number) {
    let sim = createInitialSimRuntimeState({ simSeed: seed, autoCycleSky: true });
    let acc = 0;
    let totalEarned = 0;
    const dispatchedIds: string[] = [];

    for (let step = 0; step < 1000; step++) {
      // Simulate variable frame delta jitter around 0.25s while stepping in fixed 0.25s quanta
      const dt = step % 3 === 0 ? 0.19 : step % 3 === 1 ? 0.31 : 0.25;
      const out = advanceSimulationFixedStep(sim, acc, dt, ctx);
      sim = out.sim;
      acc = out.accumulatorSec;
      totalEarned += out.effects.budgetDelta;
      for (const ev of out.effects.triggeredDispatches) {
        dispatchedIds.push(ev.id);
      }
      // Scripted Mayor resolution: pick option A with buff whenever pending
      if (sim.pendingDispatch) {
        const opt = sim.pendingDispatch.optionA;
        sim = {
          ...sim,
          pendingDispatch: null,
          activeBuff: opt.buff
            ? {
                id: opt.buff.id,
                label: opt.buff.label,
                incomeMultiplier: opt.buff.incomeMultiplier,
                happinessBonus: opt.buff.happinessBonus,
                remainingSeconds: opt.buff.durationSeconds,
              }
            : sim.activeBuff,
        };
      }
    }

    return {
      simSeed: sim.simSeed,
      elapsedSeconds: sim.elapsedSeconds,
      villageDay: sim.villageDay,
      lightingPreset: sim.lightingPreset,
      incomeCycleCount: sim.incomeCycleCount,
      totalEarned,
      dispatchedIds,
    };
  }

  const run1 = runScriptedSim(DEFAULT_SIM_SEED);
  const run2 = runScriptedSim(DEFAULT_SIM_SEED);
  assert.deepEqual(run1, run2);
  assert.equal(SIM_STEP_SECONDS, 0.25);
  assert.ok(run1.elapsedSeconds >= 249.5);
  assert.ok(run1.totalEarned > 10000);
  assert.ok(run1.dispatchedIds.length >= 8);

  // Determinism check for citizen dialogue
  assert.equal(
    pickCitizenThought(stats, 3, DEFAULT_SIM_SEED),
    pickCitizenThought(stats, 3, DEFAULT_SIM_SEED),
  );
});

test('settings store validates, clamps, and safely falls back on corrupt JSON under tm_settings_v1', () => {
  assert.equal(TM_SETTINGS_KEY, 'tm_settings_v1');
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings('{not valid json'), DEFAULT_SETTINGS);

  const customized = normalizeSettings({
    master: 2.5,
    music: -1,
    quality: 'high',
    reducedMotion: true,
    colorblindGhosts: true,
    uiScale: 1.5,
    keymap: { rotate: 'KeyQ' },
  });

  assert.equal(customized.master, 1);
  assert.equal(customized.music, 0);
  assert.equal(customized.quality, 'high');
  assert.equal(customized.reducedMotion, true);
  assert.equal(customized.colorblindGhosts, true);
  assert.equal(customized.uiScale, 1.25);
  assert.equal(customized.keymap.rotate, 'KeyQ');
  assert.equal(customized.keymap.move, DEFAULT_KEYMAP.move);

  const reparsed = parseSettings(JSON.stringify(customized));
  assert.deepEqual(reparsed, customized);
});

test('pushCappedHistory caps undo/redo stacks strictly at 100 entries (FIFO drop)', () => {
  assert.equal(MAX_HISTORY_ENTRIES, 100);
  let stack: number[] = [];
  for (let i = 1; i <= 150; i++) {
    stack = pushCappedHistory(stack, i);
  }
  assert.equal(stack.length, 100);
  assert.equal(stack[0], 51);
  assert.equal(stack[99], 150);
});
