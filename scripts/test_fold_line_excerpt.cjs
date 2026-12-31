#!/usr/bin/env node
// Test-only checks for the Chapter 3 depth scene. Nothing here ships. The folded
// line is recomputed by running a small ReLU network, unit by unit.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'fold-line', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Six layers make 64 pieces from 12 units/, anchors: ['fold-line-playback-help'], wide: [713, 326], narrow: [330, 392]});
registerDialTests(NAME, {probe: 5, read: f => f.root.dataset.layers});

const relu = v => Math.max(0, v), net = (x, layers) => { for (let i = 0; i < layers; i++) x = 2 * relu(x) - 4 * relu(x - 0.5); return x; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
// Every drawn segment, in the units of the plot, from left to right.
const drawn = f => [0, 1].flatMap(i => { const d = f.$(`[data-mark="line-${i}"]`)?.getAttribute('d') ?? ''; return d.split('M').filter(Boolean).map(s => s.split('L').map(p => { const [x, y] = p.trim().split(' ').map(Number); return [(x - 40) / 428, (296 - y) / 132]; })); }).sort((a, b) => a[0][0] - b[0][0]);

test('fold: the tent and the two counts are the chapter\'s', t => { const source = chapterSource(NAME); assert(source.includes('t(x) = 2\\,\\mathrm{ReLU}(x) - 4\\,\\mathrm{ReLU}(x - \\tfrac{1}{2})')); assert(source.includes('$2^L$ linear pieces from only $2L$ units')); });
test('fold: at rest the line is the output of a ReLU network with that many layers', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const layers of [0, 1, 2, 3, 4, 6, 7]) { drag(f, layers); const S = drawn(f); assert.equal(S.length, 2 ** layers); assert.equal(text(f, 'pieces'), String(2 ** layers)); assert.equal(text(f, 'units'), String(2 * layers));
    let last = 0; for (const [[x1, y1], [x2, y2]] of S) { close(x1, last, 2e-4); last = x2; for (const u of [0.1, 0.5, 0.8]) close(y1 + u * (y2 - y1), net(x1 + u * (x2 - x1), layers), 5e-3 * 2 ** Math.max(0, layers - 3)); } close(last, 1, 2e-4); }
});
test('fold: neighboring pieces have different slopes, so no piece is counted twice', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); drag(f, 5); const slopes = drawn(f).map(([[x1, y1], [x2, y2]]) => Math.sign((y2 - y1) / (x2 - x1))); slopes.slice(1).forEach((v, i) => assert.equal(v, -slopes[i])); });
test('fold: a layer first stretches the line to twice its height and then folds what lies above 1', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let top = 0, crossed = false; const start = scene.beats[2], length = scene.beats[3] - start;
  for (let u = 0.08; u < 0.76; u += 0.01) { f.seek(start + u * length); const ys = drawn(f).flat().map(p => p[1]), high = Math.max(...ys); if (high < top - 1e-6) crossed = true; else assert(!crossed || high <= 1 + 1e-6 || high <= top, 'it never stretches again'); top = Math.max(top, high); assert(Math.min(...ys) > -1e-3); }
  close(top, 2, 0.02); f.seek(end(2)); close(Math.max(...drawn(f).flat().map(p => p[1])), 1, 1e-3);
});
test('fold: the steps show 2, 4, 8 and 64 pieces, and the count for one wide layer', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); [[1, '2'], [2, '4'], [3, '8'], [4, '64'], [5, '64']].forEach(([step, n]) => { f.seek(end(step)); assert.equal(text(f, 'pieces'), n); }); assert.equal(text(f, 'shallow'), '63'); f.seek(end(3)); assert.equal(text(f, 'shallow'), undefined);
  // One hidden layer of k units has at most k bends: with the bends of the sawtooth at m / 64, 63 are needed.
  const slope = i => net((i + 0.75) / 64, 6) - net((i + 0.25) / 64, 6), bends = Array.from({length: 63}, (_, i) => Math.abs(slope(i + 1) - slope(i)) > 1e-9).filter(Boolean).length; assert.equal(bends, 63);
});
test('fold: the check answer', t => { assert.equal(2 ** 10 - 1, 1023); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^Ten layers have 20 units and make 1,024 pieces\. One wide layer would need at least 1,023 units\./); });
