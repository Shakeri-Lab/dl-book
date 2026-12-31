#!/usr/bin/env node
// Test-only checks for the Chapter 9 BatchNorm scene. Nothing here ships. Averages and
// spreads are recomputed from pairwise differences.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'batch-ruler', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /so the same 2 lies one spread below: the output is −1/, anchors: ['batch-ruler-playback-help'], wide: [713, 330], narrow: [330, 440]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const norm = (x, batch) => { const mean = batch.reduce((a, b) => a + b, 0) / batch.length; let s = 0; for (const a of batch) for (const b of batch) s += (a - b) ** 2; return (x - mean) / Math.sqrt(s / (2 * batch.length ** 2)); };
const data = f => { const d = f.root.dataset; return {x: Number(d.garment), a: numbers(d.first), b: numbers(d.second), run: numbers(d.running)}; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const value = shown => Number(shown.replace('−', '-').replace('+', '').split('→ ').pop());

test('batch: the rule and the two modes are the chapter\'s', t => { fixture(t, NAME); const source = chapterSource(NAME); assert(source.includes('\\hat{x} = \\frac{x - \\mu_{\\text{batch}}}{\\sqrt{\\sigma^2_{\\text{batch}} + \\epsilon}},') && source.includes('time, the models here use stored running averages collected during training, including')); });
test('batch: the same value gives +1 in one batch and -1 in the other', t => {
  const f = fixture(t, NAME), {x, a, b} = data(f); f.load(); f.open();
  f.seek(end(1)); close(value(text(f, 'output')), norm(x, [x, ...a]), 1e-9); assert.equal(text(f, 'output'), '+1');
  f.seek(end(2)); close(value(text(f, 'output')), norm(x, [x, ...b]), 1e-9); assert.equal(text(f, 'output'), '−1');
});
test('batch: evaluation ignores the batch', t => {
  const f = fixture(t, NAME), {x, run} = data(f), want = (x - run[0]) / Math.sqrt(run[1]); f.load(); f.open();
  for (const time of [scene.beats[3] + 3.3, scene.beats[3] + 5, end(3), end(4)]) { f.seek(time); assert.equal(text(f, 'mode'), 'evaluation'); close(Number(f.root.dataset.output), want, 1e-9); close(Number(f.root.dataset.mean), run[0], 1e-9); }
  f.seek(end(4)); assert.deepEqual([2, 3].map(i => value(text(f, `row-${i}`))), [want, want]);
});
test('batch: your image never moves, the others do', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const at = n => Number(f.$(`[data-mark="${n}"]`).getAttribute('cx')); f.seek(end(1)); const home = at('mine'), other = at('other-0');
  f.seek(end(2)); assert.equal(at('mine'), home); assert(at('other-0') > other + 50); assert(Number(f.$('[data-mark="mean"]').dataset.x) > data(f).x);
});
test('batch: the table collects the four cases in the order they are shown', t => {
  const f = fixture(t, NAME); f.load(); f.open(); const rows = () => [0, 1, 2, 3].map(i => text(f, `row-${i}`)).filter(Boolean).length; for (const [step, n] of [[0, 0], [1, 1], [2, 2], [3, 4], [4, 4]]) { f.seek(end(step)); assert.equal(rows(), n); }
});
test('batch: the check answer doubles the whole batch', t => { const f = fixture(t, NAME), {x, a} = data(f); close(norm(2 * x, [x, ...a].map(v => 2 * v)), 1, 1e-12); assert.match(f.$('.mechanism-check p').textContent, /^Still \+1\./); });
test('batch: the formula of the mode on screen is marked', t => { const f = fixture(t, NAME), on = cls => f.$('[data-formula]').classList.contains(cls); f.load(); f.open(); for (const [step, batch, stored] of [[1, true, false], [2, true, false], [3, false, true], [4, false, false]]) { f.seek((scene.beats[step + 1] ?? scene.duration) - 0.01); assert.equal(on('br-batch'), batch); assert.equal(on('br-stored'), stored); } });
