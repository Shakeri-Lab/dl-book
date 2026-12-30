#!/usr/bin/env node
// Test-only checks for the Appendix C rounding scene. Nothing here ships. Stored
// numbers are found by searching a list of all 16-bit numbers in the window, built from integers.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'lost-step', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /After three steps the weight is still 1/, anchors: ['lost-step-playback-help'], wide: [713, 340], narrow: [330, 344]});
registerDialTests(NAME, {probe: 0.0003, read: f => f.root.dataset.size});

const LIST = [...Array.from({length: 64}, (_, i) => (2048 - i) / 2048), ...Array.from({length: 4}, (_, i) => (1025 + i) / 1024)].sort((a, b) => a - b);
const nearest = x => LIST.reduce((best, v) => Math.abs(v - x) < Math.abs(best - x) || (Math.abs(v - x) === Math.abs(best - x) && Number.isInteger(v * 1024)) ? v : best);
const after = (step, n) => { let w = 1; for (let i = 0; i < n; i++) w = nearest(w - step); return w; }, wide32 = (step, n) => { const b = new Float32Array([1]); for (let i = 0; i < n; i++) b[0] = b[0] - step; return b[0]; };
const X = v => 14 + (v - 0.9983) / 0.0019 * 685, trim = v => String(Number(v.toFixed(4))), at = (f, name) => Number(f.$(`[data-mark="${name}"]`).getAttribute('cx'));
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('rounding: weight, step and format are the appendix\'s, and the gaps are its spacing', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME); assert(source.includes('(torch.float16, 1e-4),')); assert.equal(f.root.dataset.step, '0.0001'); assert(source.includes('9.765625\\times10^{-4}$ for FP16')); close(2 * (1 - LIST[LIST.indexOf(1) - 1]), 9.765625e-4, 1e-15); f.load(); f.open(); f.seek(end(1));
  const marks = [...f.root.querySelectorAll('[data-mark^="grid-"]')].map(n => Number(n.getAttribute('x1'))); marks.forEach((x, i) => close(x, X(1 - i / 2048), 0.02)); assert.deepEqual([0, 1, 2].map(i => text(f, `grid-${i}`)), ['1', '0.9995', '0.9990']);
});
test('rounding: every 16-bit step of the timeline returns to 1, and 32 bits reach 0.9997', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const [step, n] of [[2, 1], [3, 3]]) { f.seek(end(step)); assert.equal(after(0.0001, n), 1); close(at(f, 'weight-a'), X(1), 0.02); assert.equal(text(f, 'coarse'), `after ${n} ${n === 1 ? 'step' : 'steps'}: 1`); assert.equal(text(f, 'fine'), undefined); }
  f.seek(end(4)); assert.equal(text(f, 'fine'), `after 3 steps: ${trim(wide32(0.0001, 3))}`); close(at(f, 'weight-b'), X(1 - 0.0003), 0.05); assert.equal(trim(wide32(0.0001, 3)), '0.9997');
});
test('rounding: for every step of the slider both weights stand where the rounding rule puts them', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let i = 2; i <= 10; i++) { const step = Number((i * 0.00005).toFixed(5)); drag(f, step); const a = after(step, 3), b = wide32(step, 3); close(Number(f.root.dataset.coarse), a, 1e-12); close(Number(f.root.dataset.fine), b, 1e-7); close(at(f, 'weight-a'), X(a), 0.02); close(at(f, 'weight-b'), X(b), 0.05); assert.equal(text(f, 'coarse'), `after 3 steps: ${trim(a)}`); assert(X(a) >= 14 && X(b) >= 14, 'on the ruler'); }
  assert.equal(after(0.0002, 3), 1); assert(after(0.0003, 3) < wide32(0.0003, 3), 'larger steps go too far');
});
test('rounding: the shaded part is exactly what is stored as 1', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3)); const x = Number(f.$('[data-mark="zone"]').getAttribute('x')), edge = 0.9983 + (x - 14) / 685 * 0.0019; assert.equal(nearest(edge + 2e-6), 1); assert(nearest(edge - 2e-6) < 1); assert.equal(nearest(1.0002), 1);
});
test('rounding: the numbers in the text hold', t => {
  const f = fixture(t, NAME), said = f.$('.mechanism-transcript').textContent; assert(said.includes('0.00049 apart')); assert.equal((1 / 2048).toFixed(5), '0.00049'); assert(said.includes('8,192 times')); assert.equal(2 ** (24 - 11), 8192);
});
test('rounding: the check answer: near 0.01 the gap is far below the step, so the weight moves', t => {
  const said = fixture(t, NAME).$('.mechanism-check p').textContent, gap = 2 ** (Math.floor(Math.log2(0.01)) - 10); assert.match(said, /^No\./); assert(said.includes(`the gap is about ${gap.toFixed(7)}`)); assert(0.0001 / gap > 13); const near = Math.round(0.01 / gap) * gap; assert(Math.round((near - 0.0001) / gap) * gap < near);
});
