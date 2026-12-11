import assert from 'node:assert/strict';
import test from 'node:test';
import { applyDeadzone } from '../hooks/useGamepad';
import { evaluateOnboardingStep } from '../components/hud/OnboardingOverlay';
import { DEFAULT_KEYMAP, normalizeSettings } from '../state/settings';
import type { SandboxPlacement } from './constructionRules';

function p(partType: SandboxPlacement['partType'], gx = 0, gz = 0): SandboxPlacement {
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

test('T4.1: Onboarding progresses cleanly across all 6 builder steps', () => {
  assert.equal(evaluateOnboardingStep([], false).index, 1);
  assert.equal(evaluateOnboardingStep([p('foundation_slab')], false).index, 2);
  assert.equal(evaluateOnboardingStep([p('foundation_slab'), p('stud_wall')], false).index, 3);
  assert.equal(
    evaluateOnboardingStep([p('foundation_slab'), p('stud_wall'), p('door_unit')], false).index,
    4,
  );
  assert.equal(
    evaluateOnboardingStep(
      [p('foundation_slab'), p('stud_wall'), p('door_unit'), p('roof_shingles')],
      false,
    ).index,
    5,
  );
  const step6 = evaluateOnboardingStep(
    [
      p('foundation_slab'),
      p('stud_wall'),
      p('door_unit'),
      p('roof_shingles'),
      p('cobble_street'),
    ],
    false,
  );
  assert.equal(step6.index, 6);
  assert.equal(step6.completed, false);

  const done = evaluateOnboardingStep(
    [
      p('foundation_slab'),
      p('stud_wall'),
      p('door_unit'),
      p('roof_shingles'),
      p('cobble_street'),
    ],
    true,
  );
  assert.equal(done.completed, true);
});

test('T4.2 / T4.4: Settings clamps uiScale/FOV and preserves custom keymap bindings', () => {
  const s = normalizeSettings({
    uiScale: 1.9,
    fov: 120,
    reducedMotion: true,
    keymap: { rotate: 'KeyT' },
  });
  assert.equal(s.uiScale, 1.25);
  assert.equal(s.fov, 85);
  assert.equal(s.reducedMotion, true);
  assert.equal(s.keymap.rotate, 'KeyT');
  assert.equal(s.keymap.demolish, DEFAULT_KEYMAP.demolish);
});

test('T4.3: Gamepad deadzone zeroes drift below 0.15 and rescales active range', () => {
  assert.equal(applyDeadzone(0.1), 0);
  assert.equal(applyDeadzone(-0.15), 0);
  assert.ok(Math.abs(applyDeadzone(1) - 1) < 1e-6);
  assert.ok(Math.abs(applyDeadzone(-1) + 1) < 1e-6);
  assert.ok(applyDeadzone(0.575) > 0.49 && applyDeadzone(0.575) < 0.51);
});
