#!/usr/bin/env node
// Test-only checks for the Chapter 4 Adam scene. Nothing here ships. Plain
// descent has a closed form here; Adam is rebuilt with weighted sums of all past gradients.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'own-pace', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /covered only 17% of its way after 30 steps/, anchors: ['own-pace-playback-help'], wide: [713, 326], narrow: [330, 398]});
registerDialTests(NAME, {probe: 0.005, read: f => f.root.dataset.rate});

const plain = (slope, rate, t) => 1 - (1 - 2 * slope * rate) ** t;
const adam = slope => { const at = [0], g = []; for (let t = 1; t <= 30; t++) { g.push(2 * slope * (at[t - 1] - 1)); let m = 0, s = 0, mw = 0, sw = 0; g.forEach((x, i) => { const a = 0.9 ** (t - 1 - i), b = 0.999 ** (t - 1 - i); m += a * x; mw += a; s += b * x * x; sw += b; }); at.push(at[t - 1] - 0.1 * (m / mw) / (Math.sqrt(s / sw) + 1e-8)); } return at; };
// What the picture says about a ball: a share of the way, or what it does around the goal.
const says = (now, before) => Math.abs(now - 1) > 0.2 && (now > 1) !== (before > 1) ? 'still jumping' : Math.abs(now - 1) < 0.05 ? 'at the goal' : now > 1 ? 'past the goal' : `${Math.round(100 * now)}% of the way`;
const spot = (f, name) => (Number(f.$(`[data-mark="${name}"]`).getAttribute('cx')) - 142) / 406 * 2.12 - 0.06;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('pace: slopes and rates are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME); assert(source.includes('torch.tensor([1.0, 10.0])')); assert.equal(d.slopes, '1 100'); assert(source.includes('lr=3e-3') && d.rates.startsWith('0.003 ')); assert(source.includes('torch.optim.Adam([w], lr=0.1)') && d.adam === '0.1');
});
test('pace: every step of plain descent stands where the closed form puts it, at every rate', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const rate of [0.001, 0.003, 0.0055, 0.0095, 0.0098, 0.01]) { drag(f, rate); [1, 100].forEach((slope, i) => { for (const n of [0, 1, 2, 7, 29, 30]) close(spot(f, `plain-${i}-${n}`), plain(slope, rate, n), 2e-3); assert.equal(text(f, `way-plain-${i}`), says(plain(slope, rate, 30), plain(slope, rate, 29))); }); }
});
test('pace: Adam gives both weights the same steps, although one gradient is a hundred times larger', t => {
  const f = fixture(t, NAME, {width: 713}), a = adam(1), b = adam(100); a.forEach((v, i) => close(v, b[i], 1e-6)); f.load(); f.open(); f.seek(end(4)); for (let n = 0; n <= 30; n++) for (const i of [0, 1]) close(spot(f, `adam-${i}-${n}`), a[n], 2e-3); for (const i of [0, 1]) assert.equal(text(f, `way-adam-${i}`), 'at the goal'); assert(Math.max(...a) < 1.35 && Math.abs(a[30] - 1) < 0.05);
});
test('pace: the steps name the numbers on the screen', t => {
  const f = fixture(t, NAME, {width: 713}), said = f.$('.mechanism-transcript').textContent; f.load(); f.open(); f.seek(end(1)); assert.equal(text(f, 'way-plain-0'), '17% of the way'); assert.equal(text(f, 'way-plain-1'), 'at the goal'); assert(plain(100, 0.003, 4) > 0.97); f.seek(end(2)); assert.equal(text(f, 'way-plain-0'), '45% of the way'); assert.equal(text(f, 'way-plain-1'), 'still jumping'); close(plain(100, 0.01, 30), 0, 1e-12); assert(said.includes('reaches 45%')); close(plain(100, 0.01, 1), 2, 1e-12);
  f.seek(end(3)); assert.deepEqual([0, 1].map(i => text(f, `size-${i}`)), ['gradient 2 ÷ 2 = 1', 'gradient 200 ÷ 200 = 1']);
});
test('pace: the check answer: a scaled loss scales the plain step and leaves the step of Adam', t => { const step = k => { const g = 2 * k * -1; return -0.1 * g / (Math.sqrt(g * g) + 1e-8); }; close(step(1000), step(1), 1e-6); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /because the factor cancels/); });
