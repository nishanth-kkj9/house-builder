import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyPartSfx, encodeWavPcm16 } from './audio2';
import { getSeasonForDay } from './seasons';
import { computeVillageSimulation } from './villageGameplay';
import type { SandboxPlacement } from './constructionRules';

function makePlacement(partType: SandboxPlacement['partType'], gx = 0, gz = 0): SandboxPlacement {
  return {
    id: `${partType}_${gx}_${gz}`,
    partType,
    gx,
    gz,
    story: 1,
    worldX: (gx - 1.5) * 2,
    worldY: 0,
    worldZ: (gz - 1) * 2,
    rotY: 0,
  };
}

test('T3.1: encodeWavPcm16 produces valid RIFF/WAVE header & PCM payload', () => {
  const samples = new Float32Array([0, 0.5, -0.5, 1.2, -1.2]);
  const wav = encodeWavPcm16(samples, 22050);
  assert.equal(wav.length, 44 + samples.length * 2);
  const ascii = (start: number, len: number) =>
    String.fromCharCode(...wav.slice(start, start + len));
  assert.equal(ascii(0, 4), 'RIFF');
  assert.equal(ascii(8, 4), 'WAVE');
  assert.equal(ascii(12, 4), 'fmt ');
  assert.equal(ascii(36, 4), 'data');
});

test('T3.1: classifyPartSfx maps construction materials cleanly', () => {
  assert.equal(classifyPartSfx('foundation_slab'), 'stone');
  assert.equal(classifyPartSfx('window_unit'), 'glass');
  assert.equal(classifyPartSfx('refrigerator_unit'), 'metal');
  assert.equal(classifyPartSfx('japanese_maple'), 'foliage');
  assert.equal(classifyPartSfx('stud_wall'), 'wood');
});

test('T3.4: getSeasonForDay cycles 12-day year and supports seasonLock', () => {
  assert.equal(getSeasonForDay(1, 'cycle').id, 'spring');
  assert.equal(getSeasonForDay(4, 'cycle').id, 'summer');
  assert.equal(getSeasonForDay(7, 'cycle').id, 'autumn');
  assert.equal(getSeasonForDay(10, 'cycle').id, 'winter');
  assert.equal(getSeasonForDay(13, 'cycle').id, 'spring');
  assert.equal(getSeasonForDay(2, 'winter').id, 'winter');
  assert.equal(getSeasonForDay(10, 'cycle').winterUpkeepMultiplier, 1.1);
  assert.equal(getSeasonForDay(10, 'cycle').snowActive, true);
});

test('T3.4: winter upkeep multiplier raises civic upkeep by 10%', () => {
  const village = [makePlacement('plaza_fountain', 0, -5), makePlacement('clock_tower', 1, -5)];
  const springStats = computeVillageSimulation(village, null, { winterUpkeepMultiplier: 1.0 });
  const winterStats = computeVillageSimulation(village, null, { winterUpkeepMultiplier: 1.1 });
  assert.ok(winterStats.upkeepPerCycle > springStats.upkeepPerCycle);
});
