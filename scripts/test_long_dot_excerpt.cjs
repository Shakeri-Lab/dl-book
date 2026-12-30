#!/usr/bin/env node
// Test-only checks for the Chapter 13 scaling scene. Nothing here ships. The
// scores are rebuilt coordinate by coordinate, all keys at once, and the weights as ratios.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'long-dot', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /A typical score is 1\.0 again, and the largest weight is 20%/, anchors: ['long-dot-playback-help'], wide: [713, 326], narrow: [330, 472]});
registerDialTests(NAME, {probe: 3, read: f => f.root.dataset.pick});

const stream = seed => { let a = seed >>> 0; return () => { a = (a + 1831565813) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; };
const scores = f => { const next = stream(Number(f.root.dataset.seed)), gauss = () => { const u = next(), v = next(); return Math.sqrt(-2 * Math.log(1 - u)) * Math.cos(2 * Math.PI * v); }, draw = () => { const v = []; for (let i = 0; i < 512; i++) v.push(gauss()); return v; }, q = draw(), k = []; for (let j = 0; j < 16; j++) k.push(draw());
  const run = Array(16).fill(0), out = {}; for (let i = 0; i < 512; i++) { for (let j = 0; j < 16; j++) run[j] += q[i] * k[j][i]; if ([8, 32, 128, 512].includes(i + 1)) out[i + 1] = [...run]; } return out; };
const weights = v => v.map(x => 1 / v.reduce((s, y) => s + Math.exp(y - x), 0)), rms = v => Math.hypot(...v) / 4, size = v => v < 9.95 ? v.toFixed(1) : v.toFixed(0), share = w => w > 0.995 ? 'over 99%' : `${Math.round(100 * w)}%`;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('lengths: widths and the number of keys are the chapter\'s', t => {
  const f = fixture(t, NAME); assert.deepEqual(numbers(f.root.dataset.widths), [8, 32, 128, 512]); assert.equal(f.root.dataset.keys, '16'); assert(chapterSource(NAME).includes('16 independent keys per query'));
});
test('lengths: dots, bars and numbers are the scores and weights of the draw, at every length', t => {
  const f = fixture(t, NAME, {width: 713}), all = scores(f), reach = Number(f.root.dataset.reach); f.load(); f.open();
  [8, 32, 128, 512].forEach((d, i) => { drag(f, i + 1); for (const [kind, v, x0] of [['raw', all[d], 14], ['cool', all[d].map(s => s / Math.sqrt(d)), 376]]) { const w = weights(v); v.forEach((s, j) => { assert(Math.abs(s) < reach); close(Number(f.$(`[data-mark="${kind}-dot-${j}"]`).getAttribute('cx')), x0 + 161.5 + s / reach * 153.5, 0.02); close(Number(f.$(`[data-mark="${kind}-bar-${j}"]`).getAttribute('height')), 128 * w[j], 0.02); }); assert.equal(text(f, `typical-${kind}`), `typical ${size(rms(v))}`); assert.equal(text(f, `top-${kind}`), share(Math.max(...w))); } });
});
test('lengths: typical scores follow the root of the length, and dividing brings them back to about 1', t => {
  const all = scores(fixture(t, NAME)); for (const d of [8, 32, 128, 512]) assert(Math.abs(rms(all[d]) / Math.sqrt(d) - 1) < 0.12, `${d}: ${rms(all[d])}`); const top = d => Math.max(...weights(all[d])); assert(top(512) > 0.99 && top(8) < 0.65); for (const d of [8, 32, 128, 512]) assert(Math.max(...weights(all[d].map(s => s / Math.sqrt(d)))) < 0.3);
});
test('lengths: the steps show 8 numbers, then 512, then the divided scores', t => {
  const f = fixture(t, NAME, {width: 713}), all = scores(f); f.load(); f.open(); f.seek(end(0)); assert.equal(f.$('[data-mark="raw-bar-0"]'), null); f.seek(end(1)); assert.equal(text(f, 'top-raw'), share(Math.max(...weights(all[8])))); assert.equal(text(f, 'typical-cool'), undefined); f.seek(end(3)); assert.equal(text(f, 'top-raw'), 'over 99%'); assert.equal(text(f, 'typical-raw'), 'typical 22'); f.seek(end(4)); assert.equal(text(f, 'typical-cool'), 'typical 1.0'); assert.equal(text(f, 'top-cool'), '20%');
  const said = f.$('.mechanism-transcript').textContent; for (const v of ['2.8', '61%', '22', 'over 99%', '20%']) assert(said.includes(v), v); assert.equal(Math.round(Math.sqrt(512)), 23);
});
test('lengths: while the scores spread, the length and the typical size on the screen belong together', t => {
  const f = fixture(t, NAME, {width: 713}), all = scores(f), from = scene.beats[2], to = scene.beats[3]; f.load(); f.open(); const seen = new Set(); for (let k = 0; k <= 20; k++) { f.seek(from + (to - from) * k / 20.5); const d = Number(text(f, 'name-raw').match(/\d+/)[0]); seen.add(d); assert.equal(text(f, 'typical-raw'), `typical ${size(rms(all[d]))}`); } assert.deepEqual([...seen], [8, 32, 128, 512]);
});
test('lengths: the check answer is 8', t => { assert.equal(Math.sqrt(64), 8); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /√64 = 8, and it is divided by 8/); });
