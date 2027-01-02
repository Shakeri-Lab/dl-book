#!/usr/bin/env node
// Test-only checks for the Chapter 15 scene on three pretraining families. Nothing here ships. What may be
// read is taken from the visibility matrices that the chapter draws.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'three-readers', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /GPT guesses the next word from the 3 words before it/, anchors: ['three-readers-playback-help'], wide: [713, 326], narrow: [330, 396]});
registerDialTests(NAME, {probe: 2, read: f => f.root.dataset.word});

const WORDS = ['the', 'old', 'boat', 'sank', 'very', 'fast'], N = 6, ones = (r, c) => Array.from({length: r}, () => Array(c).fill(1)), lower = n => Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => j <= i ? 1 : 0));
// BERT: a full matrix, and the word itself is replaced by a mask. GPT: the guess for word i is made at
// position i - 1, which sees everything up to itself. T5: a full matrix over the rest and a causal one over the piece.
const reads = [i => ones(N, N)[i].map((v, j) => j === i ? 0 : v), i => i === 0 ? Array(N).fill(0) : lower(N)[i - 1], i => { const first = i - i % 2, rest = WORDS.map((_, j) => j).filter(j => j < first || j > first + 1), row = Array(N).fill(0); ones(2, rest.length)[i % 2].forEach((v, n) => { row[rest[n]] = v; }); if (i > first) lower(2)[i - first - 1].forEach((v, n) => { row[first + n] = v; }); return row; }], total = r => r.reduce((a, b) => a + b, 0);
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`), kind = (f, k, j) => mark(f, `${k}-${j + 1}`).getAttribute('class');

test('readers: the table of the chapter', () => { const source = chapterSource(NAME); assert(source.includes('| Causal prefix | Predict the next token |')); });
test('readers: what may be read for every word', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let i = 0; i < N; i++) { drag(f, i + 1); reads.forEach((row, k) => { const r = row(i); WORDS.forEach((_, j) => { const cls = kind(f, k, j); assert.equal(/is-(read|written)/.test(cls), r[j] === 1, `${k} ${i} ${j} ${cls}`); assert.equal(/is-guess/.test(cls), i === j); }); assert.equal(print(f, `reads-${k}`), `reads ${total(r)}`); }); assert.deepEqual([f.root.dataset.bert, f.root.dataset.gpt, f.root.dataset.t5].map(Number), reads.map(r => total(r(i)))); } });
test('readers: no model ever reads the word that it guesses', () => { reads.forEach(row => { for (let i = 0; i < N; i++) assert.equal(row(i)[i], 0); }); });
test('readers: the rows light up one after the other', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); [0, 1, 2, 3].forEach(index => { f.seek(end(index)); [0, 1, 2].forEach(k => assert.equal(/is-read/.test(WORDS.map((_, j) => kind(f, k, j)).join(' ')), k < index, `${index} ${k}`)); }); });
test('readers: graded guesses', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); const marks = k => WORDS.map((_, j) => mark(f, `grade-${k}-${j + 1}`) ? 1 : 0); assert.deepEqual(marks(0), [0, 0, 0, 1, 0, 0]); assert.deepEqual(marks(1), [1, 1, 1, 1, 1, 1]); assert.deepEqual(marks(2), [0, 0, 1, 1, 0, 0]); [0, 1, 2].forEach(k => assert.equal(print(f, `graded-${k}`), `graded: ${total(marks(k))}`)); });
test('readers: the bracket spans the two words of the missing piece', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const w of [1, 4, 5]) { drag(f, w); const first = (w - 1) - (w - 1) % 2, [, a, , b] = mark(f, 'piece').getAttribute('d').match(/M([-\d.]+) ([-\d.]+)v6h([-\d.]+)/); close(Number(a), 118 + 98 * first, 1e-6); close(Number(b), 2 * 98 - 5, 1e-6); } });
test('readers: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent; assert.deepEqual(reads.map(r => total(r(3))), [5, 3, 5]); for (const said of ['here 5 other words', 'from the 3 words before it', 'the remaining 4 words on both sides', 'each of the 6 words']) assert(text.includes(said), said); });
test('readers: the check answer', t => { assert.deepEqual([total(lower(10)[4]), 10 - 1], [5, 9]); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^GPT may read the 5 words before it\. BERT may read all 9 others\./); });
