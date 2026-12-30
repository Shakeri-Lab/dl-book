#!/usr/bin/env node
// Test-only checks for the Chapter 19 diffusion scene. Nothing here ships. The
// way back is rebuilt from the posterior of x(t-1) given x(t) and the expected clean point,
// which uses no noise guess; the player steps with the reverse mean and the guess.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'noise-walk', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /only 7\.5% of the signal is left/, anchors: ['noise-walk-playback-help'], wide: [713, 338], narrow: [330, 330]});

const declared = f => { const d = f.root.dataset, [first, last] = numbers(d.beta), steps = Number(d.steps); return {center: Number(d.center), spread: Number(d.spread), steps, many: Number(d.points), seed: Number(d.seed), beta: Array.from({length: steps}, (_, i) => first + (last - first) * i / (steps - 1))}; };
const barAt = ({beta}, t) => Math.exp(beta.slice(0, t).reduce((sum, b) => sum + Math.log1p(-b), 0));
const stream = seed => { let s = seed; const u = () => { s = (s + 0x6D2B79F5) | 0; let t = s ^ (s >>> 15); t = Math.imul(t, 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; return () => { const r = Math.sqrt(-2 * Math.log(1 - u())); return r * Math.cos(2 * Math.PI * u()); }; };
const simulate = d => {
  const z = stream(d.seed), start = Array.from({length: d.many}, (_, i) => (i < d.many / 2 ? -1 : 1) * d.center + d.spread * z());
  const out = start.map(x => { let v = x; for (const b of d.beta) v = Math.sqrt(1 - b) * v + Math.sqrt(b) * z(); return v; });
  const clean = (x, t) => { const s = Math.sqrt(barAt(d, t)), noise = 1 - s * s, v = d.spread ** 2 * s * s + noise, odds = Math.exp(2 * x * s * d.center / v), up = odds / (1 + odds); return [[d.center, up], [-d.center, 1 - up]].reduce((sum, [m, w]) => sum + w * (m + d.spread ** 2 * s / v * (x - s * m)), 0); };
  const home = Array.from({length: d.many}, () => { let x = z(); for (let t = d.steps; t > 0; t--) { const b = d.beta[t - 1], now = barAt(d, t), before = t === 1 ? 1 : barAt(d, t - 1); x = Math.sqrt(before) * b / (1 - now) * clean(x, t) + Math.sqrt(1 - b) * (1 - before) / (1 - now) * x + Math.sqrt(b * (1 - before) / (1 - now)) * z(); } return x; });
  return {start, out, home};
};
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('noise: the clusters, the schedule and its last value are the chapter\'s', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME); assert(source.includes(`diffusion_steps = ${d.steps}`) && source.includes('torch.linspace(1e-4, 0.1, diffusion_steps)')); assert.equal(d.beta[0], 1e-4); close(d.beta.at(-1), 0.1, 1e-12); assert.equal(d.spread ** 2, 0.25);
  assert(source.includes(`alpha-bar is ${barAt(d, 10).toFixed(6)} at t = 10, ${barAt(d, 50).toFixed(6)} at t = 50, and ${barAt(d, 100).toFixed(6)} at t = 100`)); f.load(); f.open(); f.seek(end(2)); assert.equal(text(f, 'signal'), `signal left: ${(100 * Math.sqrt(barAt(d, 100))).toFixed(1)}%`);
});
test('noise: the points out and back are the ones an independent run of the same draws gives', t => {
  const f = fixture(t, NAME), d = declared(f), {out, home} = simulate(d); f.load(); f.open(); f.seek(end(2)); JSON.parse(f.root.dataset.ends).forEach((v, i) => close(v, out[i], 1e-9)); f.seek(end(4)); JSON.parse(f.root.dataset.ends).forEach((v, i) => close(v, home[i], 1e-6));
});
test('noise: at the start the clusters are apart, at the end they are mixed, and the way back splits them again', t => {
  const f = fixture(t, NAME), d = declared(f), {start, out, home} = simulate(d), half = d.many / 2; assert(start.slice(0, half).every(x => x < 0) && start.slice(half).every(x => x > 0)); assert(out.slice(0, half).some(x => x > 0) && out.slice(half).some(x => x < 0));
  assert(home.every(x => Math.abs(Math.abs(x) - d.center) < 3 * d.spread), 'every new point lies within its cluster'); assert(home.every(x => start.every(y => Math.abs(x - y) > 1e-6)), 'and is none of the old ones'); f.load(); f.open(); f.seek(end(4)); assert.equal(text(f, 'ends'), `${home.filter(x => x > 0).length} above, ${home.filter(x => x < 0).length} below`); assert.match(f.$('.mechanism-transcript').textContent, /six above and six below/);
});
test('noise: every dot is drawn at the height of its value', t => {
  const f = fixture(t, NAME, {width: 713}), {out} = simulate(declared(f)); f.load(); f.open(); f.seek(end(2)); const y = i => Number(f.$(`[data-mark="dot-${i}"]`).getAttribute('cy')), unit = (y(0) - y(1)) / (out[1] - out[0]); assert(unit > 0); out.forEach((v, i) => close(y(i), y(0) - unit * (v - out[0]), 0.05));
});
test('noise: the check answer is the shrunken start at step 50', t => {
  const f = fixture(t, NAME), d = declared(f), s = Math.sqrt(barAt(d, 50)); assert.equal(s.toFixed(2), '0.53'); assert(f.$('.mechanism-check summary').textContent.includes(s.toFixed(2))); assert(f.$('.mechanism-check p').textContent.startsWith(`About ${(d.center * s).toFixed(2)}`));
});
