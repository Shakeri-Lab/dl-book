#!/usr/bin/env node
// Test-only checks for the Chapter 5 two-path scene. Nothing here ships. The gradient of a
// is checked against finite differences of the loss, with one copy moved at a time.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'branch-blame', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The two are added, and the gradient of a is 0\.82/, anchors: ['branch-blame-playback-help'], wide: [713, 330], narrow: [330, 340]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const values = f => { const d = f.root.dataset, a = 1 / (1 + 2.718281828459045 ** -(Number(d.w) * Number(d.x) + Number(d.bias))); return {a, t: Number(d.target)}; };
const slope = (loss, at) => (loss(at + 1e-6) - loss(at - 1e-6)) / 2e-6;
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const parts = f => [0, 1].map(i => f.$(`[data-mark="part-${i}"]`)).filter(Boolean).length;

test('two paths: the inputs and the expression are the chapter\'s', t => {
  const f = fixture(t, NAME), d = f.root.dataset, source = chapterSource(NAME);
  assert(source.includes(`Value(${d.w}), Value(${Number(d.x).toFixed(1)}), Value(${d.bias})`) && source.includes(`loss = (a + (-${d.target})) * (a + (-${d.target}))`) && source.includes('self.grad += out.grad'));
});
test('two paths: the forward numbers are those of the chapter\'s neuron', t => {
  const f = fixture(t, NAME), {a, t: target} = values(f); f.load(); f.open(); f.seek(end(1));
  assert.equal(text(f, 'a'), a.toFixed(2)); assert.equal(text(f, 'loss'), ((a - target) ** 2).toFixed(2)); for (const i of [0, 1]) assert.equal(text(f, `copy-${i}`), `a − ${target} = ${(a - target).toFixed(2)}`);
});
test('two paths: each path carries the slope through its own copy, and they add up', t => {
  const f = fixture(t, NAME), {a, t: target} = values(f); f.load(); f.open();
  const upper = slope(v => (v - target) * (a - target), a), lower = slope(v => (a - target) * (v - target), a), both = slope(v => (v - target) ** 2, a);
  close(upper + lower, both, 1e-6);
  f.seek(end(2)); assert.equal(text(f, 'path-0'), upper.toFixed(2)); assert.equal(text(f, 'path-1'), undefined); assert.equal(parts(f), 1); close(Number(f.root.dataset.arrived), upper, 1e-6);
  f.seek(end(3)); assert.equal(text(f, 'path-1'), lower.toFixed(2)); assert.equal(parts(f), 2); assert.equal(text(f, 'total'), both.toFixed(2)); close(Number(f.root.dataset.arrived), both, 1e-6);
});
test('two paths: overwriting is shown once, at half the length', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const size = name => Number(f.$(`[data-mark="${name}"]`)?.getAttribute('width'));
  f.seek(end(4)); close(size('wrong'), size('part-0'), 1e-6); f.seek(end(5)); assert.equal(f.$('[data-mark="wrong"]'), null);
});
test('two paths: the sum leads to the gradient the chapter prints', t => {
  const f = fixture(t, NAME), {a, t: target} = values(f), d = f.root.dataset, scope = f.$('.mechanism-scope').textContent;
  close(2 * (a - target) * a * (1 - a) * Number(d.x), Number(d.printed), 5e-7); assert(chapterSource(NAME).includes(d.printed) || require('node:fs').readFileSync(require('node:path').join(__dirname, '..', '_freeze/chapters/part1/05-backpropagation/execute-results/html.json'), 'utf8').includes(d.printed));
  assert(scope.includes((a * (1 - a)).toFixed(4)) && scope.includes((2 * (a - target)).toFixed(4)) && scope.includes('0.3378'));
});
test('two paths: the check answer uses two different targets', t => {
  const f = fixture(t, NAME), {a} = values(f), answer = f.$('.mechanism-check p').textContent; assert(answer.startsWith((slope(v => (v - 0.3) * (v - 0.1), a)).toFixed(2)) && answer.includes(`${(a - 0.1).toFixed(2)} on the upper path and ${(a - 0.3).toFixed(2)} on the lower`));
});
