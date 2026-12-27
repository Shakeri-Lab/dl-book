#!/usr/bin/env node
// Test-only checks for the Chapter 10 LSTM scene. Nothing here ships. The cell is evaluated
// here once per step, with the tanh written through exponentials.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'lstm-valves', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The output is 0, and the memory still holds 1\.0/, anchors: ['lstm-valves-playback-help'], wide: [713, 344], narrow: [330, 430]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const squash = v => (Math.exp(2 * v) - 1) / (Math.exp(2 * v) + 1);
const cell = (f, forget, input, output) => { const d = f.root.dataset, c = forget * Number(d.carry) + input * Number(d.candidate); return {c, h: output * squash(c)}; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const tall = (f, name) => Number(f.$(`[data-mark="${name}"]`)?.getAttribute('height'));

test('gates: the update is the chapter\'s, and the openings are declared examples', t => {
  const f = fixture(t, NAME), d = f.root.dataset, source = chapterSource(NAME), openings = numbers(d.openings);
  assert(source.includes('\\vect{c}_t &= \\vect{f}_t \\odot \\vect{c}_{t-1} \\;+\\; \\vect{i}_t \\odot \\tilde{\\vect{c}}_t') && source.includes('\\vect{h}_t &= \\vect{o}_t \\odot \\tanh(\\vect{c}_t).'));
  for (const name of ['forget', 'input', 'output']) assert(numbers(d[name]).every(v => openings.includes(v)));
  assert.match(f.$('.mechanism-boundary').textContent, /round examples/);
});
test('gates: memory and output follow the update equations at every step', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  for (const [step, forget, input, output] of [[1, 0.5, 0, 0], [2, 0.5, 1, 0], [3, 0.5, 1, 0.5], [4, 0.5, 1, 0], [5, 0.5, 1, 0]]) {
    f.seek(end(step)); const {c, h} = cell(f, forget, input, output); close(Number(f.root.dataset.memory), c, 1e-12); close(Number(f.root.dataset.output), h, 1e-12); close(tall(f, 'memory'), 56 * c, 1e-3);
    if (step >= 3) close(tall(f, 'output'), 56 * h, 1e-3);
  }
});
test('gates: closing the output gate empties the output and leaves the memory', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3)); const memory = tall(f, 'memory'); assert.equal(text(f, 'shown'), cell(f, 0.5, 1, 0.5).h.toFixed(2));
  for (let time = scene.beats[4]; time <= scene.duration; time += 0.5) { f.seek(time); assert.equal(tall(f, 'memory'), memory); }
  assert.equal(text(f, 'shown'), '0'); assert.equal(text(f, 'same'), 'unchanged');
});
test('gates: every gate states its opening from the step that uses it', t => {
  const f = fixture(t, NAME); f.load(); f.open(); const says = () => ['forget', 'input', 'output'].map(n => text(f, `gate-${n} gate`));
  f.seek(end(0)); assert.deepEqual(says(), [undefined, undefined, undefined]); f.seek(end(1)); assert.deepEqual(says(), ['half open', undefined, undefined]);
  f.seek(end(3)); assert.deepEqual(says(), ['half open', 'open', 'half open']); f.seek(end(4)); assert.deepEqual(says(), ['half open', 'open', 'closed']);
});
test('gates: the check answer opens the output gate fully', t => {
  const f = fixture(t, NAME); assert(f.$('.mechanism-check p').textContent.includes(`≈ ${cell(f, 0.5, 1, 1).h.toFixed(2)}`));
});
