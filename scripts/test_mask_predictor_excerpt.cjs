#!/usr/bin/env node
// Test-only checks for the Chapter 18 response-mask scene. Nothing here ships. The claim is
// one of alignment: a slot is scored by the mask of the NEXT word.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'mask-predictor', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /one slot ahead of the prediction/, anchors: ['mask-predictor-playback-help'], wide: [713, 316], narrow: [330, 398]});

const declared = f => {
  const names = f.root.dataset.tokenLabels.split('|'), ids = numbers(f.root.dataset.tokensA);
  return {ids, words: ids.map(id => names[id]), mask: numbers(f.root.dataset.maskA)};
};
// The helper's own slices: targets are tokens[1:], and mask[1:] weights them.
const scoredSlots = ({mask}) => mask.slice(1).flatMap((bit, slot) => bit ? [slot] : []);
const marks = (f, name) => [...f.root.querySelectorAll(`[data-drawing] [data-mark^="${name}-"]`)].map(node => Number(node.dataset.mark.replace(`${name}-`, '')));
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;

test('mask predictor: tokens and mask are the audit\'s first sequence', t => {
  const d = declared(fixture(t, NAME)), source = chapterSource(NAME);
  assert(source.includes(`[${d.ids.join(', ')}],`));
  assert(source.includes(`[${d.mask.map(bit => bit ? 'True' : 'False').join(', ')}],`));
  assert(source.includes('return (next_token_logps * response_mask[:, 1:]).sum(dim=1)'));
  assert.deepEqual(scoredSlots(d), [2, 3, 4]);
});
test('mask predictor: the targets are the words moved one slot left, colors included', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open();
  f.seek(end(1)); assert.deepEqual(marks(f, 'target'), []);
  f.seek(end(2));
  const x = name => Number(f.$(`[data-drawing] [data-mark="${name}"]`).getAttribute('x'));
  for (let slot = 0; slot < d.words.length - 1; slot++) {
    assert.equal(x(`target-${slot}`), x(`read-${slot}`), 'a target stands under the slot that predicts it');
    assert.equal(f.$(`[data-mark="target-${slot}"]`).classList.contains('is-answer'), Boolean(d.mask[slot + 1]));
  }
  assert.equal(marks(f, 'target').includes(-1), false, 'the first word falls off the left end');
});
test('mask predictor: a slot is scored exactly when its target is in the answer', t => {
  const f = fixture(t, NAME), d = declared(f), slots = scoredSlots(d); f.load(); f.open();
  f.seek(end(2)); assert.deepEqual(marks(f, 'score'), []); assert.equal(f.root.dataset.scored, '');
  for (const step of [3, 4, 5, 6]) {
    f.seek(end(step));
    assert.deepEqual(marks(f, 'score'), slots); assert.equal(f.root.dataset.scored, slots.join(' '));
    assert.equal(f.root.querySelectorAll('[data-value^="gate-"]').length, d.words.length - 1 - slots.length);
  }
});
test('mask predictor: the boundary slot holds a prompt word and is scored for an answer word', t => {
  const f = fixture(t, NAME), d = declared(f), slot = d.mask.indexOf(1) - 1; f.load(); f.open();
  assert.equal(d.mask[slot], 0); assert(scoredSlots(d).includes(slot));
  f.seek(end(4)); const said = f.$('[data-caption]').textContent;
  assert(said.includes(d.words[slot]) && said.includes(d.words[slot + 1])); assert(f.$('.mp-focus'));
});
test('mask predictor: only unscored predictions change in the audit step', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  f.seek(end(5));
  assert.equal(f.root.querySelectorAll('.mp-changed').length, d.words.length - 1 - scoredSlots(d).length);
  assert.doesNotMatch(f.$('[data-drawing]').textContent, /\d\.\d/, 'no probability is invented');
});
