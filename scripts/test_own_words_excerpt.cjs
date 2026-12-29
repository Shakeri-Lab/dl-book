#!/usr/bin/env node
// Test-only checks for the Chapter 11 teacher-forcing scene. Nothing here ships. The
// recorded error is read from the chapter's stored output, never retyped.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'own-words', scene = entry(NAME);
const fs = require('node:fs'), path = require('node:path');
registerSceneSuite(NAME, {witness: /never practiced going on after its own mistakes/, anchors: ['own-words-playback-help'], wide: [713, 316], narrow: [330, 344]});

const recorded = () => { const file = path.resolve(__dirname, '../_freeze/chapters/part3/11-encoder-decoder/execute-results/html.json'); return [...JSON.parse(fs.readFileSync(file, 'utf8')).result.markdown.matchAll(/^\s+'([^']+)' -> '([^']+)'\s+\(truth ([^)]+)\)$/gm)].map(([, source, wrote, truth]) => ({source, wrote, truth})); };
const read = (f, lane) => [...f.root.querySelectorAll(`[data-drawing] text[data-value^="${lane}-"]`)].map(node => node.textContent).join('');
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('own words: the date and the answer are an error the chapter recorded', t => {
  const f = fixture(t, NAME), {truth, wrote} = f.root.dataset, list = recorded(); assert.equal(list.length, 3); const mine = list.find(e => e.truth === truth && e.wrote === wrote); assert(mine, 'the recorded error'); assert(f.$('.mechanism-intro').textContent.includes(mine.source));
  assert(chapterSource(NAME).includes('print(f"  {s!r} -> {g!r}   (truth {t})")'));
});
test('own words: in use the model reads exactly what it wrote, mistake included', t => {
  const f = fixture(t, NAME), {truth, wrote} = f.root.dataset, slip = [...truth].findIndex((c, i) => c !== wrote[i]); f.load(); f.open();
  f.seek(end(0)); assert.equal(read(f, 'use'), ''); f.seek(end(1)); assert.equal(read(f, 'use'), truth.slice(0, slip)); assert(!f.$('.ow-tile.is-wrong')); f.seek(end(2)); assert.equal(read(f, 'use'), wrote.slice(0, slip + 1)); assert.equal(f.root.querySelectorAll('.ow-tile.is-wrong').length, 1);
  for (const step of [3, 4, 5]) { f.seek(end(step)); assert.equal(read(f, 'use'), wrote); assert.equal(f.root.querySelectorAll('.ow-tile.is-wrong').length, [...truth].filter((c, i) => c !== wrote[i]).length); }
});
test('own words: in training every input is the true character, and the wrong guess is shown struck out', t => {
  const f = fixture(t, NAME), {truth, wrote} = f.root.dataset, slip = [...truth].findIndex((c, i) => c !== wrote[i]); f.load(); f.open(); f.seek(end(3)); assert.equal(read(f, 'train'), ''); f.seek(end(4)); assert.equal(read(f, 'train'), truth); assert.equal(f.root.dataset.inputs, truth);
  assert.equal(text(f, 'guess'), wrote[slip]); assert(f.$('.ow-cross')); assert(f.$('[data-caption]').textContent.endsWith(`the true ${truth[slip]}.`)); assert.match(f.$('.mechanism-scope').textContent, /assumed here/);
});
test('own words: the captions quote the two dates', t => {
  const f = fixture(t, NAME), {truth, wrote} = f.root.dataset; f.load(); f.open(); f.seek(end(3)); assert(f.$('[data-caption]').textContent.includes(`${wrote.slice(8)} instead of ${truth.slice(8)}`)); f.seek(end(2)); assert(f.$('[data-caption]').textContent.includes(`${wrote[6]} instead of ${truth[6]}`));
});
test('own words: the check uses another recorded error, whose only wrong character is the last', t => {
  const f = fixture(t, NAME), other = recorded().find(e => e.source === '03/21/1958'), wrong = [...other.truth].flatMap((c, i) => c !== other.wrote[i] ? [i] : []); assert.deepEqual(wrong, [other.truth.length - 1]); assert.equal(recorded()[0].source, other.source, 'the first error printed'); assert(f.$('.mechanism-check summary').textContent.includes(other.source)); assert.match(f.$('.mechanism-check p').textContent, /^None\./);
  assert.equal(recorded().filter(e => [...e.truth].findIndex((c, i) => c !== e.wrote[i]) === e.truth.length - 1).length, 2, 'two of the three, as the notes say');
});
