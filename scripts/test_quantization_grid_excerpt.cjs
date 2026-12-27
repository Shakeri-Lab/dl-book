#!/usr/bin/env node
// Test-only checks for the Chapter 17 quantization scene. Nothing here ships. The nearest
// allowed value is found by searching the whole list instead of by rounding.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'quantization-grid', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The largest move is 0\.127, from −0\.54 to −0\.667/, anchors: ['quantization-grid-playback-help'], wide: [713, 316], narrow: [330, 330]});
registerDialTests(NAME, {probe: 5, read: f => f.root.dataset.bits});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const allowed = (values, bits) => { const top = 2 ** (bits - 1) - 1, big = Math.max(...values.map(Math.abs)), list = []; for (let k = -top; k <= top; k++) list.push(big * k / top); return list; };
const nearest = (values, bits) => values.map(v => allowed(values, bits).reduce((best, a) => Math.abs(a - v) < Math.abs(best - v) ? a : best, Infinity));
const at = f => [...Array(8).keys()].map(i => Number(f.$(`[data-mark="w-${i}"]`).getAttribute('cx')));
const X = v => 44 + (v + 1) / 2 * 625;

test('rounding: the eight weights and the 3-bit rule are the chapter\'s', t => {
  const f = fixture(t, NAME), values = numbers(f.root.dataset.values), source = chapterSource(NAME);
  assert(source.includes(`values = np.array([${values.map(v => v.toFixed(2)).join(', ')}])`) && source.includes('grid = np.arange(-3, 4) / 3'));
  allowed(values, 3).forEach((v, i) => close(v, (i - 3) / 3, 1e-12));
});
test('rounding: every weight lands on the nearest allowed value at 3 and at 8 bits', t => {
  const f = fixture(t, NAME, {width: 713}), values = numbers(f.root.dataset.values); f.load(); f.open();
  f.seek(0); at(f).forEach((x, i) => close(x, X(values[i]), 0.01));
  for (const [step, bits] of [[1, 3], [3, 8], [5, 3]]) { f.seek(end(step)); at(f).forEach((x, i) => close(x, X(nearest(values, bits)[i]), 0.01)); }
});
test('rounding: two pairs share a value at 3 bits and none does at 8', t => {
  const f = fixture(t, NAME), values = numbers(f.root.dataset.values); f.load(); f.open();
  const pairs = bits => nearest(values, bits).filter((v, i, all) => all.findIndex(o => Math.abs(o - v) < 1e-9) !== i).length;
  assert.deepEqual([pairs(3), pairs(8)], [2, 0]);
  f.seek(end(2)); assert.equal(f.root.querySelectorAll('[data-mark="pair"]').length, 2);
});
test('rounding: the number of allowed values and the largest error follow the bits', t => {
  const f = fixture(t, NAME), values = numbers(f.root.dataset.values), knob = f.$('[data-dial] input'); f.load(); f.open();
  for (let bits = 2; bits <= 8; bits++) {
    knob.value = String(bits); knob.dispatchEvent(new f.w.Event('input', {bubbles: true}));
    assert.equal(f.$('[data-value="codes"]').textContent, `${allowed(values, bits).length} allowed values (${bits} bits)`);
    const worst = Math.max(...values.map((v, i) => Math.abs(v - nearest(values, bits)[i])));
    close(Number(f.root.dataset.worst), worst, 1e-9); assert(worst <= 1 / (2 ** (bits - 1) - 1) / 2);
  }
  close(Math.max(...values.map((v, i) => Math.abs(v - nearest(values, 3)[i]))), 0.127, 5e-4);
  assert(Math.max(...values.map((v, i) => Math.abs(v - nearest(values, 8)[i]))) < 0.004);
});
test('rounding: the memory bar is bits over eight bytes for each weight', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); assert(chapterSource(NAME).includes('\\text{payload}=\\frac{Nb}{8}'));
  for (const [step, bits] of [[4, 8], [5, 3]]) {
    f.seek(end(step)); close(Number(f.$('[data-mark="memory"]').getAttribute('width')), 400 * bits / 8, 0.01);
    assert.equal(f.$('[data-value="memory"]').textContent, `${1e9 * bits / 8 / 1e9} GB per billion weights`);
  }
});
test('rounding: one outlier collapses the eight weights onto three values', t => {
  const f = fixture(t, NAME), values = numbers(f.root.dataset.values), after = nearest([...values, 4], 3).slice(0, 8);
  const answer = f.$('.mechanism-check p').textContent;
  assert.deepEqual(after.map(v => v.toFixed(3)), ['-1.333', '-1.333', '0.000', '0.000', '0.000', '0.000', '1.333', '1.333']);
  assert.match(answer, /four of them become exactly zero/); assert.equal(new Set(after.map(v => v.toFixed(3))).size, 3);
});
