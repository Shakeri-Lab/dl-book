#!/usr/bin/env node
// Test-only checks for the Chapter 14 causal-mask scene. Nothing here ships. The
// rescaled rows are recomputed as a softmax over scores with minus infinity added.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'look-back', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /“by” now gives 25% to “bank” and 75% to itself/, anchors: ['look-back-playback-help'], wide: [713, 318], narrow: [330, 318]});

const declared = f => ({words: f.root.dataset.tokens.split(' '), rows: f.root.dataset.weights.split(';').map(r => r.trim().split(/\s+/).map(Number))});
const masked = rows => rows.map((row, i) => { const e = row.map((w, j) => Math.exp(Math.log(w) + (j <= i ? 0 : -Infinity))), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); });
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('look back: every open row adds up to one, and the rule is the chapter\'s', t => {
  const {words, rows} = declared(fixture(t, NAME)); assert.equal(words.length, 4); rows.forEach(row => { assert.equal(row.length, 4); close(row.reduce((a, b) => a + b, 0), 1, 1e-12); }); const source = chapterSource(NAME); assert(source.includes('position $i$ may attend to token $i$ while predicting token $i+1$.'));
});
test('look back: the mask removes exactly the later words, and rescaling equals softmax with minus infinity', t => {
  const f = fixture(t, NAME), {rows} = declared(f), expected = masked(rows); f.load(); f.open(); f.seek(end(1)); JSON.parse(f.root.dataset.rows).flat().forEach((v, k) => close(v, rows.flat()[k], 1e-12));
  f.seek(end(2)); JSON.parse(f.root.dataset.rows).forEach((row, i) => row.forEach((v, j) => close(v, j <= i ? rows[i][j] : 0, 1e-12)));
  for (const step of [3, 4, 5]) { f.seek(end(step)); JSON.parse(f.root.dataset.rows).forEach((row, i) => row.forEach((v, j) => close(v, expected[i][j], 1e-12))); }
});
test('look back: numbers stand only in the row that is followed, and add up to 100 again', t => {
  for (const width of [713, 330]) {
    const f = fixture(t, NAME, {width}), {rows} = declared(f), expected = masked(rows), shown = i => [0, 1, 2, 3].map(j => text(f, `w-${i}-${j}`)), percent = v => `${Math.round(100 * v)}%`; f.load(); f.open();
    f.seek(end(0)); assert([0, 1, 2, 3].every(i => shown(i).every(v => v === undefined)));
    f.seek(end(1)); assert.deepEqual(shown(2), rows[2].map(percent)); assert(rows[2][3] === 0.5 && /half of what it reads/.test(f.$('[data-caption]').textContent)); assert.deepEqual(shown(1), Array(4).fill(undefined)); assert.equal(f.$('[data-mark="follow"]').dataset.row, '2');
    f.seek(end(2)); assert.deepEqual(shown(2), rows[2].map((v, j) => j <= 2 ? percent(v) : undefined));
    f.seek(end(4)); for (const i of [0, 2]) { assert.deepEqual(shown(i), expected[i].map((v, j) => j <= i ? percent(v) : undefined)); assert.equal(shown(i).filter(Boolean).reduce((s, v) => s + parseInt(v, 10), 0), 100); } assert.equal(f.$('[data-mark="follow"]').dataset.row, '0');
    // The shade of a cell is its weight, also where no number stands.
    f.seek(scene.duration); expected.forEach((row, i) => row.forEach((v, j) => { const cell = f.$(`[data-mark="cell-${i}-${j}"]`); if (j > i) assert.equal(cell, null); else close(Number(cell.getAttribute('opacity')), 0.08 + 0.72 * v, 6e-4); }));
  }
});
test('look back: the transcript names the rescaled rows', t => {
  const f = fixture(t, NAME), {rows} = declared(f), p = masked(rows).map(row => row.map(v => `${Math.round(100 * v)}%`)), said = f.$('.mechanism-transcript').textContent; assert(said.includes(`${p[2][0]}, ${p[2][1]} and ${p[2][2]}`) && said.includes(`gives ${p[1][0]} to “bank” and ${p[1][1]} to itself`) && said.includes(`The ${Math.round(100 * rows[0][3])}% it gave to “river”`));
});
test('look back: the word to guess is the next word, and its cell is one to the right of the diagonal', t => {
  const f = fixture(t, NAME, {width: 713}), {words} = declared(f); f.load(); f.open(); f.seek(end(0)); assert.equal(text(f, 'goal-0'), undefined); f.seek(end(1)); assert.deepEqual([0, 1, 2, 3].map(i => text(f, `goal-${i}`)), [...words.slice(1), '…']);
  for (const i of [0, 1, 2]) { const box = name => Number(f.$(`[data-mark="${name}"]`).getAttribute('x')); assert(Math.abs(box(`answer-${i}`) - box(`cell-${i}-${i + 1}`)) < 2); }
  f.seek(end(2)); assert(!f.$('[data-mark="answer-0"]')); assert(!f.$('[data-mark="cell-0-1"]') && f.$('[data-mark="cell-1-0"]'));
});
test('look back: the check answer is the unscaled sum', t => {
  const f = fixture(t, NAME), {words, rows} = declared(f), i = words.indexOf('the'), sum = rows[i].slice(0, i + 1).reduce((a, b) => a + b, 0), answer = f.$('.mechanism-check p').textContent; assert(answer.startsWith(`To ${Math.round(100 * sum)}%`)); assert(answer.includes('10%, 20% and 20%') && answer.includes(`the other ${Math.round(100 * rows[i][3])}% went to “river”`));
});
