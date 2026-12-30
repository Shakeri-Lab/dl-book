#!/usr/bin/env node
// Test-only checks for the Chapter 14 multi-head scene. Nothing here ships. The
// readings are rebuilt as weighted sums of one-hot words.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'two-heads', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The mixture is half of dog and half of cat again/, anchors: ['two-heads-playback-help'], wide: [713, 318], narrow: [330, 318]});

const SENTENCES = ['the dog chased the cat', 'the cat chased the dog'], ONE = [[0, 0.5, 0, 0, 0.5]], TWO = [[0, 1, 0, 0, 0], [0, 0, 0, 0, 1]];
// What a set of heads reads: for each head the share of every word.
const read = (sentence, heads) => heads.map(w => { const sum = {}; sentence.split(' ').forEach((word, i) => { if (w[i]) sum[word] = (sum[word] || 0) + w[i]; }); return Object.entries(sum).sort().map(([k, v]) => `${v} ${k}`).join(' + '); }).join(' | ');
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('heads: the sentence, the reader and the pair are declared', t => {
  const d = fixture(t, NAME).root.dataset; assert.equal(d.words, SENTENCES[0]); assert.equal(d.words.split(' ')[Number(d.reader)], 'chased'); assert.deepEqual(d.pair.split(' ').map(i => d.words.split(' ')[i]), ['dog', 'cat']); assert(chapterSource(NAME).includes('forces a compromise among competing retrieval criteria'));
});
test('heads: one head reads the same mixture from both sentences, two heads read different things', () => {
  assert.equal(read(SENTENCES[0], ONE), read(SENTENCES[1], ONE)); assert.equal(read(SENTENCES[0], ONE), '0.5 cat + 0.5 dog'); assert.equal(read(SENTENCES[0], TWO), '1 dog | 1 cat'); assert.equal(read(SENTENCES[1], TWO), '1 cat | 1 dog');
});
test('heads: the rows show these readings, step by step', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(1)); assert.equal(text(f, 'said-0'), SENTENCES[0]); assert.equal(text(f, 'read-0'), '½ dog + ½ cat'); assert.equal(text(f, 'said-1'), undefined);
  f.seek(end(2)); assert.equal(text(f, 'said-1'), SENTENCES[1]); assert.equal(text(f, 'read-1'), text(f, 'read-0')); assert.equal(text(f, 'verdict'), 'same');
  f.seek(end(3)); assert.equal(text(f, 'said-0'), SENTENCES[1]); assert.deepEqual([0, 1].map(k => text(f, `read-0-${k}`)), ['cat', 'dog']); assert.equal(text(f, 'verdict'), undefined);
  for (const step of [4, 5]) { f.seek(end(step)); assert.equal(text(f, 'said-1'), SENTENCES[0]); assert.deepEqual([0, 1].map(k => text(f, `read-1-${k}`)), ['dog', 'cat']); assert.equal(text(f, 'verdict'), 'differ'); }
});
test('heads: the words above stand in the order of the sentence that is read', t => {
  const f = fixture(t, NAME, {width: 713}), shown = () => [0, 1, 2, 3, 4].map(i => { const n = f.$(`[data-mark="word-${i}"]`); return [Number(n.getAttribute('x')), n.nextElementSibling.textContent]; }).sort((a, b) => a[0] - b[0]).map(p => p[1]).join(' '); f.load(); f.open(); [0, 0, 1, 1, 0, 0].forEach((which, step) => { f.seek(end(step)); assert.equal(shown(), SENTENCES[which], `step ${step + 1}`); });
});
test('heads: the arcs carry half and half with one head, and one head each with two', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(2)); assert.deepEqual([text(f, 'arc-1'), text(f, 'arc-4')], ['50%', '50%']); f.seek(end(3)); assert.deepEqual([text(f, 'arc-1'), text(f, 'arc-4')], ['head 1', 'head 2']); assert.match(f.$('.mechanism-check p').textContent, new RegExp(`${512 / 8} numbers\\. .*= ${8 * 64} numbers`));
});
