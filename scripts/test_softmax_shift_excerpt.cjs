#!/usr/bin/env node
// Test-only checks for the Chapter 2 softmax-shift scene. Nothing here ships. Probabilities
// are recomputed from score differences alone, which no shift can touch.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'softmax-shift', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Dividing by the total gives 61%, 14%, 3% and 22%/, anchors: ['softmax-playback-help'], wide: [713, 336], narrow: [330, 346]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const soft = list => list.map(a => 1 / list.reduce((sum, b) => sum + Math.exp(b - a), 0));
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent.replace('−', '-');
const row = (f, name) => [0, 1, 2, 3].map(i => text(f, `${name}-${i}`));
const long = (f, name) => [0, 1, 2, 3].map(i => Number(f.$(`[data-mark="${name}-${i}"]`)?.getAttribute('width')));

test('shift: the scores and the shift are the chapter\'s', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), scores = numbers(f.root.dataset.logits);
  assert(source.includes(`logits = torch.tensor([${scores.map(v => v.toFixed(1)).join(', ')}])`) && source.includes(`for shift in (0.0, ${Number(f.root.dataset.shift).toFixed(1)})`));
});
test('shift: the scores move by exactly the shift, and the pins stay where they are', t => {
  const f = fixture(t, NAME), scores = numbers(f.root.dataset.logits), places = () => [0, 1, 2, 3].map(i => Number(f.$(`[data-mark="pin-${i}"]`).getAttribute('cx'))); f.load(); f.open(); f.seek(0); const before = places();
  close((before[0] - before[1]) / (before[3] - before[2]), (scores[0] - scores[1]) / (scores[3] - scores[2]), 1e-3);
  for (const [step, c] of [[0, 0], [1, 0], [2, 1], [3, 1], [4, 100], [5, 100]]) { f.seek(end(step)); assert.deepEqual(row(f, 'score').map(Number), scores.map(v => v + c)); assert.equal(text(f, 'shift'), c ? `+ ${c} for all four` : undefined); assert.deepEqual(places(), before); }
});
test('shift: the probabilities never change', t => {
  const f = fixture(t, NAME), want = soft(numbers(f.root.dataset.logits)), first = want.map(p => `${Math.round(100 * p)}%`); f.load(); f.open();
  f.seek(end(0)); assert.equal(text(f, 'share-0'), undefined); f.seek(end(1)); const parts = long(f, 'share'); assert.deepEqual(row(f, 'share'), first);
  for (let time = scene.beats[2]; time <= scene.duration; time += 0.5) { f.seek(time); assert.deepEqual(long(f, 'share'), parts); assert.deepEqual(row(f, 'share'), first); }
  parts.forEach((w, i) => close(w / parts[0], want[i] / want[0], 1e-3)); close(parts.reduce((a, b) => a + b, 0), 688, 0.01);
});
test('shift: adding 1 makes every piece and the total e times as long', t => {
  const f = fixture(t, NAME, {width: 713}), scores = numbers(f.root.dataset.logits), sum = c => scores.reduce((s, v) => s + Math.exp(v + c), 0), total = () => Number(text(f, 'total').replace('total ', '')); f.load(); f.open();
  f.seek(end(1)); const before = long(f, 'power'); close(total(), sum(0), 0.051); before.forEach((w, i) => close(w / before[0], Math.exp(scores[i] - scores[0]), 1e-3));
  f.seek(end(3)); long(f, 'power').forEach((w, i) => close(w / before[i], Math.E, 0.02)); close(total(), sum(1), 0.051); f.seek(end(2)); assert(f.$('[data-caption]').textContent.includes(Math.E.toFixed(1)));
});
test('shift: the grown strip comes down and covers the first one exactly', t => {
  for (const width of [713, 330]) { const f = fixture(t, NAME, {width}); f.load(); f.open(); f.seek(end(2)); const old = [0, 1, 2, 3].map(i => f.$(`[data-mark="share-${i}"]`).getAttribute('x')); f.seek(end(3)); assert.deepEqual([0, 1, 2, 3].map(i => f.$(`[data-mark="copy-${i}"]`).getAttribute('x')), old); assert.deepEqual(long(f, 'copy'), long(f, 'share')); }
});
test('shift: at 100 the strip is not to scale, says so, and the stated size is a true lower bound', t => {
  const f = fixture(t, NAME, {width: 713}), scores = numbers(f.root.dataset.logits); f.load(); f.open(); f.seek(end(4)); assert.match(text(f, 'total'), /drawn smaller$/);
  const shown = text(f, 'total').match(/total over 10(\d+)/); const all = scores.reduce((s, v) => s + Math.exp(v + 100), 0); assert(all > 10 ** Number(shown[1]) && all < 10 ** (Number(shown[1]) + 1)); assert(f.root.textContent.includes(`over 10 to the ${shown[1]}`));
});
test('shift: a size of the total is stated only for the shift on screen', t => {
  const f = fixture(t, NAME, {width: 713}), scores = numbers(f.root.dataset.logits); f.load(); f.open(); for (let time = 0; time <= scene.duration; time += 0.1) { f.seek(time); const said = text(f, 'total'), c = Number(f.root.dataset.shift); if (!said || !/total/.test(said)) continue; const all = scores.reduce((s, v) => s + Math.exp(v + c), 0), big = said.match(/over 10(\d+)/); if (big) assert(all > 10 ** Number(big[1])); else close(Number(said.replace('total ', '')), all, 0.051); }
});
test('shift: the transcript names the powers it no longer prints in the picture', t => {
  const f = fixture(t, NAME), scores = numbers(f.root.dataset.logits), said = f.$('.mechanism-transcript').textContent, show = v => v >= 10 ? v.toFixed(1) : v.toFixed(2), list = c => scores.map(v => show(Math.exp(v + c))); for (const c of [0, 1]) { const [a, b, d, e] = list(c); assert(said.includes(`${a}, ${b}, ${d} and ${e}`), `${c}`); }
});
test('shift: the check answer subtracts the largest score', t => {
  const f = fixture(t, NAME), scores = numbers(f.root.dataset.logits), answer = f.$('.mechanism-check p').textContent, after = scores.map(v => v - 2);
  assert.deepEqual(after, [0, -1.5, -3, -1]); assert(answer.includes('0, −1.5, −3 and −1') && answer.includes(soft(after).map(p => `${Math.round(100 * p)}%`).slice(0, 3).join(', ')));
});
