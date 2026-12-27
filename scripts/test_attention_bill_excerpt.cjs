#!/usr/bin/env node
// Test-only checks for the Chapter 16 patch-size scene. Nothing here ships. Tokens are
// counted from the drawn cuts and scores by counting ordered pairs.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'attention-bill', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /196 × 196 = 38,416 scores and holds sixteen of the old grids/, anchors: ['attention-bill-playback-help'], wide: [713, 320], narrow: [330, 520]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const pairs = n => { let count = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) count++; return count; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const count = value => Number(value.replace(/[^\d]/g, ''));
const cells = f => { const cuts = f.root.querySelectorAll('[data-drawing] .ab-cut').length; return cuts ? (cuts / 2 - 1) ** 2 : 0; };
const tiles = f => [...f.root.querySelectorAll('[data-drawing] [data-mark="tile"]')];

test('patches: the image, the two patch widths and the counts are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME);
  assert(source.includes(`$${d.imageWidth}\\times${d.imageHeight}$ image from $P=${d.patchStart}$ to $P=${d.patchEnd}$`));
  assert(source.includes('$49^2=2{,}401$ to $196^2=38{,}416$ entries'));
});
test('patches: the drawn grid holds as many cells as the label says', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  f.seek(end(0)); assert.equal(cells(f), 0);
  for (const [step, tokens] of [[1, 49], [2, 49], [3, 196], [5, 196]]) { f.seek(end(step)); assert.equal(cells(f), tokens); assert.equal(text(f, 'tokens'), `${tokens} tokens`); }
});
test('patches: the scores are all ordered pairs of tokens', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  f.seek(end(2)); assert.equal(count(text(f, 'scores')), pairs(49)); f.seek(end(5)); assert.equal(count(text(f, 'scores')), pairs(196));
});
test('patches: the new grid holds sixteen old ones of the same size', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  f.seek(end(3)); const old = tiles(f); assert.equal(old.length, 1); const size = Number(old[0].getAttribute('width'));
  let last = 1; for (const time of [23.4, 24, 25, 26, 27]) { f.seek(time); assert(tiles(f).length >= last); last = tiles(f).length; }
  f.seek(end(4)); assert.equal(tiles(f).length, pairs(196) / pairs(49));
  const seen = new Set(tiles(f).map(n => { assert.equal(Number(n.getAttribute('width')), size); return `${n.getAttribute('x')} ${n.getAttribute('y')}`; })); assert.equal(seen.size, 16);
  close(4 * size, 224, 1e-9);
});
test('patches: the check answer continues the pattern', t => {
  const answer = fixture(t, NAME).$('.mechanism-check p').textContent, tokens = (224 / 8) ** 2;
  assert.equal(tokens, 784); assert(answer.includes('784 tokens') && answer.includes(pairs(tokens).toLocaleString('en-US')));
});
