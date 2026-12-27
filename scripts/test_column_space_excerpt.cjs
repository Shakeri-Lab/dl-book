#!/usr/bin/env node
// Test-only checks for the Chapter 1 projection scene. Nothing here ships. The closest point
// is found by searching over the weights instead of by solving the normal equations.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'column-space', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The error is shortest, 3\.0, at the weights 1 and 2/, anchors: ['column-space-playback-help'], wide: [713, 330], narrow: [330, 300]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const data = f => ({X: JSON.parse(f.root.dataset.columns), y: JSON.parse(f.root.dataset.target)});
const gap = (f, w, cols) => { const {X, y} = data(f), C = cols || X; return Math.hypot(...y.map((v, i) => v - C.reduce((sum, c, j) => sum + w[j] * c[i], 0))); };
const search = (value, dims) => { let at = Array(dims).fill(0), size = 4; while (size > 1e-7) { let moved = false; for (let j = 0; j < dims; j++) for (const d of [size, -size]) { const next = [...at]; next[j] += d; if (value(next) < value(at) - 1e-14) { at = next; moved = true; } } if (!moved) size /= 2; } return at; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const spot = f => { const n = f.$('[data-mark="prediction"]'); return [Number(n.getAttribute('cx')), Number(n.getAttribute('cy'))]; };

test('plane: the panel illustrates the chapter\'s projection', t => { fixture(t, NAME); assert(chapterSource(NAME).includes('found by dropping a perpendicular:')); });
test('plane: the last picture stands at the best weights, found by search', t => {
  const f = fixture(t, NAME), best = search(w => gap(f, w), 2); f.load(); f.open(); f.seek(scene.duration);
  numbers(f.root.dataset.place).forEach((v, i) => close(v, best[i], 1e-4));
  close(Number(f.root.dataset.error), gap(f, best), 1e-6); close(gap(f, best), 3, 1e-6);
});
test('plane: the label is the true length of the error at every step', t => {
  const f = fixture(t, NAME), stops = JSON.parse(f.root.dataset.weights); f.load(); f.open();
  for (const [step, w] of [[0, stops[0]], [1, stops[0]], [2, stops[2]], [3, [1, 2]]]) { f.seek(end(step)); assert.equal(text(f, 'error'), `error ${gap(f, w).toFixed(1)}`); }
  f.seek(end(3)); assert.equal(text(f, 'w1'), '× 1.0'); assert.equal(text(f, 'w2'), '× 2.0');
});
test('plane: the error never gets shorter than at the end, and only there is the angle right', t => {
  const f = fixture(t, NAME), {X, y} = data(f); f.load(); f.open();
  for (let time = 0; time < scene.beats[3]; time += 0.5) { f.seek(time); assert(Number(f.root.dataset.error) > 3); assert.equal(f.$('[data-mark="right-angle"]'), null); }
  f.seek(end(3)); assert(f.$('[data-mark="right-angle"]')); const e = y.map((v, i) => v - X[0][i] - 2 * X[1][i]); for (const c of X) close(c.reduce((sum, v, i) => sum + v * e[i], 0), 0, 1e-12);
});
test('plane: the drawn prediction is linear in the weights, so it stays in one plane', t => {
  const f = fixture(t, NAME, {width: 713}), stops = JSON.parse(f.root.dataset.weights); f.load(); f.open();
  f.seek(0); const a = spot(f); f.seek(end(2)); const b = spot(f); f.seek(end(3)); const c = spot(f);
  const solve = (p, k) => { const [w, u, v] = [stops[0], stops[2], [1, 2]], det = (u[0] - w[0]) * (v[1] - w[1]) - (v[0] - w[0]) * (u[1] - w[1]), s = ((p[0] - w[0]) * (v[1] - w[1]) - (v[0] - w[0]) * (p[1] - w[1])) / det, r = ((u[0] - w[0]) * (p[1] - w[1]) - (p[0] - w[0]) * (u[1] - w[1])) / det; return a[k] + s * (b[k] - a[k]) + r * (c[k] - a[k]); };
  f.seek(12.5); const w = numbers(f.root.dataset.place); spot(f).forEach((v, k) => close(v, solve(w, k), 0.02));
});
test('plane: a column that is the sum of the others changes nothing', t => {
  const f = fixture(t, NAME), {X} = data(f), more = [...X, X[0].map((v, i) => v + X[1][i])]; close(gap(f, search(w => gap(f, w, more), 3), more), 3, 1e-5); assert.match(f.$('.mechanism-check p').textContent, /it stays 3/);
});
