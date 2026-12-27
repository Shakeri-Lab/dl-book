#!/usr/bin/env node
// Test-only checks for the Chapter 13 padding-mask scene. Nothing here ships. The weights
// are recomputed pairwise, each one as 1 over the sum of the exponential score differences.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'mask-before-softmax', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The words hold 19% and 27% of the weight\. Padding holds 54%/, anchors: ['mask-before-softmax-playback-help'], wide: [713, 336], narrow: [330, 392]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const data = f => { const d = f.root.dataset, q = JSON.parse(d.query), real = JSON.parse(d.valid); return {real, scores: JSON.parse(d.keys).map(k => (k[0] * q[0] + k[1] * q[1] + k[2] * q[2] + k[3] * q[3]) / 2)}; };
const soft = scores => scores.map(s => s === -Infinity ? 0 : 1 / scores.reduce((sum, o) => sum + Math.exp(o - s), 0));
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const row = (f, name) => [0, 1, 2, 3].map(i => text(f, `${name}-${i}`));
const number = value => Number(value.replace('−', '-').replace('%', ''));

test('padding: the vectors belong to the chapter\'s seeded audit and the mask rule is its rule', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), {real} = data(f);
  assert(source.includes(`mask_gen = torch.Generator().manual_seed(${f.root.dataset.sourceSeed})`));
  assert(source.includes('scores.masked_fill(~key_is_valid[:, None, :], -torch.inf)'));
  assert(source.includes('[True, True, False, False]') && JSON.stringify(real) === '[true,true,false,false]');
});
test('padding: the four scores are the scaled dot products', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(0));
  row(f, 'score').forEach((shown, i) => close(number(shown), data(f).scores[i], 0.0051));
  f.seek(end(1)); assert.deepEqual(row(f, 'score').slice(2), ['0', '0']);
});
test('padding: a score of 0 gives padding more than half of the weight', t => {
  const f = fixture(t, NAME), {scores, real} = data(f), want = soft(scores.map((s, i) => real[i] ? s : 0)); f.load(); f.open();
  f.seek(end(2)); assert.deepEqual(row(f, 'power').slice(2), ['1', '1']); row(f, 'power').forEach((v, i) => close(number(v), Math.exp(real[i] ? scores[i] : 0), 0.0051));
  f.seek(end(3)); row(f, 'share').forEach((v, i) => close(number(v), 100 * want[i], 0.51));
  close(Number(f.root.dataset.padding), want[2] + want[3], 1e-12); assert(want[2] + want[3] > 0.5);
  assert(f.$('[data-caption]').textContent.includes(`${Math.round(100 * (want[2] + want[3]))}% of the weight`));
});
test('padding: minus infinity gives padding exactly nothing, and the words share all of it', t => {
  const f = fixture(t, NAME), {scores, real} = data(f), want = soft(scores.map((s, i) => real[i] ? s : -Infinity)); f.load(); f.open();
  f.seek(end(5)); assert.deepEqual(row(f, 'score').slice(2), ['−∞', '−∞']); assert.equal(Number(f.root.dataset.padding), 0);
  assert.deepEqual(row(f, 'share').slice(2), ['0%', '0%']); row(f, 'share').forEach((v, i) => close(number(v), 100 * want[i], 0.51)); close(want[0] + want[1], 1, 1e-12);
});
test('padding: bars in one row share one scale', t => {
  const f = fixture(t, NAME, {width: 713}), {scores, real} = data(f); f.load(); f.open(); f.seek(end(3));
  for (const [name, values] of [['power', scores.map((s, i) => Math.exp(real[i] ? s : 0))], ['share', soft(scores.map((s, i) => real[i] ? s : 0))]]) {
    const ratio = values.map((v, i) => Number(f.$(`[data-mark="${name}-${i}"]`).getAttribute('height')) / v);
    ratio.forEach(r => close(r, ratio[0], 0.05));
  }
});
test('padding: the check answer is recomputed with one slot masked', t => {
  const f = fixture(t, NAME), {scores} = data(f), total = Math.exp(scores[0]) + Math.exp(scores[1]) + 1;
  close(total, 2.72, 0.005); close(1 / total, 0.37, 0.005); assert.match(f.$('.mechanism-check p').textContent, /About 0\.37.*total of 2\.72/s);
});
