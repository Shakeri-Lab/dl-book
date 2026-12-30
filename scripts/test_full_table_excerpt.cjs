#!/usr/bin/env node
// Test-only checks for the Interlude memory scene. Nothing here ships. The
// table is rebuilt as a sum of written errors and compared with the averages of the chapter.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'full-table', scene = entry(NAME);
const fs = require('node:fs'), path = require('node:path');
registerSceneSuite(NAME, {witness: /After 128 pairs it is again 21, mostly recent ones/, anchors: ['full-table-playback-help'], wide: [713, 270], narrow: [330, 420]});
registerDialTests(NAME, {probe: 50, read: f => f.root.dataset.pairs});

const stream = seed => { let a = seed >>> 0; return () => { a = (a + 1831565813) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; };
const D = 16, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const draw = f => { const next = stream(Number(f.root.dataset.seed)), gauss = () => { const u = next(), v = next(); return Math.sqrt(-2 * Math.log(1 - u)) * Math.cos(2 * Math.PI * v); }, unit = () => { const v = Array.from({length: D}, gauss), n = Math.hypot(...v); return v.map(x => x / n); }, K = [], V = []; for (let i = 0; i < 128; i++) { K.push(unit()); V.push(unit()); } return {K, V}; };
// The table is never built: a key reads the sum of all written errors, each weighted by how alike the keys are.
const back = ({K, V}, n) => { const errors = []; for (let i = 0; i < n; i++) { const seen = V[i].map((v, r) => v - 0.2 * errors.reduce((s, e, j) => s + e[r] * dot(K[j], K[i]), 0)); errors.push(seen); } return K.slice(0, n).map((k, q) => { const answer = V[0].map((_, r) => errors.reduce((s, e, j) => s + e[r] * dot(K[j], k), 0)), scores = V.slice(0, n).map(v => dot(v, answer)); return scores.indexOf(Math.max(...scores)) === q; }); };
const total = v => v.filter(Boolean).length, cells = (f, id) => [...f.root.querySelectorAll(`[data-mark^="${id}-"]`)].filter(n => !n.classList.contains('is-empty')).map(n => n.classList.contains('is-back'));
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('table: the rule, the width and the sharpness are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME); assert(source.includes('MS_SEED, MS_ETA, MS_GATE = 6050, 0.20, 0.10')); assert.equal(Number(d.rate), 0.2); assert(source.includes('MS_DIMS, MS_LOADS, MS_REPEATS = (8, 16, 32)')); assert(source.includes('scores = 32.0 * (keys @ keys.T)')); assert.equal(d.sharp, '32');
});
test('table: the cells that come back are those of the rebuilt memory, for every number of pairs', t => {
  const f = fixture(t, NAME, {width: 713}), pairs = draw(f); f.load(); f.open(); for (const n of [4, 9, 20, 47, 100, 128]) { drag(f, n); const right = back(pairs, n); assert.deepEqual(cells(f, 'table'), right, `${n} pairs`); assert.equal(text(f, 'back-table'), `${total(right)} of ${n} back`); assert.equal(cells(f, 'list').length, n); assert(cells(f, 'list').every(Boolean)); assert.equal(text(f, 'memory-list'), `memory: ${(32 * n).toLocaleString('en-US')} numbers`); assert.equal(text(f, 'memory-table'), 'memory: 256 numbers'); }
});
test('table: the steps give 8, 21 and 21 pairs, and the last ones are mostly recent', t => {
  const f = fixture(t, NAME, {width: 713}), pairs = draw(f), many = back(pairs, 128); f.load(); f.open(); for (const [step, n, got] of [[1, 8, 8], [2, 32, 21], [3, 128, 21]]) { f.seek(end(step)); assert.equal(text(f, 'back-table'), `${got} of ${n} back`); assert.equal(total(back(pairs, n)), got); } assert(total(many.slice(96)) > total(many) / 2); f.seek(end(4)); assert.equal(text(f, 'back-list'), '128 of 128 back'); assert.equal(text(f, 'memory-list'), 'memory: 4,096 numbers');
});
test('table: this run is close to the averages that the chapter printed, and stays near twenty', t => {
  const md = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../_freeze/chapters/interludes/attention-as-test-time-regression/execute-results/html.json'), 'utf8')).result.markdown, rows = [...md.matchAll(/^ (\d\.\d)   (\d\.\d{3})  (\d\.\d{3})  /gm)].map(m => m.slice(1).map(Number)), pairs = draw(fixture(t, NAME)); assert.equal(rows.length, 5); for (const [load, whole, delta] of rows) { const n = load * D; assert.equal(whole, 1); close(total(back(pairs, n)) / n, delta, 0.05); } for (let n = 24; n <= 128; n += 13) { const got = total(back(pairs, n)); assert(got >= 17 && got <= 27, `${n}: ${got}`); }
});
test('table: the check answer is eight pairs', t => { assert.equal(256 / 32, 8); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^After 8 pairs both have 256 numbers/); });
