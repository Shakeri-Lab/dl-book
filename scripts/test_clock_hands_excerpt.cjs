#!/usr/bin/env node
// Test-only checks for the Chapter 14 position-clocks scene. Nothing here ships. The
// hands are checked against sine and cosine pairs built by repeated rotation.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'clock-hands', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /stands only one degree from its start/, anchors: ['clock-hands-playback-help'], wide: [713, 306], narrow: [330, 420]});
registerDialTests(NAME, {probe: 17, read: f => f.root.dataset.pos});

const SPEED = [1, 0.1, 0.01, 0.001], CENTER = [92, 268, 444, 620];
const pair = (place, w) => { let s = 0, c = 1; const ds = Math.sin(w), dc = Math.cos(w); for (let i = 0; i < place; i++) [s, c] = [s * dc + c * ds, c * dc - s * ds]; return [s, c]; };
const hand = (f, name) => { const n = f.$(`[data-drawing] [data-mark="${name}"]`), at = key => Number(n.getAttribute(key)); return [at('x2') - at('x1'), at('y1') - at('y2')]; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, minus = v => String(v).replace('-', '−');
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('clocks: the speeds are the chapter\'s four', t => {
  const f = fixture(t, NAME), d = f.root.dataset; assert(chapterSource(NAME).includes('# 1, 0.1, 0.01, 0.001 rad per step')); SPEED.forEach((w, j) => close(Math.exp(-2 * j / Number(d.width) * Math.log(Number(d.base))), w, 1e-12)); assert.equal(d.repeat, '44');
});
test('clocks: every hand points to its sine and cosine at the current place', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  for (const [step, place, many] of [[1, 6, 1], [2, 44, 1], [3, 44, 4], [5, 47, 4]]) { f.seek(end(step)); assert.equal(Number(f.root.dataset.pos), place); for (let j = 0; j < 4; j++) { const seen = f.$(`[data-mark="hand-${j}"]`); if (j >= many) { assert.equal(seen, null); continue; } const [x, y] = hand(f, `hand-${j}`), [s, c] = pair(place, SPEED[j]); close(x / 58, s, 1e-3); close(y / 58, c, 1e-3); assert.equal(Number(seen.getAttribute('x1')), many === 1 ? 356 : CENTER[j]); } }
  for (const place of [0, 13, 99]) { drag(f, place); SPEED.forEach((w, j) => { const [x, y] = hand(f, `hand-${j}`), [s, c] = pair(place, w); close(x / 58, s, 1e-3); close(y / 58, c, 1e-3); }); assert.equal(text(f, 'place'), `place ${place}`); }
});
test('clocks: at place 44 the first hand is within two degrees of its start, and the second and third are not', t => {
  const f = fixture(t, NAME), off = SPEED.map(w => { const [, c] = pair(44, w); return Math.acos(Math.min(1, c)) * 180 / Math.PI; }); assert(off[0] < 2 && off[1] > 90 && off[2] > 20); assert.equal(Math.floor(44 / (2 * Math.PI)), 7); f.load(); f.open(); f.seek(end(3)); assert.deepEqual([0, 1].map(j => text(f, `verdict-${j}`)), ['alike', 'different']); assert(f.$('.mechanism-transcript').textContent.includes('252 degrees and the third at 25'));
  for (let place = 1; place < 44; place++) assert(2 - 2 * pair(place, 1)[1] > 2 - 2 * pair(44, 1)[1], 'no earlier place comes closer');
});
test('clocks: a shift of three places is the same turn from place 5 and from place 44', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const turn = () => SPEED.map((_, j) => { const [a, b] = hand(f, `ghost-${j}`), [x, y] = hand(f, `hand-${j}`); return (Math.atan2(x * b - y * a, x * a + y * b) * 180 / Math.PI + 360) % 360; });
  f.seek(scene.beats[4] + 0.45 * (scene.beats[5] - scene.beats[4])); assert.equal(text(f, 'from'), 'from place 5'); const first = turn(); f.seek(end(4)); assert.equal(text(f, 'from'), 'from place 44'); const second = turn(); first.forEach((v, j) => { close(v, second[j], 0.2); close(v, 3 * SPEED[j] * 180 / Math.PI, 0.2); });
  assert.deepEqual([0, 1, 2, 3].map(j => text(f, `turn-${j}`)), ['turned 172°', 'turned 17°', 'turned 1.7°', 'turned 0.17°']);
});
test('clocks: the check answer is one radian', t => { const f = fixture(t, NAME), [s, c] = pair(10, 0.1); assert(f.$('.mechanism-check p').textContent.includes(`about ${Math.round(Math.atan2(s, c) * 180 / Math.PI)}°`)); });
