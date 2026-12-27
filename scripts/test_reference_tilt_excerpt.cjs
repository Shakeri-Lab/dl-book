#!/usr/bin/env node
// Test-only checks for the Chapter 18 reference-tilt scene. Nothing here ships. The policy is
// checked by its optimality: no small move of probability improves reward minus penalty.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'reference-tilt', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /average reward went from 0\.70 to 2\.56/, anchors: ['reference-tilt-playback-help'], wide: [713, 330], narrow: [330, 432]});
registerDialTests(NAME, {probe: 2, read: f => f.root.dataset.beta});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const data = f => ({ref: numbers(f.root.dataset.reference), r: numbers(f.root.dataset.rewards)});
const tuned = (f, beta) => { const {ref, r} = data(f), z = ref.map((p, i) => Math.log(p) + r[i] / beta), top = Math.max(...z), sum = z.reduce((s, v) => s + Math.exp(v - top), 0); return z.map(v => Math.exp(v - top) / sum); };
const mean = (p, r) => p.reduce((s, v, i) => s + v * r[i], 0), kl = (p, q) => p.reduce((s, v, i) => s + v * Math.log(v / q[i]), 0);
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const shown = f => [0, 1, 2, 3].map(i => Number(text(f, `new-${i}`).replace('%', '')));

test('tilt: the probabilities, rewards and settings are the chapter\'s', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), {ref, r} = data(f), list = v => v.map(x => Number.isInteger(x) ? x.toFixed(1) : String(x)).join(', ');
  assert(source.includes(`reference = torch.tensor([${list(ref)}])`) && source.includes(`reward = torch.tensor([${list(r)}])`));
  assert(source.includes(`shown_betas = [${list(numbers(f.root.dataset.witnessBetas))}]`));
});
test('tilt: the bars show the policy at every setting', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  for (const [step, beta] of [[1, 4], [2, 1], [3, 0.5], [5, 0.5]]) { f.seek(end(step)); assert.equal(text(f, 'beta'), `β = ${beta.toFixed(2)}`); shown(f).forEach((v, i) => close(v, 100 * tuned(f, beta)[i], 0.501)); }
});
test('tilt: the policy is the best trade between reward and penalty', t => {
  const f = fixture(t, NAME), {ref, r} = data(f);
  for (const beta of [4, 1, 0.5]) {
    const p = tuned(f, beta), worth = q => mean(q, r) - beta * kl(q, ref);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) { const q = [...p]; q[i] += 0.003; q[j] -= 0.003; assert(worth(q) < worth(p)); }
  }
});
test('tilt: a smaller penalty always raises the reward and the distance', t => {
  const f = fixture(t, NAME), {ref, r} = data(f); let before = [0, 0];
  for (const beta of [4, 3, 2, 1, 0.75, 0.5, 0.25]) { const p = tuned(f, beta), now = [mean(p, r), kl(p, ref)]; assert(now[0] > before[0] && now[1] > before[1]); before = now; }
  f.load(); f.open(); f.seek(end(4)); const p = tuned(f, 0.5);
  close(Number(text(f, 'reward')), mean(p, r), 0.0051); close(Number(text(f, 'drift')), kl(p, ref), 0.0051); close(mean(ref, r), 0.7, 1e-12);
});
test('tilt: the meters appear with their step or with the reader\'s own setting', t => {
  const f = fixture(t, NAME), knob = f.$('[data-dial] input'); f.load(); f.open(); f.seek(end(2)); assert.equal(text(f, 'reward'), undefined);
  knob.value = '0.25'; knob.dispatchEvent(new f.w.Event('input', {bubbles: true})); close(Number(text(f, 'reward')), mean(tuned(f, 0.25), data(f).r), 0.0051);
  assert(Number(f.$('[data-mark="drift"]').getAttribute('width')) <= 310);
});
test('tilt: the check answer is the limit of the formula', t => {
  const f = fixture(t, NAME), {ref, r} = data(f), p = tuned(f, 0.02).map(v => Math.max(v, 1e-300));
  close(p[3], 1, 1e-9); close(kl(p, ref), -Math.log(0.05), 1e-6); close(mean(p, r), 3, 1e-9); assert.match(f.$('.mechanism-check p').textContent, /−ln 0\.05 ≈ 3\.0/);
});
