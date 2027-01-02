#!/usr/bin/env node
// Test-only checks for the Chapter 20 scene on false negatives. Nothing here ships. The things are
// drawn again with exact integer arithmetic, and the chance is counted in many drawn batches.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'crowded-batch', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /With 64 pairs there are 4,032 rivals/, anchors: ['crowded-batch-playback-help'], wide: [713, 334], narrow: [330, 388]});
registerDialTests(NAME, {probe: 4, read: f => f.root.dataset.exponent});

const KIND = [0, 1, 0, 2, 3]; { let s = 48271n; while (KIND.length < 256) { s = s * 48271n % 2147483647n; KIND.push(Number(s * 100n / 2147483647n)); } }
// Pairs of the same thing, counted by how often each thing occurs.
const wrong = n => { const often = new Map(); KIND.slice(0, n).forEach(k => often.set(k, (often.get(k) ?? 0) + 1)); return [...often.values()].reduce((s, c) => s + c * (c - 1), 0); }, big = n => n.toLocaleString('en-US');
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`), cells = node => [...node.getAttribute('d').matchAll(/M([-\d.]+) ([-\d.]+)h([-\d.]+)/g)].map(m => m.slice(1).map(Number));

test('rivals: the chapter names the problem', () => { const source = chapterSource(NAME); assert(source.includes('provide more false negatives')); });
test('rivals: counts for every size that can be chosen', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let e = 1; e <= 8; e++) { drag(f, e); const n = 2 ** e; assert.equal(print(f, 'rivals'), big(n * (n - 1))); assert.equal(print(f, 'wrong'), big(wrong(n))); assert.equal(Number(f.root.dataset.wrong), wrong(n)); } });
test('rivals: the red cells are the pairs of the same thing, off the diagonal', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const e of [3, 4, 5, 6]) { drag(f, e); const n = 2 ** e, cell = 262 / n, red = mark(f, 'wrong') ? cells(mark(f, 'wrong')) : []; assert.equal(red.length, wrong(n)); red.forEach(([x, y, w]) => { const c = Math.floor((x + w / 2 - 166) / cell), r = Math.floor((y + w / 2 - 62) / cell); assert.notEqual(r, c); assert.equal(KIND[r], KIND[c]); }); const green = cells(mark(f, 'mates')); assert.equal(green.length, n); green.forEach(([x, y, w], i) => { assert.equal(Math.floor((x + w / 2 - 166) / cell), i); assert.equal(Math.floor((y + w / 2 - 62) / cell), i); }); } });
test('rivals: the chance agrees with counting drawn batches', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let s = 9; const u = () => (s = s * 48271 % 2147483647) / 2147483647; for (const e of [2, 4, 6, 7]) { drag(f, e); const n = 2 ** e; let met = 0; for (let k = 0; k < 20000; k++) { const mine = Math.floor(u() * 100); let found = false; for (let i = 1; i < n; i++) if (Math.floor(u() * 100) === mine) { found = true; break; } if (found) met++; } close(Number(f.root.dataset.chance), met / 20000, 0.012); } });
test('rivals: in the small table two cells fit, and both belong to the dogs', t => { const f = fixture(t, NAME, {width: 713}), names = JSON.parse(f.root.dataset.captions); f.load(); f.open(); f.seek(end(3)); assert.equal(print(f, 'wrong'), '2'); assert.deepEqual(names.map((w, i) => /dog/.test(w) ? i + 1 : 0).filter(Boolean), [1, 3]); const count = (id, stroke) => mark(f, id).getAttribute('d').split(stroke).length - 1; assert.equal(count('signs-on', 'v'), 5); assert.equal(count('signs-on', 'h') + count('signs', 'h'), 25); assert.equal(count('signs', 'v'), 0); });
test('rivals: a larger batch has more rivals and a larger chance of a false one', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let last = -1; for (let e = 1; e <= 8; e++) { drag(f, e); const now = Number(f.root.dataset.chance); assert(now > last); last = now; } assert(last > 0.9); });
test('rivals: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent; assert.equal(big(64 * 63), '4,032'); assert.equal(wrong(64), 50); close(1 - 0.99 ** 63, 0.47, 0.005); for (const said of ['The other 20 cells', '4,032 rivals, and in this draw 50 of them are false', '47% of all batches']) assert(text.includes(said), said); });
test('rivals: the check answer', t => { assert.equal(32 * 31, 992); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /32 × 31 = 992 rivals/); });
