#!/usr/bin/env node
// Test-only checks for the Chapter 19 score scene. Nothing here ships. The score is checked
// against a finite difference of the log density, which uses neither pulls nor weights.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'score-field', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /the score is negative: −1\.77/, anchors: ['score-field-playback-help'], wide: [713, 328], narrow: [330, 310]});
registerDialTests(NAME, {probe: 3.5, read: f => f.root.dataset.x});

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
test('score: the published score is the slope of the log density at every moment', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  for (let time = 0; time <= scene.duration; time += 0.31) { f.seek(time); close(Number(f.root.dataset.score), slope(d, Number(f.root.dataset.x)), 1e-6); }
});
test('score: at each stop the arrow points uphill with a length in proportion to the slope', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f), stops = numbers(f.root.dataset.stops); f.load(); f.open();
  const length = step => { f.seek(end(step)); const p = f.$('[data-mark="score"]').getAttribute('d').match(/-?[\d.]+/g).map(Number); return p[4] - p[0]; };
  const slopes = stops.map(x => slope(d, x)), first = length(1), second = length(2);
  assert(first < 0 && second > 0); close(second / first, slopes[1] / slopes[0], 1e-2);
  for (const [step, i] of [[1, 0], [2, 1]]) { f.seek(end(step)); assert.equal(text(f, 'score').replace('−', '-').replace(/score |\+/g, ''), slopes[i].toFixed(1)); }
  for (const step of [3, 4]) { f.seek(end(step)); assert(f.$('[data-mark="zero"]') && !f.$('[data-mark="score"]')); assert.equal(text(f, 'score'), 'score 0'); }
  assert(Math.abs(slopes[2]) < 1e-4 && Math.abs(slopes[3]) < 1e-9);
  for (const said of ['−1.77', '+2.67']) assert(slopes.some(v => v.toFixed(2) === said.replace('−', '-').replace('+', ''))); assert.match(f.root.textContent, /stronger: \+2\.67/);
});
test('score: in the valley the two pulls are equal, opposite, and as strong as the text says', t => {
  const f = fixture(t, NAME, {width: 713}), {means, sigma} = declared(f); f.load(); f.open(); f.seek(end(4));
  const pull = j => { const p = f.$(`[data-mark="pull-${j}"]`).getAttribute('d').match(/-?[\d.]+/g).map(Number); return p[4] - p[0]; };
  close(pull(0), -pull(1), 1e-6); assert(pull(0) < 0);
  assert.equal((means[1] / sigma ** 2 / 2).toFixed(2), '1.78'); assert.match(f.root.textContent, /−1\.78 and the right one with \+1\.78/);
});
test('score: the question is asked before the answer is on the page, slider included', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(0));
  assert(!f.$('[data-mark="score"]') && !f.$('[data-value="score"]')); assert.equal(f.$('[data-dial] output').textContent, 'x = −1');
});
for (const width of [713, 330]) test(`score: the last step's arrows all point uphill and vanish at the tops and in the valley at ${width}px`, t => {
  const f = fixture(t, NAME, {width}), d = declared(f); f.load(); f.open(); f.seek(scene.duration);
  const marks = [...f.root.querySelectorAll('[data-drawing] [data-mark^="field-"]')], zeros = [];
  assert(marks.length >= 9);
  for (const node of marks) {
    const x = Number(node.dataset.mark.slice(6).replace('−', '-')), truth = slope(d, x);
    if (node.tagName === 'circle') { zeros.push(x); assert(Math.abs(truth) < 1e-3); continue; }
    const p = node.getAttribute('d').match(/-?[\d.]+/g).map(Number); assert.equal(Math.sign(p[4] - p[0]), Math.sign(truth), `at ${x}`);
  }
  assert.deepEqual(zeros, [-2, 0, 2]);
});
test('score: with the slider the arrow shows the score at the chosen point', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); const input = f.$('[data-dial] input');
  for (const x of [-4.6, -0.4, 1.3, 4.8]) {
    input.value = String(x); input.dispatchEvent(new f.w.Event('input', {bubbles: true}));
    assert(!f.$('[data-drawing]').textContent.includes('?'), 'the question mark leaves with the first answer');
    close(Number(f.root.dataset.x), x, 1e-9); close(Number(f.root.dataset.score), slope(d, x), 1e-5);
    assert.equal(Number(text(f, 'score').replace('−', '-').replace('score ', '')).toFixed(1), slope(d, x).toFixed(1));
  }
});
