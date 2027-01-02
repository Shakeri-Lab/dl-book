#!/usr/bin/env node
// Test-only checks for the Chapter 17 scene on in-context learning. Nothing here ships. The shares are
// compared with the chapter's formula and with many drawn episodes.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'last-label', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /B has to be 1, although no example says so/, anchors: ['last-label-playback-help'], wide: [713, 326], narrow: [330, 378]});
registerDialTests(NAME, {probe: 2, read: f => f.root.dataset.examples});

const SECRET = {A: 3, B: 1, C: 4, D: 2}, TURN = ['C', 'A', 'D', 'B'], factorial = n => n < 2 ? 1 : n * factorial(n - 1), pc = v => `${Math.round(100 * v)}%`;
// The chapter's ceiling, and the share of one label for one group by elimination.
const ceiling = k => k < 4 ? k / 4 + (1 - k / 4) / (4 - k) : 1, share = (k, group, label) => { const shown = TURN.slice(0, k); if (shown.includes(group)) return SECRET[group] === label ? 1 : 0; return shown.some(g => SECRET[g] === label) ? 0 : 1 / (4 - k); };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`);

test('orders: the chapter\'s rule', () => { const source = chapterSource(NAME); assert(source.includes('=\\dfrac{k+1}{4}, & 0\\le k\\le3')); [0, 1, 2, 3].forEach(k => close(ceiling(k), (k + 1) / 4, 1e-12)); });
test('orders: shares, orders and right answers for every number of examples', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let k = 0; k <= 4; k++) { drag(f, k); assert.equal(print(f, 'orders'), String(factorial(4 - k))); close(Number(f.root.dataset.skill), ceiling(k), 1e-5); assert.equal(print(f, 'skill'), pc(ceiling(k))); ['A', 'B', 'C', 'D'].forEach((g, i) => { for (let v = 1; v <= 4; v++) { const p = share(k, g, v); close(Number(mark(f, `cell-${i + 1}-${v}`).getAttribute('fill-opacity')), p, 1e-4); assert.equal(print(f, `share-${i + 1}-${v}`), p ? pc(p) : undefined); } }); } });
test('orders: the tiles that are left and ruled out add up to 24', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let k = 0; k <= 4; k++) { drag(f, k); const on = Number(mark(f, 'left').dataset.count), off = Number(mark(f, 'out')?.dataset.count ?? 0); assert.equal(on, factorial(4 - k)); assert.equal(on + off, 24); } });
test('orders: a perfect reader of drawn episodes does as well as the picture says', () => { let s = 11; const u = n => Math.floor((s = s * 48271 % 2147483647) / 2147483647 * n); for (let k = 0; k <= 4; k++) { let right = 0; for (let e = 0; e < 20000; e++) { const mix = () => { const a = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = u(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }, order = mix(), shown = mix().slice(0, k), ask = u(4); let guess; if (shown.includes(ask)) guess = order[ask]; else { const free = [0, 1, 2, 3].filter(v => !shown.some(g => order[g] === v)); guess = free[u(free.length)]; } if (guess === order[ask]) right++; } close(right / 20000, ceiling(k), 0.012); } });
test('orders: the prompt fills up line by line, and no weight changes', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); [1, 2, 3, 4].forEach((index, k) => { f.seek(end(index)); for (let n = 1; n <= 4; n++) assert.equal(print(f, `example-${n}`), n <= k ? `${TURN[n - 1]} is ${SECRET[TURN[n - 1]]}` : undefined); assert.equal(print(f, 'changed'), '0'); }); });
test('orders: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent; assert.equal(factorial(4) - factorial(3), 18); for (const said of ['in 24 ways', 'rules out 18 orders', 'a chance of 33% each', 'only 2 orders agree', 'B and D share the labels 1 and 2']) assert(text.includes(said), said); });
test('orders: the results that the note points to are in the chapter and below the scene', () => { const source = chapterSource(NAME), at = source.indexOf('even an unseen query group is solvable by elimination'), then = source.indexOf('$0.252,0.500,0.749,1.000,1.000$'); assert(at > 0 && then > at); });
test('orders: the check answer', t => { const all = []; (function grow(head) { if (head.length === 5) return all.push(head); for (let v = 1; v <= 5; v++) if (!head.includes(v)) grow([...head, v]); })([]); assert.equal(all.filter(o => o[0] === 2 && o[3] === 5).length, 6); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /3 × 2 × 1 = 6 orders/); });
