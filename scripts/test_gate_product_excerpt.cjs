#!/usr/bin/env node
// Test-only checks for the Chapter 10 forget-gate scene. Nothing here ships. Every printed
// fraction is recomputed by repeated multiplication, one gate at a time.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {ROOT, entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'gate-product', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /0\.5⁸⁰ is about 8 × 10⁻²⁵/, anchors: ['gate-product-playback-help'], wide: [713, 330], narrow: [330, 330]});
registerDialTests(NAME, {probe: 2.5, read: f => f.root.dataset.bias, keeps: 'the notes on the earlier gates stay for comparison'});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const sigmoid = b => (1 + Math.tanh(b / 2)) / 2;
const after = (gate, steps) => { let left = 1; for (let k = 0; k < steps; k++) left *= gate; return left; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const declared = f => { const d = f.root.dataset; return {half: Number(d.half), bias: Number(d.bias), steps: Number(d.horizon), open: Number(d.open)}; };

test('gates: the default gate, the +1 bias and the horizon are the chapter\'s', t => {
  const d = declared(fixture(t, NAME)), source = chapterSource(NAME);
  assert(source.includes(`$${d.half}^{${d.steps}} \\approx 10^{-24}$`));
  assert(source.includes(`$${sigmoid(d.bias).toFixed(2)}^{${d.steps}} \\approx 10^{-11}$`));
  const appendix = fs.readFileSync(path.join(ROOT, 'chapters/appendices/a3-precision-performance.qmd'), 'utf8');
  assert(appendix.includes('8.27'));
  assert.equal(after(d.half, d.steps).toExponential(2), '8.27e-25');
  assert.equal(Math.floor(Math.log10(after(sigmoid(d.bias), d.steps))), -11);
});
test('gates: each curve is repeated multiplication by its gate', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); f.seek(scene.duration);
  [d.half, sigmoid(d.bias), d.open].forEach((gate, i) => {
    const points = f.$(`[data-mark="curve-${i}"]`).getAttribute('d').slice(1).split('L').map(p => p.split(' ').map(Number));
    assert.equal(points.length, 2 * d.steps + 1);
    for (const k of [0, 1, 4, 20, d.steps]) close((276 - points[2 * k][1]) / 242, after(gate, k), 1e-3);
  });
});
test('gates: the labels and captions state the right numbers of steps and what is left', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open(); f.seek(scene.duration);
  const under = gate => { let k = 0; while (after(gate, k) >= 0.1) k++; return k; };
  assert.equal(text(f, 'left-0'), `under 10% after ${under(d.half)} steps`);
  assert.equal(text(f, 'left-1'), `under 10% after ${under(sigmoid(d.bias))} steps`);
  assert.equal(text(f, 'left-2'), `${Math.round(100 * after(d.open, d.steps))}% left after ${d.steps}`);
  f.seek(end(3));
  assert.match(f.$('[data-caption]').textContent, /a fifth/); close(after(d.open, d.steps), 0.2, 0.005);
  assert.match(f.root.textContent, /needs a bias of about 3\.9/); close(sigmoid(3.9), d.open, 5e-4);
});
test('gates: a dragged bias draws its own curve and says what is left', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  const knob = f.$('[data-dial] input');
  const left = b => `${Math.round(100 * after(sigmoid(b), d.steps))}%`;
  for (const [b, words] of [[-2, 'almost nothing'], [4, left(4)], [6, left(6)]]) {
    knob.value = String(b); knob.dispatchEvent(new f.w.Event('input', {bubbles: true}));
    close(Number(f.root.dataset.gate), sigmoid(b), 1e-12);
    assert.equal(text(f, 'mine'), `yours: ${words} left`);
  }
  f.seek(0); assert.equal(text(f, 'mine'), undefined);
});
test('gates: the check answer is right', t => {
  close(after(0.9, 80), 0.0002, 2e-5);
  close(Math.log10(after(0.9, 80) / after(0.5, 80)), 20, 0.6);
  assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /About 0\.0002/);
});
