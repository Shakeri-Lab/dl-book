#!/usr/bin/env node
// Test-only checks for the Chapter 10 truncation scene. Nothing here ships. What crosses the
// cut is found by nudging a six-step recurrence, not by reading the picture's own logic.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'detach-cut', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /There it stops, because the state was detached at the cut/, anchors: ['detach-cut-playback-help'], wide: [713, 338], narrow: [330, 360]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
// Value of h_6, and its derivative with respect to each step's input when paths over a cut are dropped.
const roll = (x, reset, chunk = 3) => { let h = 0; x.forEach((v, i) => { if (reset && i && i % chunk === 0) h = 0; h = Math.tanh(0.8 * h + v); }); return h; };
const slopes = (x, chunk = 3) => { const h = [0]; x.forEach(v => h.push(Math.tanh(0.8 * h[h.length - 1] + v))); const out = Array(x.length).fill(0); let back = 1; for (let i = x.length; i >= 1; i--) { const local = 1 - h[i] ** 2; out[i - 1] = back * local; if ((i - 1) % chunk === 0) break; back *= local * 0.8; } return out; };
const x = [0.3, 0.5, -0.2, 0.1, 0.4, 0.2], nudge = (i, reset) => roll(x.map((v, k) => k === i ? v + 0.1 : v), reset) - roll(x, reset);
const marks = (f, row, cls) => [1, 2, 3, 4, 5, 6].filter(i => f.$(`[data-mark="step-${row}-${i}"]`)?.classList.contains(cls));
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('cut: the recipes are the chapter\'s two', t => { fixture(t, NAME); const source = chapterSource(NAME); assert(source.includes('state forward, and detach it at each boundary.') && source.includes('This is **fixed-window training**. No state is')); });
test('cut: the carried state reaches step 6, the reset one does not', t => {
  const f = fixture(t, NAME), source = Number(f.root.dataset.source) - 1; assert(Math.abs(nudge(source, false)) > 1e-3); assert.equal(nudge(source, true), 0); f.load(); f.open();
  f.seek(end(1)); assert.deepEqual(marks(f, 0, 'is-known'), [2, 3, 4, 5, 6]); assert.equal(text(f, 'state-carry'), 'state passes');
  f.seek(end(3)); assert.deepEqual(marks(f, 1, 'is-known'), [2, 3]); assert.equal(text(f, 'state-reset'), 'state stops');
});
test('cut: the gradient trains steps 4 to 6 in both rows', t => {
  const f = fixture(t, NAME), taught = slopes(x).map((v, i) => v ? i + 1 : 0).filter(Boolean); assert.deepEqual(taught, [4, 5, 6]); f.load(); f.open();
  f.seek(end(2)); assert.deepEqual(marks(f, 0, 'is-taught'), taught); f.seek(end(4)); for (const row of [0, 1]) assert.deepEqual(marks(f, row, 'is-taught'), taught); assert.equal(text(f, 'grad-carry'), 'gradient stops'); assert.equal(text(f, 'grad-reset'), 'gradient stops');
});
test('cut: the red arrow ends at the cut, halfway between steps 3 and 4', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); const d = f.$('[data-mark="grad-0"]').getAttribute('d').match(/-?[\d.]+/g).map(Number), at = i => Number(f.$(`[data-mark="step-0-${i}"]`).getAttribute('cx')); close(d[4], (at(3) + at(4)) / 2 + 8, 0.01); close(d[0], at(6), 0.01);
});
test('cut: the check answer runs nine steps', t => { const nine = [...x, 0.1, -0.3, 0.2], reach = slopes(nine).map((v, i) => v ? i + 1 : 0).filter(Boolean); assert.deepEqual(reach, [7, 8, 9]); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^Step 7 only\./); });
