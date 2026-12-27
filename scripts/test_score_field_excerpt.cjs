#!/usr/bin/env node
// Test-only checks for the Chapter 19 score scene. Nothing here ships. The score is checked
// against a finite difference of the log density, which uses neither pulls nor weights.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'score-field', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The score at −1 is −1\.77/, anchors: ['score-field-playback-help'], wide: [713, 356], narrow: [330, 372]});

const declared = f => ({means: numbers(f.root.dataset.means), priors: numbers(f.root.dataset.priors), sigma: Number(f.root.dataset.scale)});
const logDensity = ({means, priors, sigma}, x) => {
  const logs = means.map((mu, j) => Math.log(priors[j]) - ((x - mu) / sigma) ** 2 / 2), top = Math.max(...logs);
  return top + Math.log(logs.reduce((sum, l) => sum + Math.exp(l - top), 0));
};
const slope = (d, x, h = 1e-5) => (logDensity(d, x + h) - logDensity(d, x - h)) / (2 * h);
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;

test('score: the mixture is the chapter\'s', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME);
  assert(source.includes(`score_means = np.array([${d.means.map(v => v.toFixed(1)).join(', ')}])`));
  assert(source.includes(`score_scale = ${d.sigma}`) && source.includes(`score_prior = np.array([${d.priors.join(', ')}])`));
  assert.equal(f.root.dataset.domain, '-5 5');
});
test('score: the arrow is the slope of the log density at every position', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  for (let time = 0; time <= scene.duration; time += 0.31) {
    f.seek(time);
    const x = Number(f.root.dataset.x), parts = JSON.parse(f.root.dataset.parts), weights = JSON.parse(f.root.dataset.weights);
    close(Number(f.root.dataset.score), slope(d, x), 1e-6);
    close(parts[0] + parts[1], Number(f.root.dataset.score), 1e-12); close(weights[0] + weights[1], 1, 1e-12);
  }
});
test('score: the numbers on the picture are the raw pulls, then the weighted ones, then their sum', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  f.seek(end(1)); assert.deepEqual([text(f, 'pull-0'), text(f, 'pull-1')], ['−1.78', '+5.33']); assert.equal(text(f, 'score'), undefined);
  f.seek(end(2)); assert.deepEqual([text(f, 'pull-0'), text(f, 'pull-1')], ['−1.78', '0']);
  assert.match(text(f, 'weight-0'), /99\.9%/); assert.match(text(f, 'weight-1'), /0\.1%/);
  f.seek(end(3)); assert.equal(text(f, 'score'), '−1.77');
  f.seek(end(4)); assert.equal(Number(f.root.dataset.x), 0); assert.equal(text(f, 'score'), '0');
  assert.deepEqual([text(f, 'pull-0'), text(f, 'pull-1')], ['−1.78', '+1.78']);
  f.seek(end(5)); assert.equal(text(f, 'score'), '+1.77');
});
test('score: in the last step every arrow points toward higher density, and the middle has none', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); f.seek(scene.duration);
  const arrows = [...f.root.querySelectorAll('[data-drawing] [data-mark^="field-"]')].filter(node => node.tagName === 'path');
  assert(arrows.length >= 16); assert(f.$('[data-mark="field-zero"]'));
  for (const arrow of arrows) {
    const x = Number(arrow.dataset.mark.slice(6)), [, from, tip] = /^M([\d.]+) [\d.]+L[\d.]+ [\d.]+M([\d.]+)/.exec(arrow.getAttribute('d')).map(Number);
    assert.equal(Math.sign(tip - from), Math.sign(slope(d, x)), `arrow at ${x}`);
  }
  close(slope(d, 0), 0, 1e-8);
});
test('score: the question is asked before any arrow is drawn', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(0));
  assert(!f.$('.sf-pull') && !f.$('.sf-score'));
});
