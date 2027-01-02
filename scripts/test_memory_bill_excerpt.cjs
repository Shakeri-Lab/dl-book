#!/usr/bin/env node
// Test-only checks for the Chapter 17 scene on the memory of fine-tuning. Nothing here ships. All
// blocks are counted again in exact integers, number by number.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'memory-bill', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Together this is 61 gigabytes/, anchors: ['memory-bill-playback-help'], wide: [713, 326], narrow: [330, 366]});
registerDialTests(NAME, {probe: 4200, read: f => f.root.dataset.tokens});

const WEIGHTS = 7000000000n, LORA = 32n * 4n * (4096n * 16n + 16n * 4096n), GB = b => Number(b) / 1e9, kept = tokens => BigInt(Math.round(tokens)) * 32n * 4096n * 10n * 2n;
// Bytes: weights, gradients with what belongs to them, two averages, kept values.
const BILLS = tokens => [[WEIGHTS * 2n, WEIGHTS * 2n, WEIGHTS * 4n, kept(tokens)], [WEIGHTS * 2n, LORA * 4n, LORA * 4n, kept(tokens)], [WEIGHTS / 2n, LORA * 4n, LORA * 4n, kept(tokens)]].map(b => b.map(GB)), sum = b => b.reduce((a, v) => a + v, 0), show = v => v >= 10 ? v.toFixed(0) : v.toFixed(1);
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, attr = (node, names) => names.map(n => Number(node.getAttribute(n))), drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`);

test('bill: the chapter warns of the single percentage', () => { assert(chapterSource(NAME).includes('One percentage cannot stand in for all five.')); });
test('bill: all blocks and sums for every length that can be chosen', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const n of [500, 2000, 3500, 8000]) { drag(f, n); const want = BILLS(n); f.root.dataset.bills.split(' | ').forEach((line, k) => line.split(' ').map(Number).forEach((v, i) => close(v, want[k][i], 1e-5))); want.forEach((b, k) => assert.equal(print(f, `sum-${k}`), `${show(sum(b))} GB`)); } });
test('bill: each block is as wide as its gigabytes, on one scale', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); drag(f, 8000); const want = BILLS(8000), scale = 610 / (sum(want[0]) * 1.01); want.forEach((b, k) => { let x = 10; b.forEach((v, i) => { const [left, w] = attr(mark(f, `part-${k}-${i}`), ['x', 'width']); close(left, x, 0.01); close(w, Math.max(0.8, v * scale - 1), 0.01); x += v * scale; }); }); });
test('bill: the bars move from one bill to the next without a jump', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const [index, k] of [[2, 1], [3, 2]]) { let last = null; for (let s = scene.beats[index] + 0.02; s < scene.beats[index + 1]; s += 0.05) { f.seek(s); const text = print(f, `sum-${k}`); if (!text) continue; const now = Number(text.split(' ')[0]); if (last !== null) assert(now <= last + 0.01 && last - now < 4, `${last} to ${now}`); last = now; } assert.equal(show(last), show(sum(BILLS(2000)[k]))); } });
test('bill: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent, [full, lora, qlora] = BILLS(2000), long = BILLS(8000); assert.equal((Number(LORA) / 1e6).toFixed(1), '16.8'); assert.equal((100 * Number(LORA) / 7e9).toFixed(1), '0.2'); assert.deepEqual([full[0], full[1], full[2], full[3], sum(full), lora[1] + lora[2], sum(lora), qlora[0], sum(qlora), long[2][3]].map(show), ['14', '14', '28', '5.2', '61', '0.1', '19', '3.5', '8.9', '21']); close(sum(lora) / sum(full), 1 / 3, 0.03); assert(long[2][3] > long[2][0]); for (const said of ['16.8 million numbers, 0.2%', 'activations, add 5.2', '61 gigabytes', '0.1 gigabytes in all', '19 gigabytes', 'from 14 to 3.5 gigabytes, and 8.9 are left', '21 gigabytes in all three ways']) assert(text.includes(said), said); });
test('bill: the question shows the weights alone', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(0)); for (const k of [0, 1, 2]) assert.equal(print(f, `sum-${k}`), undefined); });
test('bill: the check answer', t => { close(GB(kept(1000)), 2.6, 0.03); close(GB(kept(2000)), 5.2, 0.05); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /from 5\.2 to 2\.6 gigabytes, and the frozen weights stay at 14/); });
