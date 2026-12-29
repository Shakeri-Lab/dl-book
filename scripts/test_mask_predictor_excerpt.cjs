#!/usr/bin/env node
// Test-only checks for the Chapter 18 response-mask scene. Nothing here ships. The claim is
// one of alignment: a slot is scored by the mask of the NEXT word.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'mask-predictor', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /lands on, one word ahead/, anchors: ['mask-predictor-playback-help'], wide: [713, 256], narrow: [330, 366]});

const declared = f => {
  const names = f.root.dataset.tokenLabels.split('|'), ids = numbers(f.root.dataset.tokensA);
  return {ids, words: ids.map(id => names[id]), mask: numbers(f.root.dataset.maskA)};
};
// The helper's own slices: targets are tokens[1:], and mask[1:] weights them.
const scoredSlots = ({mask}) => mask.slice(1).flatMap((bit, slot) => bit ? [slot] : []);
const marks = (f, name) => [...f.root.querySelectorAll(`[data-drawing] [data-mark^="${name}-"]`)].map(node => Number(node.dataset.mark.replace(`${name}-`, '')));
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, points = node => node.getAttribute('d').match(/-?[\d.]+/g).map(Number);
const verdicts = f => [...f.root.querySelectorAll('[data-drawing] [data-value^="verdict-"]')].map(node => node.textContent);

test('mask predictor: tokens and mask are the audit\'s first sequence', t => {
  const d = declared(fixture(t, NAME)), source = chapterSource(NAME);
  assert(source.includes(`[${d.ids.join(', ')}],`)); assert(source.includes(`[${d.mask.map(bit => bit ? 'True' : 'False').join(', ')}],`));
  assert(source.includes('return (next_token_logps * response_mask[:, 1:]).sum(dim=1)')); assert.deepEqual(scoredSlots(d), [2, 3, 4]);
});
test('mask predictor: every hop starts at its word and lands on the next one', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); f.seek(end(0)); assert.deepEqual(marks(f, 'hop'), []); f.seek(end(1)); assert.deepEqual(marks(f, 'hop'), d.words.slice(1).map((_, i) => i));
  const box = i => { const n = f.$(`[data-mark="word-${i}"]`), x = Number(n.getAttribute('x')); return [x, x + Number(n.getAttribute('width')), Number(n.getAttribute('y'))]; };
  for (const i of marks(f, 'hop')) { const from = points(f.$(`[data-mark="hop-${i}"]`)), tip = points(f.$(`[data-mark="tip-${i}"]`)), [a, b, top] = box(i), [c, e] = box(i + 1); assert(from[0] > a && from[0] < b, `hop ${i} leaves its word`); assert(tip[4] > c && tip[4] < e, `hop ${i} lands on the next word`); assert(tip[5] < top && top - tip[5] < 12); }
});
test('mask predictor: a hop is graded exactly when its landing word is in the answer', t => {
  const f = fixture(t, NAME), d = declared(f), slots = scoredSlots(d); f.load(); f.open(); f.seek(end(1)); assert.deepEqual(marks(f, 'graded'), []); assert.equal(f.root.dataset.scored, '');
  for (const step of [2, 3, 4, 5]) { f.seek(end(step)); assert.deepEqual(marks(f, 'graded'), slots); assert.equal(f.root.dataset.scored, slots.join(' ')); assert.deepEqual(verdicts(f), d.words.slice(1).map((_, i) => slots.includes(i) ? 'graded' : step === 4 ? 'changed' : 'not graded')); }
});
test('mask predictor: the hop over the border leaves a prompt word and is graded for an answer word', t => {
  const f = fixture(t, NAME), d = declared(f), slot = d.mask.indexOf(1) - 1; f.load(); f.open(); assert.equal(d.mask[slot], 0); assert(scoredSlots(d).includes(slot));
  f.seek(end(0)); assert.equal(f.$('.is-asked').dataset.mark, `word-${slot}`); f.seek(end(3)); const said = f.$('[data-caption]').textContent; assert(said.includes(`“${d.words[slot]}”`) && said.includes(`“${d.words[slot + 1]}”`)); assert.equal(f.$('.is-star').dataset.mark, `hop-${slot}`);
});
test('mask predictor: only ungraded guesses change in the test step, and no probability is invented', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open(); const shapes = () => marks(f, 'hop').map(i => f.$(`[data-mark="hop-${i}"]`).getAttribute('d')); f.seek(end(3)); const before = shapes(); f.seek(end(4)); const after = shapes();
  assert.deepEqual(after.flatMap((d2, i) => d2 === before[i] ? [i] : []), scoredSlots(d)); assert.equal(f.$('[data-value="score"]').textContent, 'score: unchanged'); assert.doesNotMatch(f.$('[data-drawing]').textContent, /\d\.\d/);
  assert(chapterSource(NAME).includes('inactive_predictors = ~response_mask[:, 1:]'));
});
test('mask predictor: the second sequence of the audit has four graded guesses, as the notes say', t => {
  const f = fixture(t, NAME); assert(chapterSource(NAME).includes('[False, False, True, True, True, True, False],')); assert.equal(scoredSlots({mask: [0, 0, 1, 1, 1, 1, 0]}).length, 4); assert.match(f.$('.mechanism-scope').textContent, /four guesses are graded/);
});
