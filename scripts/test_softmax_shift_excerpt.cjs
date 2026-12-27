#!/usr/bin/env node
// Test-only checks for the Chapter 2 softmax-shift scene. Nothing here ships. Probabilities
// are recomputed from score differences alone, which no shift can touch.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'softmax-shift', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Dividing by the total gives 61%, 14%, 3% and 22%/, anchors: ['softmax-playback-help'], wide: [713, 336], narrow: [330, 392]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const soft = list => list.map(a => 1 / list.reduce((sum, b) => sum + Math.exp(b - a), 0));
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent.replace('−', '-');
const row = (f, name) => [0, 1, 2, 3].map(i => text(f, `${name}-${i}`));
const bar = (f, name) => [0, 1, 2, 3].map(i => Number(f.$(`[data-mark="${name}-${i}"]`)?.getAttribute('height')));

test('shift: the scores and the shift are the chapter\'s', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), scores = numbers(f.root.dataset.logits);
  assert(source.includes(`logits = torch.tensor([${scores.map(v => v.toFixed(1)).join(', ')}])`) && source.includes(`for shift in (0.0, ${Number(f.root.dataset.shift).toFixed(1)})`));
});
test('shift: the scores move by exactly the shift', t => {
  const f = fixture(t, NAME), scores = numbers(f.root.dataset.logits); f.load(); f.open();
  for (const [step, c] of [[0, 0], [1, 0], [2, 1], [3, 1], [4, 100], [5, 100]]) { f.seek(end(step)); assert.deepEqual(row(f, 'score').map(Number), scores.map(v => v + c)); assert.equal(text(f, 'shift'), c ? `+ ${c}` : undefined); }
});
test('shift: the probabilities never change', t => {
  const f = fixture(t, NAME), want = soft(numbers(f.root.dataset.logits)), first = want.map(p => `${Math.round(100 * p)}%`); f.load(); f.open();
  f.seek(end(1)); const heights = bar(f, 'share'); assert.deepEqual(row(f, 'share'), first);
  for (let time = scene.beats[2]; time <= scene.duration; time += 0.5) { f.seek(time); assert.deepEqual(bar(f, 'share'), heights); assert.deepEqual(row(f, 'share'), first); }
  heights.forEach((h, i) => close(h / heights[0], want[i] / want[0], 1e-3));
});
test('shift: adding 1 multiplies every power and the total by e', t => {
  const f = fixture(t, NAME, {width: 713}), scores = numbers(f.root.dataset.logits), sum = c => scores.reduce((s, v) => s + Math.exp(v + c), 0); f.load(); f.open();
  f.seek(end(1)); const before = bar(f, 'power'); close(Number(text(f, 'total')), sum(0), 0.051); row(f, 'power').forEach((v, i) => close(Number(v), Math.exp(scores[i]), 0.0051));
  f.seek(end(3)); bar(f, 'power').forEach((h, i) => close(h / before[i], Math.E, 0.02)); close(Number(text(f, 'total')), sum(1), 0.051); assert(f.$('[data-caption]').textContent.includes(Math.E.toFixed(1)));
});
test('shift: at 100 the powers are not drawn, and the stated size is a true lower bound', t => {
  const f = fixture(t, NAME), scores = numbers(f.root.dataset.logits); f.load(); f.open(); f.seek(end(4)); assert.equal(f.$('[data-mark="power-0"]'), null);
  const shown = f.$('[data-drawing]').textContent.match(/more than 10(\d+)/); assert(Math.exp(Math.min(...scores) + 100) > 10 ** Number(shown[1]));
});
test('shift: the check answer subtracts the largest score', t => {
  const f = fixture(t, NAME), scores = numbers(f.root.dataset.logits), answer = f.$('.mechanism-check p').textContent, after = scores.map(v => v - 2);
  assert.deepEqual(after, [0, -1.5, -3, -1]); assert(answer.includes('0, −1.5, −3 and −1') && answer.includes(soft(after).map(p => `${Math.round(100 * p)}%`).slice(0, 3).join(', ')));
});
