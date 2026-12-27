#!/usr/bin/env node
// Test-only checks for the Chapter 4 momentum scene. Nothing here ships. The velocity is
// rebuilt as an explicit fading sum over past gradients, not by the player's recursion.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'momentum-memory', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /3\.4 times the first gradient/, anchors: ['momentum-memory-playback-help'], wide: [713, 420], narrow: [330, 560]});

const declared = f => { const d = f.root.dataset; return {curve: numbers(d.curvature), start: numbers(d.start), eta: Number(d.rate), beta: Number(d.beta), steps: Number(d.steps)}; };
const run = ({curve, start, eta, steps}, beta) => {
  const path = [start], grads = [], sums = [];
  for (let t = 0; t < steps; t++) {
    grads.push(path[t].map((x, i) => curve[i] * x));
    sums.push([0, 1].map(i => grads.reduce((sum, g, s) => sum + beta ** (t - s) * g[i], 0)));
    path.push(path[t].map((x, i) => x - eta * sums[t][i]));
  }
  return {path, grads, sums};
};
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const amounts = (f, mark, i) => [...f.root.querySelectorAll(`[data-drawing] [data-mark^="${mark}-${i}-"]`)].map(node => Number(node.dataset.amount));

test('momentum: the recursion, the range of beta and the race\'s 0.9 are the chapter\'s', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME);
  assert(source.includes(`momentum=${d.beta}`)); assert(d.beta >= 0 && d.beta < 1);
  assert(source.includes('speed builds') && source.includes('they cancel'));
  const first = run(d, d.beta).grads[0]; assert.equal(first[0], first[1], 'both parts of the first gradient are equal');
});
test('momentum: the bars are the gradients and their fading sum, step by step', t => {
  const f = fixture(t, NAME), d = declared(f), truth = run(d, d.beta); f.load(); f.open(); f.seek(end(4));
  for (const i of [0, 1]) {
    amounts(f, 'g', i).forEach((v, step) => close(v, truth.grads[step][i], 1e-3));
    amounts(f, 'v', i).forEach((v, step) => close(v, truth.sums[step][i], 1e-3));
    assert.equal(amounts(f, 'v', i).length, d.steps);
  }
});
test('momentum: across the valley the sum never exceeds one gradient; along it, it does by the printed factor', t => {
  const f = fixture(t, NAME), d = declared(f), {grads, sums} = run(d, d.beta), unit = grads[0][1];
  assert(sums.every(v => Math.abs(v[0]) <= unit + 1e-12));
  assert(grads.every(g => g[1] > 0), 'the along gradients agree');
  assert(grads.some((g, t) => t && Math.sign(g[0]) !== Math.sign(grads[t - 1][0])));
  const factor = Math.max(...sums.map(v => v[1])) / unit;
  f.load(); f.open(); f.seek(end(4));
  assert.equal(f.$('[data-value="peak"]').textContent, `${factor.toFixed(1)}×`);
  assert(f.$('[data-caption]').textContent.includes(`${factor.toFixed(1)} times`));
});
test('momentum: both runs take the same number of equal-rate steps, and only one arrives', t => {
  const f = fixture(t, NAME), d = declared(f), plain = run(d, 0), heavy = run(d, d.beta); f.load(); f.open(); f.seek(scene.duration);
  assert.equal(f.root.querySelectorAll('[data-drawing] circle.is-plain').length, d.steps + 1);
  assert.equal(f.root.querySelectorAll('[data-drawing] circle.is-heavy').length, d.steps + 1);
  assert.equal(plain.path.at(-1)[1].toFixed(1), '6.6'); assert.equal(heavy.path.at(-1)[1].toFixed(1), '-0.7');
  assert(heavy.path.at(-2)[1] > 0, 'the bottom is reached between the seventh and the eighth step');
  assert.match(f.root.textContent, /ending 6\.6 from the bottom/); assert.match(f.root.textContent, /runs 0\.7 past it/);
});
test('momentum: the check answer follows from the two geometric sums', t => {
  const f = fixture(t, NAME), answer = f.$('.mechanism-check p').textContent;
  assert(answer.includes(String(Math.round(10 / (1 - 0.95))))); assert(answer.includes(`±${(10 / 1.9).toFixed(1)}`)); assert(answer.includes((10 / 1.95).toFixed(1)));
  assert(answer.includes(`${Math.round((1 + 0.9) / (1 - 0.9))} times to ${Math.round((1 + 0.95) / (1 - 0.95))} times`));
});
