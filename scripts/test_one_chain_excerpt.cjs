#!/usr/bin/env node
// Test-only checks for the Chapter 5 one-chain scene. Nothing here ships. The gradient is
// checked against a central difference of the forward pass and the chapter's printed value.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {ROOT, entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'one-chain', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /0\.337801/, anchors: ['one-chain-playback-help'], wide: [713, 326], narrow: [330, 320]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const declared = f => { const d = f.root.dataset; return {w: Number(d.w), x: Number(d.x), b: Number(d.b), y: Number(d.y), nudge: Number(d.nudge)}; };
const squash = z => (1 + Math.tanh(z / 2)) / 2;
const loss = ({x, b, y}, w) => (squash(w * x + b) - y) ** 2;
const slope = (g, at, h = 1e-5) => (g(at + h) - g(at - h)) / (2 * h);
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const bar = (f, key) => f.$(`[data-drawing] [data-mark="rate-${key}"]`);

test('chain: the four numbers are the chapter\'s, and so is the printed gradient', t => {
  const d = declared(fixture(t, NAME)), source = chapterSource(NAME);
  assert(source.includes(`w, x, b = Value(${d.w}), Value(${d.x.toFixed(1)}), Value(${d.b})`) && source.includes(`(a + (-${d.y})) * (a + (-${d.y}))`));
  const frozen = fs.readFileSync(path.join(ROOT, '_freeze/chapters/part1/05-backpropagation/execute-results/html.json'), 'utf8');
  assert(frozen.includes('dL/dw = 0.337801')); close(slope(w => loss(d, w), d.w), 0.337801, 5e-7);
});
test('chain: the forward pass prints each value once it is known, and keeps it', t => {
  const f = fixture(t, NAME), d = declared(f), z = d.w * d.x + d.b; f.load(); f.open();
  f.seek(end(0)); assert.equal(text(f, 'kept-w'), String(d.w)); for (const key of ['z', 'a', 'L']) assert.equal(text(f, `kept-${key}`), undefined);
  for (const at of [end(1), end(3), scene.duration]) {
    f.seek(at);
    close(Number(text(f, 'kept-z')), z, 5e-4); close(Number(text(f, 'kept-a')), squash(z), 5e-4); close(Number(text(f, 'kept-L')), loss(d, d.w), 5e-4);
  }
});
test('chain: each bar is the measured rate of change of the loss for that value', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f), z = d.w * d.x + d.b; f.load(); f.open(); f.seek(scene.duration);
  const rate = {L: 1, a: slope(a => (a - d.y) ** 2, squash(z)), z: slope(v => (squash(v) - d.y) ** 2, z), w: slope(w => loss(d, w), d.w)};
  for (const [key, value] of Object.entries(rate)) {
    close(Number(bar(f, key).dataset.amount), value, 1e-6); close(Number(bar(f, key).getAttribute('height')), 104 * value, 0.02);
    close(Number(text(f, `rate-${key}`)), value, 5e-4);
  }
  close(Number(f.root.dataset.gradient), rate.w, 1e-8);
});
test('chain: the bars appear one link at a time, and each link multiplies the last', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  const shown = () => ['L', 'a', 'z', 'w'].filter(key => bar(f, key)).join('');
  for (const [step, bars] of [[1, ''], [2, 'La'], [3, 'Laz'], [4, 'Lazw']]) { f.seek(end(step)); assert.equal(shown(), bars); }
  f.seek(scene.duration);
  const amount = key => Number(bar(f, key).dataset.amount), times = key => Number(text(f, `slope-${key}`).replace('× ', ''));
  for (const [from, to] of [['L', 'a'], ['a', 'z'], ['z', 'w']]) close(amount(to) / amount(from), times(to), 6e-4);
});
test('chain: the test step prints the loss change of a real second forward pass', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open(); f.seek(end(5));
  const rise = loss(d, d.w + d.nudge) - loss(d, d.w);
  assert.equal(text(f, 'rise'), `+ ${rise.toFixed(4)}`); assert(f.$('[data-caption]').textContent.includes(rise.toFixed(4)));
  close(rise / d.nudge, slope(w => loss(d, w), d.w), 3e-4);
});
test('chain: the check answer is the slope for the bias', t => {
  const f = fixture(t, NAME), d = declared(f);
  const byBias = slope(b => loss({...d, b}, d.w), d.b);
  assert(f.$('.mechanism-check p').textContent.startsWith(byBias.toFixed(6))); close(2 * byBias, slope(w => loss(d, w), d.w), 1e-8);
});
