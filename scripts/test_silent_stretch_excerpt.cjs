#!/usr/bin/env node
// Test-only checks for the Appendix B broadcasting scene. Nothing here ships. The
// results are recomputed by a small broadcasting routine that works on shapes from the last
// axis on, as the appendix states the rule.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'silent-stretch', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /its channel means are −1, 0 and 1/, anchors: ['silent-stretch-playback-help'], wide: [713, 336], narrow: [330, 376]});

const matched = (a, b) => { const n = Math.max(a.length, b.length), out = []; for (let k = 1; k <= n; k++) { const x = a[a.length - k] ?? 1, y = b[b.length - k] ?? 1; if (x !== y && x !== 1 && y !== 1) throw new Error(`sizes ${x} and ${y}`); out.unshift(Math.max(x, y)); } return out; };
const at = (data, shape, index) => { let flat = 0; shape.forEach((size, k) => { const i = index[index.length - shape.length + k]; flat = flat * size + (size === 1 ? 0 : i); }); return data[flat]; };
const minusAll = (image, shape, means, small) => { const size = matched(shape, small), out = []; for (let c = 0; c < size[1]; c++) for (let y = 0; y < size[2]; y++) for (let x = 0; x < size[3]; x++) out.push(at(image, shape, [0, c, y, x]) - at(means, small, [0, c, y, x])); return {size, out}; };
const declared = f => { const d = f.root.dataset, means = numbers(d.values), high = Number(d.height), wide = Number(d.width); return {means, shape: [1, means.length, high, wide], image: means.flatMap(v => Array(high * wide).fill(v))}; };
// The number each cell of a 3 × 2 × 3 row stands for: a patch or a strip holds one number for all its cells.
const cells = (f, id) => { const out = []; for (let c = 0; c < 3; c++) for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { const node = f.$(`[data-mark="${id}-${c}-${x}"]`) || f.$(`[data-mark="${id}-${c}"]`); if (node) out.push(Number(node.dataset.number)); } return out; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, minus = v => String(v).replace('-', '−');
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('stretch: the image, the means and the two lines are the appendix\'s', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME); assert(source.includes(')  # (B=1, C=3, H=2, W=3)')); for (const v of d.means) assert(source.includes(`[[${Array(3).fill(v.toFixed(1)).join(', ')}], [${Array(3).fill(v.toFixed(1)).join(', ')}]]`)); assert(source.includes('wrong = images - channel_mean.reshape(3)'));
});
test('stretch: both results are drawn as the matching rule gives them, in the same shape', t => {
  const f = fixture(t, NAME), d = declared(f), right = minusAll(d.image, d.shape, d.means, [1, 3, 1, 1]), wrong = minusAll(d.image, d.shape, d.means, [3]); assert.deepEqual(right.size, wrong.size); assert.deepEqual(right.size, d.shape); assert(right.out.every(v => v === 0)); f.load(); f.open();
  f.seek(end(0)); assert.equal(cells(f, 'result').length, 0); f.seek(end(1)); assert.deepEqual(cells(f, 'result'), right.out); assert.equal(text(f, 'zero'), 'all zero'); f.seek(end(2)); assert.equal(cells(f, 'result').length, 0);
  for (const step of [3, 4, 5]) { f.seek(end(step)); assert.deepEqual(cells(f, 'result'), wrong.out); }
});
test('stretch: the wrong result is striped, the right one is one empty patch for each channel', t => {
  const f = fixture(t, NAME); f.load(); f.open(); const strips = () => [...f.root.querySelectorAll('[data-mark^="result-"]')], looks = c => new Set([0, 1, 2].map(x => f.$(`[data-mark="result-${c}-${x}"]`).getAttribute('class'))).size; f.seek(end(1)); assert.equal(strips().length, 3); assert(strips().every(n => n.classList.contains('is-zero'))); f.seek(end(3)); assert.equal(strips().length, 9); for (const c of [0, 1, 2]) assert.equal(looks(c), 3);
});
test('stretch: the spread means follow the channel or the column', t => {
  const f = fixture(t, NAME), {means} = declared(f); f.load(); f.open(); for (const [step, pick] of [[1, c => means[c]], [2, (_, x) => means[x]]]) { f.seek(end(step)); assert.deepEqual(cells(f, 'spread'), [0, 1, 2].flatMap(c => [0, 1].flatMap(() => [0, 1, 2].map(x => pick(c, x))))); }
});
test('stretch: the channel means of the wrong result are the ones the appendix names', t => {
  const f = fixture(t, NAME), d = declared(f), {out} = minusAll(d.image, d.shape, d.means, [3]), means = [0, 1, 2].map(c => out.slice(6 * c, 6 * c + 6).reduce((a, b) => a + b, 0) / 6); assert(chapterSource(NAME).includes(`subtraction leaves \`[${means.join(', ')}]\``)); f.load(); f.open(); f.seek(end(3)); assert.equal(text(f, 'mean-0'), undefined); f.seek(end(4)); assert.deepEqual([0, 1, 2].map(c => text(f, `mean-${c}`)), means.map(v => `mean ${minus(v)}`));
});
test('stretch: with a width of 4 the bare list is refused and the kept axes still work', t => {
  const f = fixture(t, NAME); assert.throws(() => matched([1, 3, 2, 4], [3]), /sizes 4 and 3/); assert.deepEqual(matched([1, 3, 2, 4], [1, 3, 1, 1]), [1, 3, 2, 4]); assert.match(f.$('.mechanism-check p').textContent, /^It stops with an error\. The last axis has size 4, the list has size 3/);
});
