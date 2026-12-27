#!/usr/bin/env node
// Test-only checks for the appendix SVD scene. Nothing here ships. The matrix is multiplied
// out once, and its singular values are read from the eigenvalues of its Gram matrix.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'svd-circle', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /the dropped arrow had length 1/, anchors: ['svd-circle-playback-help'], wide: [713, 320], narrow: [330, 330]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const times = (a, b) => [0, 1].map(i => [0, 1].map(j => a[i][0] * b[0][j] + a[i][1] * b[1][j]));
const turn = degrees => { const a = degrees * Math.PI / 180; return [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]]; };
const flip = m => [[m[0][0], m[1][0]], [m[0][1], m[1][1]]];
const on = (m, [x, y]) => [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y];
const parts = f => { const d = f.root.dataset, [s1, s2] = JSON.parse(d.singularValues); return {U: turn(Number(d.leftAngleDegrees)), V: turn(Number(d.rightAngleDegrees)), S: [[s1, 0], [0, s2]], S1: [[s1, 0], [0, 0]]}; };
const at = (f, name) => numbers(f.root.dataset[name]);
const near = (a, b) => a.forEach((v, i) => close(v, b[i], 1e-5));

test('circle: the angles and the stretches are the chapter\'s', t => {
  const f = fixture(t, NAME), d = f.root.dataset, source = chapterSource(NAME), [s1, s2] = JSON.parse(d.singularValues);
  assert(source.includes('left_angle, right_angle = math.pi / 6.0, -math.pi / 4.0')); assert.equal(Number(d.leftAngleDegrees), 180 / 6); assert.equal(Number(d.rightAngleDegrees), -180 / 4);
  assert(source.includes(`torch.tensor([${s1.toFixed(1)}, ${s2.toFixed(1)}])`));
});
test('circle: the arrows follow the factors one at a time', t => {
  const f = fixture(t, NAME), {U, V, S, S1} = parts(f), v1 = [V[0][0], V[1][0]], v2 = [V[0][1], V[1][1]]; f.load(); f.open();
  const chain = [[[1, 0], [0, 1]], flip(V), times(S, flip(V)), times(U, times(S, flip(V))), times(U, times(S1, flip(V)))];
  chain.forEach((m, step) => { f.seek(end(step)); near(at(f, 'first'), on(m, v1)); near(at(f, 'second'), on(m, v2)); });
});
test('circle: the two stretches are the singular values of the matrix', t => {
  const {U, V, S} = parts(fixture(t, NAME)), A = times(U, times(S, flip(V))), G = times(flip(A), A), mean = (G[0][0] + G[1][1]) / 2, det = G[0][0] * G[1][1] - G[0][1] * G[1][0], gap = Math.sqrt(mean ** 2 - det);
  close(Math.sqrt(mean + gap), 3, 1e-9); close(Math.sqrt(mean - gap), 1, 1e-9);
});
test('circle: dropping the weaker stretch is the closest rank-one copy, and its error is 1', t => {
  const {U, V, S, S1} = parts(fixture(t, NAME)), A = times(U, times(S, flip(V))), B = times(U, times(S1, flip(V)));
  const error = M => Math.sqrt(A.flat().reduce((sum, v, i) => sum + (v - M.flat()[i]) ** 2, 0)); close(error(B), 1, 1e-9);
  for (let a = 0; a < 180; a += 5) for (let b = 0; b < 180; b += 5) { const u = on(turn(a), [1, 0]), v = on(turn(b), [1, 0]), s = u[0] * (A[0][0] * v[0] + A[0][1] * v[1]) + u[1] * (A[1][0] * v[0] + A[1][1] * v[1]); assert(error([[s * u[0] * v[0], s * u[0] * v[1]], [s * u[1] * v[0], s * u[1] * v[1]]]) >= 1 - 1e-9); }
});
test('circle: the picture keeps one scale and names the current step', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  const width = () => { const xs = f.$('[data-mark="shape"]').getAttribute('d').match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2 === 0); return Math.max(...xs) - Math.min(...xs); };
  f.seek(end(1)); close(width(), 2 * 72, 0.3); f.seek(end(2)); close(width(), 6 * 72, 0.3);
  f.seek(end(4)); assert.equal(f.$('[data-value="lost"]').textContent, 'dropped: 1'); assert.equal(f.$('[data-value="part-1"]').textContent, 'stretch × 3 only');
});
