#!/usr/bin/env node
// Test-only checks for the interlude's scene on validation overtuning. Nothing here ships. The
// images are drawn again with exact integer arithmetic.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'lucky-best', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /After 100 tries it stands at 84\.4%/, anchors: ['lucky-best-playback-help'], wide: [713, 330], narrow: [330, 404]});
registerDialTests(NAME, {probe: 37, read: f => f.root.dataset.count});

// A draw counts as right when it lies in the first four fifths of all values.
const MOD = 2147483647n, rows = []; { let s = 60500545n; const right = () => { s = s * 48271n % MOD; return 5n * s < 4n * MOD ? 1 : 0; }, count = n => { let c = 0; for (let i = 0; i < n; i++) c += right(); return c; }; for (let k = 0; k < 100; k++) { const first = count(500), rest = count(4500); rows.push({small: first / 5, large: (first + rest) / 50, fresh: count(5000) / 50}); } }
const winner = (n, key) => rows.slice(0, n).reduce((top, r, k) => r[key] > rows[top][key] ? k : top, 0), pc = v => `${v.toFixed(1)}%`, end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
const Y = v => 284 - (v - 74) / 13 * 266, dots = f => [...f.root.querySelectorAll('[data-drawing] [data-mark^="dot-"]')], spread = key => { const v = rows.map(r => r[key]), mean = v.reduce((a, b) => a + b) / 100; return Math.sqrt(v.reduce((s, u) => s + (u - mean) ** 2, 0) / 99); };

test('luck: the interlude names the effect', () => { const source = chapterSource(NAME); assert(source.includes('**validation overtuning**')); assert(source.includes('must stay out of the selection')); });
test('luck: every dot stands at the score of its setting', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const [index, key] of [[2, 'small'], [4, 'large']]) { f.seek(end(index)); const all = dots(f); assert.equal(all.length, 100); all.forEach((d, k) => close(Number(d.getAttribute('cy')), Y(rows[k][key]), 1e-3)); } });
test('luck: the best score and its second test are printed for every number of settings', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const n of [1, 2, 6, 12, 25, 55, 63, 95, 100]) { drag(f, n); const w = winner(n, 'small'); assert.equal(print(f, 'best'), pc(rows[w].small)); assert.equal(print(f, 'fresh'), pc(rows[w].fresh)); assert.equal(dots(f).length, n); } });
test('luck: the staircase climbs at every new record and never falls', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); const path = f.$('[data-drawing] [data-mark="best"]').getAttribute('d'), heights = [Number(path.match(/^M[\d.]+ ([\d.]+)/)[1]), ...[...path.matchAll(/V([\d.]+)/g)].map(m => Number(m[1]))], records = []; rows.forEach(r => { if (!records.length || r.small > records.at(-1)) records.push(r.small); }); assert.equal(heights.length, records.length); heights.forEach((h, i) => close(h, Y(records[i]), 1e-3)); assert(records.length >= 5);
  let last = 0; for (let s = scene.beats[1]; s < scene.beats[4]; s += 0.1) { f.seek(s); const now = Number(f.root.dataset.best); assert(now >= last); last = now; }
});
test('luck: the first scores stay for at least half a second, so nothing flickers', t => { const f = fixture(t, NAME); f.load(); f.open(); let last = 0, since = 0; for (let s = scene.beats[1]; s < scene.beats[2]; s += 0.02) { f.seek(s); const n = Number(f.root.dataset.count); if (n !== last) { if (last) assert(s - since > 0.5); last = n; since = s; } } assert.equal(last, 3); });
test('luck: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent, w = winner(100, 'small'), v = winner(100, 'large'); assert.deepEqual([rows[0].small, rows[1].small, rows[2].small, rows[w].small, rows[w].fresh, rows[v].large].map(pc), ['80.4%', '79.2%', '77.2%', '84.4%', '80.2%', '81.3%']); for (const said of ['score 80.4%, 79.2% and 77.2%', 'stands at 84.4%', 'reaches 80.2%', 'is now 81.3%']) assert(text.includes(said), said); });
test('luck: the scatter is as large as the formula says', () => { close(Math.sqrt(0.16 / 500) * 100, 1.8, 0.02); close(Math.sqrt(0.16 / 5000) * 100, 0.6, 0.04); close(spread('small') / 1.789, 1, 0.15); close(spread('large') / 0.566, 1, 0.15); });
test('luck: no score leaves the picture', () => { for (const r of rows) for (const v of Object.values(r)) assert(v > 74.5 && v < 86.5, `${v}`); });
test('luck: the question shows one dot and no second test', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(0)); assert.equal(dots(f).length, 1); assert.equal(print(f, 'best'), '84.4%'); assert.equal(print(f, 'fresh'), undefined); });
test('luck: the check answer', t => { const tens = Array.from({length: 10}, (_, g) => Math.max(...rows.slice(10 * g, 10 * g + 10).map(r => r.small))), mean = tens.reduce((a, b) => a + b) / 10; assert(rows[winner(100, 'small')].small > mean + 0.5); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^No\. The second team had many more chances for luck/); });
