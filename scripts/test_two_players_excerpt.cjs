#!/usr/bin/env node
// Test-only checks for the Chapter 19 adversarial scene. Nothing here ships. The
// judge is found by searching for the best answer at each place, not from the formula.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'two-players', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The best judge can only say 50% at every place/, anchors: ['two-players-playback-help'], wide: [713, 326], narrow: [330, 330]});
registerDialTests(NAME, {probe: 3, read: f => f.root.dataset.forger});

const hill = (x, m) => Math.exp(-0.5 * ((x - m) / 0.8) ** 2) / (0.8 * Math.sqrt(2 * Math.PI));
// The best answer u at one place maximizes a log u + b log(1 - u).
const best = (a, b) => { let lo = 1e-9, hi = 1 - 1e-9; for (let i = 0; i < 90; i++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3, v = u => a * Math.log(u) + b * Math.log1p(-u); if (v(p) < v(q)) lo = p; else hi = q; } return (lo + hi) / 2; };
const curve = (f, id) => { const v = f.$(`[data-mark="${id}"]`).getAttribute('d').match(/-?[\d.]+/g).map(Number), out = []; for (let i = 0; i < v.length; i += 2) out.push([(v[i] - 60) / 639 * 8, v[i + 1]]); return out; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('players: the best judge and the risk are the chapter\'s', t => { const source = chapterSource(NAME); assert(source.includes('the maximizer can\nbe found point by point')); assert(source.includes('**mode collapse** is a coverage failure.')); assert.deepEqual(numbers(fixture(t, NAME).root.dataset.rounds), [2, 3.7, 4.9, 5.5]); });
test('players: the judge gives the best answer at every place, wherever the forger stands', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const place of [1, 2.5, 4.4, 5.5, 7]) { drag(f, place); for (const [x, y] of curve(f, 'judge').filter((_, i) => i % 9 === 0)) { const a = hill(x, 5.5), b = hill(x, place); if (Math.max(a, b) < 1e-4) continue; close((124 - y) / 80, best(a, b), 3e-3); } }
});
test('players: the hills stand where they are declared', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); drag(f, 3.2); const top = id => curve(f, id).reduce((a, b) => b[1] < a[1] ? b : a)[0]; close(top('real'), 5.5, 0.05); close(top('fake'), 3.2, 0.05);
});
test('players: the forger always moves toward “real”, and in the end the judge says one half everywhere', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let last = 0; for (let s = scene.beats[2]; s < scene.beats[4]; s += 0.5) { f.seek(s); const now = Number(f.root.dataset.forger); assert(now >= last - 1e-9); last = now; } f.seek(end(4)); curve(f, 'judge').forEach(([, y]) => close((124 - y) / 80, 0.5, 1e-3));
});
test('players: with one missed group, a forgery is still believed in one of three cases', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(5)); close(Number(f.root.dataset.home), best(0.5 * hill(5.5, 5.5), hill(5.5, 5.5)), 1e-3); close(Number(f.root.dataset.home), 1 / 3, 1e-3); const left = curve(f, 'judge').find(p => Math.abs(p[0] - 1.92) < 0.05); assert((124 - left[1]) / 80 > 0.98); assert.equal(text(f, 'missed'), 'missed'); assert.match(f.$('.mechanism-check p').textContent, /^It may be, but the judge may also be too weak/);
});
