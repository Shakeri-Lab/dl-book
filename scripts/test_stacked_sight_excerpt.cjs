#!/usr/bin/env node
// Test-only checks for the Chapter 9 stacked-kernels scene. Nothing here ships. The patch is
// found by pushing a single bright pixel through the layers and seeing which ones arrive.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'stacked-sight', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Together they cover 5 × 5 pixels/, anchors: ['stacked-sight-playback-help'], wide: [713, 344], narrow: [330, 470]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const spread = (map, k) => map.map((row, r) => row.map((_, c) => { const h = (k - 1) / 2; for (let i = -h; i <= h; i++) for (let j = -h; j <= h; j++) if (map[r + i]?.[c + j]) return 1; return 0; }));
const seen = kernels => { const n = 7; let count = 0; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { let map = Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => i === r && j === c ? 1 : 0)); for (const k of kernels) map = spread(map, k); count += map[3][3]; } return count; };
const on = (f, g) => f.root.querySelectorAll(`[data-drawing] [data-mark="on-${g}"]`).length;
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('sight: two small layers reach 25 pixels, just like one large one', t => {
  const f = fixture(t, NAME); assert.equal(seen([3]), 9); assert.equal(seen([3, 3]), 25); assert.equal(seen([5]), 25); f.load(); f.open();
  f.seek(end(0)); assert.deepEqual([0, 1, 2].map(g => on(f, g)), [0, 0, 1]); f.seek(end(1)); assert.deepEqual([0, 1, 2].map(g => on(f, g)), [0, 9, 1]);
  for (const step of [2, 3, 4]) { f.seek(end(step)); assert.deepEqual([0, 1, 2].map(g => on(f, g)), [seen([3, 3]), seen([3]), 1]); assert.equal(text(f, 'size-0'), 'sees 5 × 5'); }
});
test('sight: the patch grows window by window', t => {
  const f = fixture(t, NAME); f.load(); f.open(); let last = 0; for (let time = scene.beats[2]; time < scene.beats[3]; time += 0.4) { f.seek(time); assert(on(f, 0) >= last); last = on(f, 0); } assert.equal(last, 25);
});
test('sight: the weights are drawn one square each', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(3)); const squares = k => f.root.querySelectorAll(`[data-drawing] [data-mark="weight-${k}"]`).length;
  assert.equal(squares(3), 18); assert.equal(squares(5), 25); assert.equal(text(f, 'pair'), '= 18 weights'); assert.equal(text(f, 'single'), '= 25 weights');
});
test('sight: the parameter counts at 32 channels are the chapter\'s', t => {
  const f = fixture(t, NAME), C = Number(f.root.dataset.channels), scope = f.$('.mechanism-boundary').textContent, pair = 2 * (9 * C * C + C), single = 25 * C * C + C;
  assert(chapterSource(NAME).includes(`C = ${C}`)); assert(scope.includes(pair.toLocaleString('en-US')) && scope.includes(single.toLocaleString('en-US'))); assert.equal(Math.round(100 * (1 - pair / single)), 28);
});
test('sight: the check answer stacks a 3 and a 5', t => { assert.equal(seen([3, 5]), 49); assert.equal(9 + 25, 34); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^7 × 7.*34 weights, one 7 × 7 kernel needs 49/); });
