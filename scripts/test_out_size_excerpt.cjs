#!/usr/bin/env node
// Test-only checks for the Chapter 8 output-size scene. Nothing here ships. Stops are counted
// by walking the window along the padded row until it no longer fits.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'out-size', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /With a stride of 2 the window moves two cells at a time\. It stops in only 4 places/, anchors: ['out-size-playback-help'], wide: [713, 344], narrow: [330, 392]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const walk = (n, k, p, s) => { let stops = 0; for (let at = -p; at + k <= n + p; at += s) stops++; return stops; };
const cases = f => { const r = numbers(f.root.dataset.regimes); return [0, 1, 2].map(i => [r[2 * i], r[2 * i + 1]]); };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const outs = (f, i) => [...f.root.querySelectorAll(`[data-drawing] [data-mark^="out-${i}-"]`)];

test('stops: the row, the window and the three settings are the code cell\'s', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), d = f.root.dataset; assert(source.includes(`x8 = torch.randn(1, 1, ${d.n}, ${d.n})`) && source.includes(`torch.randn(1, 1, ${d.k}, ${d.k})`) && source.includes(`for p, s in [${cases(f).map(c => `(${c.join(', ')})`).join(', ')}]:`));
});
test('stops: every setting writes one output per stop of the walk', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  cases(f).forEach(([p, s], i) => { f.seek(end(i + 1)); const want = walk(8, 3, p, s); assert.equal(outs(f, i).length, want); assert.equal(text(f, `count-${i}`), String(want)); assert.equal(outs(f, i + 1).length, 0); });
  assert.deepEqual(cases(f).map(([p, s]) => walk(8, 3, p, s)), [6, 8, 4]); f.seek(scene.duration); assert.equal(f.root.dataset.stops, '6 8 4');
});
test('stops: the outputs appear one by one as the window moves', t => {
  const f = fixture(t, NAME); f.load(); f.open(); let last = 0;
  for (let time = scene.beats[1]; time < scene.beats[2]; time += 0.25) { f.seek(time); const now = outs(f, 0).length; assert(now >= last && now - last <= 1); last = now; } assert.equal(last, 6);
});
test('stops: each output stands under the middle of its window', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(scene.duration);
  cases(f).forEach(([p, s], i) => outs(f, i).forEach((node, o) => close(Number(node.getAttribute('x')) + Number(node.getAttribute('width')) / 2, 206 + 36 * (1 - p + o * s + 1.5), 1e-6)));
});
test('stops: the check answer walks a row of 28', t => { assert.equal(walk(28, 3, 1, 2), 14); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^14\..*13 steps of 2/); });
