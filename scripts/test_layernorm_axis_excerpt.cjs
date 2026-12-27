#!/usr/bin/env node
// Test-only checks for the Chapter 14 normalization-axis scene. Nothing here ships. The
// claim is about dependence: which numbers a change to one token can reach.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'layernorm-axis', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /−1\.342, −0\.447, 0\.447, 1\.342/, anchors: ['layernorm-axis-playback-help'], wide: [713, 300], narrow: [330, 470]});

const declared = f => ({...JSON.parse(f.root.dataset.fixture), ...JSON.parse(f.root.dataset.variant)});
const average = list => list.reduce((a, b) => a + b, 0) / list.length;
// Variance by the mean-of-squares route, not the player's centered sum.
const layerNorm = (row, eps) => {
  const mu = average(row), variance = average(row.map(v => v * v)) - mu * mu;
  return row.map(v => (v - mu) / Math.sqrt(variance + eps));
};
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;

test('layernorm: the table is the chapter\'s audit tensor', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME);
  const python = row => `[${row.map(v => Number.isInteger(v) ? v.toFixed(1) : String(v)).join(', ')}]`;
  for (const example of d.input) assert(source.includes(`[${example.map(python).join(', ')}]`));
  assert.deepEqual(d.normalizedShape, [4]); assert.equal(d.eps, 1e-5);
  f.load(); f.open();
  d.input.flat().forEach((row, r) => row.forEach((v, k) =>
    assert.equal(f.$(`[data-cell="${r}-${k}"]`).textContent, String(v).replace('-', '−'))));
});
test('layernorm: doubling the neighbor moves the column\'s mean and leaves this token\'s output alone', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  const own = d.input[d.selected[0]][d.selected[1]], expected = layerNorm(own, d.eps);
  assert.deepEqual(expected.map(v => v.toFixed(3)), ['-1.342', '-0.447', '0.447', '1.342']);
  const column = grow => average(d.input.flatMap((example, b) => example.map((row, i) =>
    row[d.feature] * (b === d.neighbor[0] && i === d.neighbor[1] ? grow : 1))));
  assert.equal(column(1), 10); assert.equal(column(d.factor), 20);
  for (let time = 0; time <= scene.duration; time += 0.43) {
    f.seek(time);
    JSON.parse(f.root.dataset.output).forEach((v, k) => close(v, expected[k], 1e-12));
    close(Number(f.root.dataset.rowMean), average(own), 1e-12);
    const mean = Number(f.root.dataset.columnMean);
    assert(mean >= column(1) - 1e-12 && mean <= column(d.factor) + 1e-12);
  }
  f.seek(end(4)); close(Number(f.root.dataset.columnMean), column(1), 1e-12);
  f.seek(end(5)); close(Number(f.root.dataset.columnMean), column(d.factor), 1e-12);
});
test('layernorm: the captions name the numbers the picture prints', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  const said = () => f.$('[data-caption]').textContent;
  f.seek(end(1)); assert.equal(text(f, 'column-mean'), 'mean 10'); assert.equal(text(f, 'row-mean'), undefined);
  f.seek(end(2)); assert.equal(text(f, 'row-mean'), 'mean 4');
  f.seek(end(3)); assert.match(said(), /mean, 4/); assert.deepEqual([0, 1, 2, 3].map(k => text(f, `out-${k}`)), ['−3', '−1', '1', '3']);
  f.seek(end(4)); assert.match(said(), new RegExp(Math.sqrt(5 + 1e-5).toFixed(2)));
  assert.deepEqual([0, 1, 2, 3].map(k => text(f, `out-${k}`)), ['−1.34', '−0.45', '0.45', '1.34']);
  f.seek(end(5)); assert.match(said(), /from 10 to 20/); assert.equal(text(f, 'column-mean'), 'mean 20');
  f.seek(end(6)); assert.match(said(), /still 4/); assert.equal(text(f, 'row-mean'), 'mean 4');
  assert.deepEqual([0, 1, 2, 3].map(k => text(f, `out-${k}`)), ['−1.34', '−0.45', '0.45', '1.34']);
});
test('layernorm: the question is asked before either group is drawn', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(0));
  assert(!f.$('.la-row') && !f.$('.la-column') && !f.$('.la-bar'));
});
