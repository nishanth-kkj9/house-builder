import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearAnalyticsBuffer,
  readAnalyticsBuffer,
  recordAnalyticsEvent,
} from './analytics';
import { createSandboxPreset } from './constructionRules';
import {
  CURATED_GALLERY_BUILDS,
  SHARE_CODE_PREFIX,
  buildGalleryItemState,
  decodeShareCode,
  encodeShareCode,
} from './shareCode';

function withMockStorage(fn: () => void, dnt?: string) {
  const store = new Map<string, string>();
  const origWindow = (globalThis as { window?: unknown }).window;
  const origNav = (globalThis as { navigator?: unknown }).navigator;

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
      doNotTrack: dnt,
    },
  });
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { doNotTrack: dnt },
  });

  try {
    fn();
  } finally {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: origWindow });
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: origNav });
  }
}

test('M6 T6.2: TM1 share code round-trips manor preset accurately', () => {
  const manor = createSandboxPreset('manor', 'center', 'terracotta');
  const code = encodeShareCode(manor.placements, 98765);
  assert.ok(code.startsWith(SHARE_CODE_PREFIX));

  const decoded = decodeShareCode(code);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.placementCount, manor.placements.length);
    assert.equal(decoded.state.simSeed, 98765);
    assert.equal(decoded.state.sandboxPlacements[0].partType, manor.placements[0].partType);
    assert.equal(decoded.state.sandboxPlacements[0].style, 'terracotta');
    assert.ok(decoded.state.sandboxPlacements.some((p) => p.partType === 'metal_roof'));
  }
});

test('M6 T6.2: share code decoder rejects malformed prefixes, unknown parts, and out-of-bounds coordinates', () => {
  assert.equal(decodeShareCode('BAD:123').ok, false);
  assert.equal(decodeShareCode('TM1:not-base64-json').ok, false);

  const badPartPayload = Buffer.from(
    JSON.stringify({ v: 1, p: [['unknown_gadget_xyz', 0, 0, 1, 0]] }),
    'utf-8',
  ).toString('base64url');
  assert.equal(decodeShareCode(`TM1:${badPartPayload}`).ok, false);

  const outOfBoundsPayload = Buffer.from(
    JSON.stringify({ v: 1, p: [['foundation_slab', 999, 0, 1, 0]] }),
    'utf-8',
  ).toString('base64url');
  assert.equal(decodeShareCode(`TM1:${outOfBoundsPayload}`).ok, false);
});

test('M6 T6.2: all 6 curated gallery builds compile into valid TM1 share codes', () => {
  assert.equal(CURATED_GALLERY_BUILDS.length, 6);
  for (const item of CURATED_GALLERY_BUILDS) {
    const built = buildGalleryItemState(item);
    assert.ok(built.state.sandboxPlacements.length > 0);
    const decoded = decodeShareCode(built.shareCode);
    assert.equal(decoded.ok, true, `Curated item ${item.id} failed share-code decode`);
  }
});

test('M6 T6.4: local analytics respects DNT=1 and enforces 200-event ring buffer cap', () => {
  withMockStorage(() => {
    clearAnalyticsBuffer();
    recordAnalyticsEvent('session_start');
    assert.equal(readAnalyticsBuffer().length, 0);
  }, '1');

  withMockStorage(() => {
    clearAnalyticsBuffer();
    for (let i = 0; i < 230; i++) {
      recordAnalyticsEvent('preset_applied', { idx: i });
    }
    const events = readAnalyticsBuffer();
    assert.equal(events.length, 200);
    assert.equal(events[0].meta?.idx, 30);
    assert.equal(events[199].meta?.idx, 229);
  });
});
