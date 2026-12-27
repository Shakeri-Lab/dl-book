#!/usr/bin/env node
// Test-only checks for the PCA interlude's change-of-axes scene. Nothing here ships. The
// rebuilt point is checked against the matrix identity, and against a turn of one side only.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'same-subspace', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The same point now reads 0\.22 and 0\.60/, anchors: ['same-subspace-playback-help'], wide: [713, 330], narrow: [330, 446]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const Q = degrees => { const a = degrees * Math.PI / 180; return [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]]; };
const on = (m, [x, y]) => [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y];
const flip = m => [[m[0][0], m[1][0]], [m[0][1], m[1][1]]];
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const spot = f => { const node = f.$('[data-mark="point"]'); return [Number(node.getAttribute('cx')), Number(node.getAttribute('cy'))]; };

test('axes: the panel illustrates the chapter\'s identity', t => {
  fixture(t, NAME); const source = chapterSource(NAME);
  assert(source.includes('(\\matr{V}_k\\matr{Q})(\\matr{V}_k\\matr{Q})^\\top') && source.includes('Compare reconstruction products'));
});
test('axes: the code is the turned coordinates of the point', t => {
  const f = fixture(t, NAME), z = numbers(f.root.dataset.point), turned = on(flip(Q(Number(f.root.dataset.turnDegrees))), z); f.load(); f.open();
  f.seek(end(1)); [0, 1].forEach(i => close(Number(text(f, `code-0-${i}`)), z[i], 0.0051)); assert.equal(text(f, 'code-1-0'), undefined);
  f.seek(end(2)); [0, 1].forEach(i => { close(Number(text(f, `code-1-${i}`)), turned[i], 0.0051); assert(Math.abs(turned[i] - z[i]) > 0.2); });
  assert(f.$('[data-caption]').textContent.includes(`${text(f, 'code-1-0')} and ${text(f, 'code-1-1')}`));
});
test('axes: the point stays where it is at every moment of the turn', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(0); const start = spot(f);
  for (let time = 0; time <= scene.duration; time += 0.5) { f.seek(time); spot(f).forEach((v, i) => close(v, start[i], 1e-3)); }
});
test('axes: walking the code along the turned axes ends at the point', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3));
  const [, , , , x, y] = f.$('[data-mark="walk"]').getAttribute('d').match(/-?[\d.]+/g).map(Number); spot(f).forEach((v, i) => close(v, [x, y][i], 0.05));
  assert.equal(text(f, 'verdict'), 'the point: unchanged');
});
test('axes: turning only one side would move the point, and a flip would not', t => {
  const f = fixture(t, NAME), z = numbers(f.root.dataset.point), q = Q(Number(f.root.dataset.turnDegrees)), far = p => Math.hypot(p[0] - z[0], p[1] - z[1]);
  close(far(on(q, on(flip(q), z))), 0, 1e-12); assert(far(on(flip(q), z)) > 0.3 && far(on(q, z)) > 0.3);
  const mirror = [[1, 0], [0, -1]]; close(far(on(mirror, on(flip(mirror), z))), 0, 1e-12); assert.match(f.$('.mechanism-check p').textContent, /^No\./);
});
