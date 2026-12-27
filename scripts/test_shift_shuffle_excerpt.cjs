#!/usr/bin/env node
// Test-only checks for the Chapter 6 shuffle-and-slide scene. Nothing here ships. Scores are
// recomputed from an explicit list of pixel and weight pairs.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'shift-shuffle', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Each weight meets a different pixel, and the score becomes 1\.40/, anchors: ['shift-shuffle-playback-help'], wide: [713, 344], narrow: [330, 360]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const row = f => ({w: numbers(f.root.dataset.weights), x: numbers(f.root.dataset.pixels), p: numbers(f.root.dataset.permutation)});
const score = pairs => pairs.reduceRight((sum, [w, x]) => sum + w * x, 0);
const slide = x => [0, 0, ...x].slice(0, x.length);
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const place = (f, name) => { const n = f.$(`[data-mark="${name}"]`); return n && Number(n.getAttribute('x')) + Number(n.getAttribute('width')) / 2; };

test('pairs: the slide is the chapter\'s two-pixel shift with zeros', t => { const f = fixture(t, NAME); assert.equal(Number(f.root.dataset.shift), 2); assert(chapterSource(NAME).includes('for px in [0, 2]:') && chapterSource(NAME).includes('out[:, :, px:] = img[:, :, :-px]')); });
test('pairs: a shared shuffle keeps every pair and the score', t => {
  const f = fixture(t, NAME), {w, x, p} = row(f), first = score(w.map((v, i) => [v, x[i]])); f.load(); f.open();
  assert.deepEqual([...p].sort(), [0, 1, 2, 3, 4, 5, 6, 7]); assert(p.some((v, i) => v !== i)); close(score(p.map(i => [w[i], x[i]])), first, 1e-12);
  f.seek(end(1)); assert.equal(text(f, 'score'), first.toFixed(2)); const before = place(f, 'pixel-0');
  f.seek(end(2)); assert.equal(text(f, 'score'), first.toFixed(2)); assert(Math.abs(place(f, 'pixel-0') - before) > 50); for (let i = 0; i < 8; i++) { assert.equal(place(f, `pixel-${i}`), place(f, `weight-${i}`)); close((place(f, `weight-${i}`) - 132) / 72, p.indexOf(i), 1e-6); }
});
test('pairs: sliding the pixels alone makes new products and a new score', t => {
  const f = fixture(t, NAME, {width: 713}), {w, x} = row(f), pairs = w.map((v, i) => [v, slide(x)[i]]); f.load(); f.open(); f.seek(end(3));
  assert.equal(text(f, 'score'), score(pairs).toFixed(2)); close(Number(f.root.dataset.score), score(pairs), 1e-12);
  for (let i = 0; i < 6; i++) assert.equal(place(f, `pixel-${i}`), place(f, `weight-${i + 2}`)); assert.equal(place(f, 'pixel-7'), null);
  pairs.forEach(([a, b], i) => close(Number(f.$(`[data-mark="product-${i}"]`).getAttribute('height')), Math.max(1, Math.abs(a * b) * 44), 1e-3));
});
test('pairs: the old score stays marked on the new bar', t => {
  const f = fixture(t, NAME, {width: 713}), {w, x} = row(f); f.load(); f.open(); f.seek(end(4)); close(Number(f.$('[data-mark="before"]').getAttribute('x1')), 110 + 250 * score(w.map((v, i) => [v, x[i]])), 0.01);
});
test('pairs: shuffling only the pixels breaks the score, as the check says', t => {
  const f = fixture(t, NAME), {w, x, p} = row(f); assert(Math.abs(score(p.map((i, k) => [w[k], x[i]])) - score(w.map((v, i) => [v, x[i]]))) > 0.05); assert.match(f.$('.mechanism-check p').textContent, /^Yes, and no\./);
});
