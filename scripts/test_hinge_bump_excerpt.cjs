#!/usr/bin/env node
// Test-only checks for the Chapter 3 bump scene. Nothing here ships. Slopes are measured by
// finite differences on the chapter's own expression.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'hinge-bump', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /At a factor of −2 the slopes are 1, −1 and 0/, anchors: ['hinge-bump-playback-help'], wide: [713, 330], narrow: [330, 300]});
registerDialTests(NAME, {probe: -1.5, read: f => f.root.dataset.factor, keeps: 'the current step keeps its own label and highlight'});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const relu = v => (v + Math.abs(v)) / 2, g = (x, c) => relu(x + 1.5) + c * relu(x - 0.5) + relu(x - 2.5), slope = (x, c) => (g(x + 1e-4, c) - g(x - 1e-4, c)) / 2e-4;
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent.replace('−', '-');
const slopes = f => [0, 1, 2].map(i => Number(text(f, `slope-${i}`)));

test('bump: the ramps, the factors and the range are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME), [a, b, c] = numbers(d.breaks), [low, high] = numbers(d.domain);
  assert(source.includes(`xs = torch.linspace(${low}, ${high}, 400)`) && source.includes(`torch.relu(xs + ${-a})`) && source.includes(`torch.relu(xs - ${b})`) && source.includes(`torch.relu(xs - ${c})`));
  assert(source.includes('bump = h1 - 2 * h2 + h3')); assert.deepEqual(numbers(d.coefs), [1, -2, 1]);
});
test('bump: the printed slopes are the slopes of the sum', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  for (const [step, c] of [[1, 1], [2, -1], [3, -2], [4, -2]]) { f.seek(end(step)); slopes(f).forEach((v, i) => close(v, slope([-0.5, 1.5, 4][i], c), 1e-6)); assert.equal(Number(f.root.dataset.factor), c); }
});
test('bump: only at -2 does the sum return to zero and stay', t => {
  const f = fixture(t, NAME), knob = f.$('[data-dial] input'); f.load(); f.open();
  for (let c = -3; c <= 1; c += 0.25) { knob.value = String(c); knob.dispatchEvent(new f.w.Event('input', {bubbles: true})); close(Number(f.root.dataset.right), g(5, c), 1e-9); assert.equal(Math.abs(g(5, c)) < 1e-12 && Math.abs(slope(4, c)) < 1e-9, c === -2); }
});
test('bump: the drawn sum passes through the values of the chapter\'s expression', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3));
  const points = f.$('[data-mark="sum"]').getAttribute('d').match(/-?[\d.]+/g).map(Number);
  for (let i = 0; i < points.length; i += 2) { const x = -3 + (points[i] - 40) / 640 * 8, y = 4.2 - (points[i + 1] - 48) / 240 * 5.5; close(y, g(x, -2), 0.01); }
  assert.equal(points.length, 10);
});
test('bump: the check answer doubles the bump', t => {
  const h = x => 2 * relu(x + 1.5) - 4 * relu(x - 0.5) + 2 * relu(x - 2.5); assert.equal(h(0.5), 4); assert.equal(h(5), 0); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^2, −4 and 2\..*top is at 4/);
});
