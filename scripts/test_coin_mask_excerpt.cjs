#!/usr/bin/env node
// Test-only checks for the Chapter 4 dropout scene. Nothing here ships. The coins are
// drawn again with exact integer arithmetic, and the averages are plain sums.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'coin-mask', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /over 1,000 steps they are 1, −1\.99, 3\.97 and 0\.5/, anchors: ['coin-mask-playback-help'], wide: [713, 326], narrow: [330, 452]});
registerDialTests(NAME, {probe: 0.4, read: f => f.root.dataset.chance});

const H = [1, -2, 4, 0.5], MOD = 2147483647n, coins = []; { let s = 60536946n; for (let n = 0; n < 1000; n++) coins.push(H.map(() => { s = s * 48271n % MOD; return Number(s) / Number(MOD); })); }
const step = (n, p) => H.map((h, i) => coins[n][i] < p ? 0 : h / (1 - p)), average = (n, p) => { const sum = [0, 0, 0, 0]; for (let k = 0; k < n; k++) step(k, p).forEach((v, i) => { sum[i] += v; }); return sum.map(v => v / n); };
const show = v => String(Number(v.toFixed(2))).replace('-', '−'), end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, row = (f, id) => H.map((_, i) => f.$(`[data-drawing] [data-value="${id}-${i}"]`)?.textContent), high = (f, id) => H.map((_, i) => Number(f.$(`[data-mark="${id}-${i}"]`)?.getAttribute('height') ?? 0));
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('coins: the values, the chance and the rule are the chapter\'s', t => { const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME); assert(source.includes('h = torch.tensor([1.0, -2.0, 4.0, 0.5])')); assert(source.includes('return mask * h / q')); assert.equal(d.values, '1 -2 4 0.5'); assert.equal(d.chance, '0.25'); });
test('coins: one step silences units and then stretches the others', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(0)); assert.deepEqual(row(f, 'now'), H.map(show)); assert.deepEqual(row(f, 'mean'), Array(4).fill(undefined));
  f.seek(end(1)); assert.deepEqual(row(f, 'now'), ['1', '−2', 'silent', '0.5']); f.seek(end(2)); assert.deepEqual(row(f, 'now'), step(0, 0.25).map(v => v ? show(v) : 'silent')); high(f, 'now').forEach((h, i) => close(h / 19, Math.abs(step(0, 0.25)[i]), 1e-3)); assert(f.$('.mechanism-transcript').textContent.includes('1.33, −2.67 and 0.67'));
});
test('coins: the averages are sums over the same coins, for every count that is shown', t => {
  const f = fixture(t, NAME, {width: 713}), seen = new Set(); f.load(); f.open(); for (let s = scene.beats[3]; s <= scene.duration; s += 0.07) { f.seek(s); const n = Number(f.root.dataset.count); if (!n || seen.has(n)) continue; seen.add(n); const want = average(n, 0.25); assert.deepEqual(row(f, 'mean'), want.map(show), `${n} steps`); high(f, 'mean').forEach((h, i) => close(h / 19, Math.abs(want[i]), 1e-3)); assert.equal(f.$('[data-value="title-mean"]').textContent, `average of ${n.toLocaleString('en-US')} ${n === 1 ? 'step' : 'steps'}`); } for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 1000]) assert(seen.has(n));
});
test('coins: single steps stay on the screen for at least half a second, so nothing flickers', t => { const f = fixture(t, NAME); f.load(); f.open(); let last = -1, since = 0; for (let s = scene.beats[3]; s < scene.beats[4]; s += 0.02) { f.seek(s); const draw = Number(f.root.dataset.draw); if (draw !== last) { if (last >= 0) assert(s - since > 0.5, `step ${last}`); last = draw; since = s; } } assert.equal(last, 7); });
test('coins: the four first steps silence units 3, 1, 2 and 4', t => { assert.deepEqual([0, 1, 2, 3].map(n => step(n, 0.25).map((v, i) => v ? 0 : i + 1).filter(Boolean)), [[3], [1], [2], [4]]); assert.match(fixture(t, NAME).$('.mechanism-transcript').textContent, /The next steps silence unit 1, then unit 2, then unit 4/); });
test('coins: in use the bars are the full values, and the averages lie close to them', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); assert.deepEqual(row(f, 'now'), H.map(show)); average(1000, 0.25).forEach((v, i) => close(v, H[i], 0.01 * Math.abs(H[i]) + 1e-9)); });
test('coins: every chance that can be chosen gives the right step and averages', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const p of [0, 0.1, 0.25, 0.5]) { drag(f, p); assert.deepEqual(row(f, 'now'), step(0, p).map(v => v ? show(v) : 'silent')); row(f, 'mean').forEach((v, i) => close(Number(v.replace('−', '-')), average(1000, p)[i], 0.00501)); average(1000, p).forEach((v, i) => close(v / H[i], 1, 0.08)); } });
test('coins: the check answer', t => { close(3 / 0.6, 5, 1e-12); close(0.6 * 5, 3, 1e-12); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^It gives 3 ÷ 0\.6 = 5 in the step and 3 in use/); });
