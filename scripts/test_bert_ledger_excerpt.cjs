#!/usr/bin/env node
// Test-only checks for the Chapter 15 masked-words scene. Nothing here ships. The claim is
// Boolean: what is graded follows the selector alone, whatever was done to the input.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'bert-ledger', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /decides what is graded/, anchors: ['bert-playback-help'], wide: [713, 268], narrow: [330, 356]});

const declared = f => { const d = f.root.dataset; return {tokens: d.tokens.split(' '), eligible: numbers(d.eligible), selected: numbers(d.selected), masked: numbers(d.maskSites), random: numbers(d.randomSites), swap: d.randomReplacement}; };
const marks = (f, name) => [...f.root.querySelectorAll(`[data-drawing] rect[data-mark^="${name}-"], [data-drawing] circle[data-mark^="${name}-"]`)].map(node => Number(node.dataset.mark.split('-')[1])).sort((a, b) => a - b);
const words = (f, name) => [...f.root.querySelectorAll(`[data-drawing] [data-value^="${name}-"]`)].map(node => node.textContent);
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;

test('BERT: the panel declares the chapter\'s tokens and Boolean rows', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME).replace(/\s+/g, ' '), row = at => d.tokens.map((_, i) => at.includes(i) ? 'True' : 'False').join(', ');
  assert(source.includes(`selected = np.array( [${row(d.selected)}] )`)); assert(source.includes(`mask_sites = np.array( [${row(d.masked)}] )`)); assert(source.includes(`random_sites = np.array( [${row(d.random)}] )`));
  assert(source.includes('eligible = np.array([False] + [True] * 8 + [False] * 3)')); assert.deepEqual(d.eligible, [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const token of d.tokens) assert(source.includes(`"${token}"`)); assert.equal(d.tokens.length, 12);
  for (const site of [...d.masked, ...d.random]) assert(d.selected.includes(site), 'only chosen positions change');
  assert(d.selected.every(i => d.eligible.includes(i)) && d.eligible.every(i => !/^\[/.test(d.tokens[i])), 'the eight eligible positions are the eight words');
});
test('BERT: the input changes only at the hidden and swapped words, and never before its step', t => {
  const f = fixture(t, NAME), d = declared(f), sentence = d.eligible.map(i => d.tokens[i]); f.load(); f.open();
  for (const step of [0, 1]) { f.seek(end(step)); assert.deepEqual(words(f, 'input'), sentence); }
  const changed = d.eligible.map(i => d.masked.includes(i) ? '[MASK]' : d.random.includes(i) ? d.swap : d.tokens[i]);
  for (const step of [2, 3, 4, 5]) { f.seek(end(step)); assert.deepEqual(words(f, 'input'), changed); } assert.deepEqual(JSON.parse(f.root.dataset.reads), changed);
});
test('BERT: the answers keep the original words of exactly the chosen positions', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open(); f.seek(end(0)); assert.deepEqual(marks(f, 'key'), []);
  for (const step of [1, 2, 3, 4, 5]) { f.seek(end(step)); assert.deepEqual(marks(f, 'key'), d.selected); assert.deepEqual(words(f, 'key'), d.selected.map(i => d.tokens[i])); }
});
test('BERT: every word gets a guess, and only the chosen ones are graded', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  f.seek(end(2)); assert.deepEqual(marks(f, 'guess'), []); f.seek(end(3)); assert.deepEqual(marks(f, 'guess'), d.eligible); assert.deepEqual(marks(f, 'graded'), []);
  for (const step of [4, 5]) { f.seek(end(step)); assert.deepEqual(marks(f, 'graded'), d.selected); assert.deepEqual(marks(f, 'guess'), d.eligible.filter(i => !d.selected.includes(i))); } assert.equal(f.root.dataset.graded, d.selected.join(' '));
});
test('BERT: the word asked about is chosen, unchanged and graded, and an equal word nobody chose is not', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open(); const kept = d.selected.filter(i => !d.masked.includes(i) && !d.random.includes(i)); assert.equal(kept.length, 1);
  for (const step of [0, 2, 4]) { f.seek(end(step)); assert(f.$('[data-caption]').textContent.includes(`“${d.tokens[kept[0]]}”`)); }
  f.seek(end(0)); assert.equal(f.$('.is-asked').dataset.mark, `input-${kept[0]}`); f.seek(end(4)); assert(marks(f, 'graded').includes(kept[0])); assert(marks(f, 'guess').includes(d.tokens.indexOf(d.swap)));
});
test('BERT: the picture invents no model output: no probability or loss value is printed', t => {
  const f = fixture(t, NAME); f.load(); f.open(); for (const beat of scene.beats) { f.seek(beat + 1); assert.doesNotMatch(f.$('[data-drawing]').textContent, /\d\.\d|%/); }
});
