#!/usr/bin/env node
// Test-only checks for the Chapter 10 LSTM scene. Nothing here ships. The cell is evaluated
// here once per step, with the tanh written through exponentials.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'lstm-valves', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The output is 0, and the memory still holds 1\.0/, anchors: ['lstm-valves-playback-help'], wide: [713, 380], narrow: [330, 380]});
registerDialTests(NAME, {probe: 0.8, read: f => f.root.dataset.open});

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
    f.seek(end(step)); const {c, h} = cell(f, forget, input, output); close(Number(f.root.dataset.memory), c, 1e-12); close(Number(f.root.dataset.output), h, 1e-12); close(tall(f, 'kept') + (step > 1 ? tall(f, 'added') : 0), 110 * c, 1e-3);
    assert.equal(text(f, 'memory'), c.toFixed(1)); if (step >= 3) { close(tall(f, 'output'), 110 * h, 1e-3); assert.equal(text(f, 'shown'), h ? h.toFixed(2) : '0'); }
  }
});
test('gates: the kept part and the added part stack up to the memory, one on the other', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); const box = name => { const n = f.$(`[data-mark="${name}"]`), at = key => Number(n.getAttribute(key)); return {x: at('x'), top: at('y'), bottom: at('y') + at('height')}; };
  const kept = box('kept'), added = box('added'), place = box('place'); close(added.bottom, kept.top, 1e-6); assert.equal(added.x, kept.x); close(added.top, place.top, 1e-6); close(kept.bottom, place.bottom, 1e-6);
});
test('gates: closing the output gate empties the output and leaves the memory', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3)); const memory = [tall(f, 'kept'), tall(f, 'added')]; assert.equal(text(f, 'shown'), cell(f, 0.5, 1, 0.5).h.toFixed(2)); assert.equal(text(f, 'same'), undefined);
  for (let time = scene.beats[4]; time <= scene.duration; time += 0.5) { f.seek(time); assert.deepEqual([tall(f, 'kept'), tall(f, 'added')], memory); } assert.equal(text(f, 'shown'), '0'); assert.equal(text(f, 'same'), 'memory: unchanged');
});
test('gates: every gate states its opening from the step that uses it', t => {
  const f = fixture(t, NAME); f.load(); f.open(); const says = () => ['forget', 'input', 'output'].map(n => text(f, `gate-${n} gate`));
  f.seek(end(0)); assert.deepEqual(says(), [undefined, undefined, undefined]); f.seek(end(1)); assert.deepEqual(says(), ['half open', undefined, undefined]); f.seek(end(2)); assert.deepEqual(says(), ['half open', 'open', undefined]);
  f.seek(end(3)); assert.deepEqual(says(), ['half open', 'open', 'half open']); f.seek(end(4)); assert.deepEqual(says(), ['half open', 'open', 'closed']);
});
test('gates: with the slider the output follows the opening and the memory never moves', t => {
  const f = fixture(t, NAME, {width: 713}), input = f.$('[data-dial] input'); f.load(); f.open(); let before = -1;
  for (const open of [0, 0.25, 0.5, 0.75, 1]) { input.value = String(open); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); const {c, h} = cell(f, 0.5, 1, open); close(Number(f.root.dataset.output), h, 1e-12); close(Number(f.root.dataset.memory), c, 1e-12); close(tall(f, 'kept') + tall(f, 'added'), 110 * c, 1e-3); assert(h > before); before = h; }
  assert.equal(text(f, 'shown'), '0.76'); assert.equal(text(f, 'gate-output gate'), 'open');
});
test('gates: the check answer opens the output gate fully', t => {
  const f = fixture(t, NAME); assert(f.$('.mechanism-check p').textContent.includes(`≈ ${cell(f, 0.5, 1, 1).h.toFixed(2)}`)); assert(f.$('.mechanism-transcript').textContent.includes(`tanh(1.0) = ${cell(f, 0.5, 1, 1).h.toFixed(2)}, which is ${cell(f, 0.5, 1, 0.5).h.toFixed(2)}`));
});
