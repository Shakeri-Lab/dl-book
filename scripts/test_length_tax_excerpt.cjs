#!/usr/bin/env node
// Test-only checks for the Chapter 11 scene on length normalization. Nothing here ships. The costs
// are found again from the product of all chances.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'length-tax', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The sums are 1\.61, 2\.54 and 5\.43/, anchors: ['length-tax-playback-help'], wide: [713, 326], narrow: [330, 372]});
registerDialTests(NAME, {probe: 0.4, read: f => f.root.dataset.power});

const CHANCES = [[0.5, 0.4], [0.5, 0.7, 0.75, 0.7, 0.8, 0.7, 0.85, 0.9], [0.5, 0.7, 0.75, 0.7, 0.8, 0.55, 0.6, 0.75, 0.8, 0.6, 0.6, 0.75, 0.8, 0.7]], total = CHANCES.map(c => Math.log(1 / c.reduce((a, b) => a * b, 1))), cost = (i, a) => total[i] * Math.exp(-a * Math.log(CHANCES[i].length)), order = a => [0, 1, 2].sort((x, y) => cost(x, a) - cost(y, a))[0];
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, attr = (node, names) => names.map(n => Number(node.getAttribute(n))), drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('tax: the chapter describes the habit and its cure', () => { const source = chapterSource(NAME); assert(source.includes('a raw beam tends\nto favor short outputs')); assert(source.includes('$\\alpha$ chosen on validation data')); });
test('tax: every sentence has one chance for each token', t => { const answers = JSON.parse(fixture(t, NAME).root.dataset.answers); answers.forEach((a, i) => { assert.equal(a.words.length, a.chances.length); assert.deepEqual(a.chances, CHANCES[i]); }); assert.deepEqual(answers.map(a => a.words.length), [2, 8, 14]); });
test('tax: costs and winner for every power that can be chosen', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let k = 0; k <= 15; k++) { const a = k / 10; drag(f, a); f.root.dataset.costs.split(' ').map(Number).forEach((v, i) => close(v, cost(i, a), 1e-5)); [0, 1, 2].forEach(i => assert.equal(print(f, `cost-${i}`), cost(i, a).toFixed(2))); assert.equal(Number(f.root.dataset.winner), order(a)); const win = Number(f.$('[data-drawing] [data-mark="win"]').getAttribute('y')); close(win, [44, 142, 240][order(a)] + 11, 1e-6); } });
test('tax: each bar is as long as its cost, piece by piece', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const a of [0, 0.7, 1.5]) { drag(f, a); const scale = 600 / (total[2] * 1.02); CHANCES.forEach((list, i) => { let x = 10; list.forEach((p, k) => { const [left] = attr(f.$(`[data-drawing] [data-mark="word-${i}-${k}"]`), ['x']); close(left, x, 0.01); x += Math.log(1 / p) * scale / list.length ** a; }); close(x - 10, cost(i, a) * scale, 0.01); assert(x <= 610); }); } });
test('tax: the winner changes from short to full to repeating', () => { const seen = []; for (let a = 0; a <= 1.5001; a += 0.01) if (seen.at(-1) !== order(a)) seen.push(order(a)); assert.deepEqual(seen, [0, 1, 2]); });
test('tax: the costs grow token by token before anything is compared', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let last = -1; for (let s = scene.beats[1]; s < scene.beats[2]; s += 0.1) { f.seek(s); const now = Number(print(f, 'cost-2')); assert(now >= last); last = now; assert.equal(f.$('[data-drawing] [data-mark="win"]'), null); } f.seek(end(1)); assert.equal(print(f, 'cost-2'), '5.43'); });
test('tax: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent, all = a => [0, 1, 2].map(i => cost(i, a).toFixed(2)); assert.deepEqual(all(0), ['1.61', '2.54', '5.43']); assert.deepEqual(all(0.7), ['0.99', '0.59', '0.86']); assert.deepEqual(all(1.5), ['0.57', '0.11', '0.10']); assert.deepEqual([cost(0, 1), cost(1, 1)].map(v => v.toFixed(2)), ['0.80', '0.32']); for (const said of ['0.99, 0.59 and 0.86', '0.57, 0.11 and 0.10', 'costs 0.80 on average, against 0.32']) assert(text.includes(said), said); });
test('tax: the check answer', t => { assert(3 < 4 && 4 / 8 < 3 / 4); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /4 ÷ 8 = 0\.5 is less than 3 ÷ 4 = 0\.75/); });
