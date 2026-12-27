#!/usr/bin/env node
// Test-only checks for the Chapter 2 sigmoid scene. Nothing here ships. Probabilities are
// recomputed as a two-class softmax, which the sigmoid must equal.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'sigmoid-squash', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Each further step of 1 gains less: 15 points, then 7, then 3/, anchors: ['sigmoid-squash-playback-help'], wide: [713, 340], narrow: [330, 340]});
registerDialTests(NAME, {probe: 2.5, read: f => f.root.dataset.score});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const soft = o => Math.exp(o / 2) / (Math.exp(o / 2) + Math.exp(-o / 2));
const X = o => 80 + (o + 6) / 12 * 600, Y = p => 30 + (1 - p) * 250;
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('sigmoid: the curve, its range and its samples are the chapter\'s', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), [low, high] = numbers(f.root.dataset.scoreRange);
  assert(source.includes(`torch.linspace(${low}, ${high}, ${f.root.dataset.samples})`) && source.includes('\\sigma(o) = \\frac{1}{1 + e^{-o}}'));
});
test('sigmoid: the example stands at its score and at its probability', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  for (const [step, o] of [[1, -4], [2, 0], [3, 1], [4, 4], [5, 4]]) {
    f.seek(end(step)); const point = f.$('[data-mark="point"]');
    close(Number(point.getAttribute('cx')), X(o), 0.01); close(Number(point.getAttribute('cy')), Y(soft(o)), 0.01);
    assert.equal(text(f, 'probability'), `${Math.round(100 * soft(o))}%`); assert.equal(text(f, 'score'), String(o).replace('-', '−'));
  }
});
test('sigmoid: the boundary is exactly one half', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(2)); assert.equal(Number(f.root.dataset.score), 0); assert.equal(Number(f.root.dataset.probability), 0.5);
  assert.equal([...f.root.querySelectorAll('[data-drawing] text')].filter(node => node.textContent === '50%').length, 1);
});
test('sigmoid: every stair is one step of score, and each gains less than the last', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); let last = 100;
  for (let k = 1; k <= 4; k++) {
    const gain = 100 * (soft(k) - soft(k - 1)), rise = f.$(`[data-mark="rise-${k}"]`);
    close(Number(rise.getAttribute('x1')), X(k), 0.01); close(Number(rise.getAttribute('y1')) - Number(rise.getAttribute('y2')), 2.5 * gain, 0.02);
    assert.equal(text(f, `gain-${k}`), `+${Math.round(gain)}`); assert(gain < last); last = gain;
  }
});
test('sigmoid: the reader\'s own score draws no stairs, and the first step hides the curve', t => {
  const f = fixture(t, NAME), knob = f.$('[data-dial] input'); f.load(); f.open(); f.seek(1); assert.equal(f.$('[data-mark="point"]'), null);
  f.seek(end(5)); knob.value = '3'; knob.dispatchEvent(new f.w.Event('input', {bubbles: true})); assert.equal(f.$('[data-mark="rise-1"]'), null); assert.equal(text(f, 'probability'), '95%');
});
test('sigmoid: the check answer doubles the score of 1', t => {
  const answer = fixture(t, NAME).$('.mechanism-check p').textContent; assert(answer.includes(`from ${Math.round(100 * soft(1))}% to ${Math.round(100 * soft(2))}%`));
});
