#!/usr/bin/env node
// Test-only checks for the Chapter 5 activation-slope scene. Nothing here ships. Slopes are
// checked against finite differences and the product against the chapter's stated bound.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'derivative-gates', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /less than one millionth/, anchors: ['derivative-gates-playback-help'], wide: [713, 300], narrow: [330, 392]});
registerDialTests(NAME, {probe: -2.5, read: f => f.root.dataset.z, keeps: 'the value moves the point in the view of the current step'});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const sigmoid = z => (1 + Math.tanh(z / 2)) / 2;
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('slopes: the range of z and the bound are the chapter\'s', t => {
  const d = JSON.parse(fixture(t, NAME).root.dataset.fixture), source = chapterSource(NAME);
  assert(source.includes(`z = torch.linspace(${d.domain[0]}, ${d.domain[1]}, ${d.samples})`));
  assert(source.includes('After ten factors the bound is below one in a million.')); assert.equal(d.maxGates, 10);
  assert(0.25 ** d.maxGates < 1e-6 && 0.25 ** (d.maxGates - 1) > 1e-6);
});
test('slopes: the published slope is the derivative of the published output', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  for (let time = 0; time < scene.beats[3]; time += 0.4) {
    f.seek(time);
    const z = Number(f.root.dataset.z);
    close(Number(f.root.dataset.output), sigmoid(z), 1e-12);
    close(Number(f.root.dataset.slope), (sigmoid(z + 1e-5) - sigmoid(z - 1e-5)) / 2e-5, 1e-8);
  }
  f.seek(end(3)); assert.equal(Number(f.root.dataset.slope), 1); assert.equal(Number(f.root.dataset.output), 6);
});
test('slopes: the bars print what the captions say', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  f.seek(end(0)); assert.deepEqual([text(f, 'output'), text(f, 'slope')], ['0.5', '0.25']);
  f.seek(end(1)); assert.deepEqual([text(f, 'output'), text(f, 'slope')], ['0.998', '0.0025']); assert.equal(text(f, 'passed'), undefined);
  f.seek(end(2)); assert.equal(text(f, 'passed'), '0.0025');
  f.seek(end(3)); assert.deepEqual([text(f, 'output'), text(f, 'slope'), text(f, 'passed')], ['6', '1', '1']);
});
test('slopes: ten factors are multiplied one at a time, on one linear scale', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(scene.duration);
  for (const [row, slope] of [[0, 0.25], [1, 1]]) for (let k = 0; k <= 10; k++) {
    const bar = f.$(`[data-drawing] [data-mark="left-${row}-${k}"]`);
    close(Number(bar.dataset.amount), slope ** k, 1e-4); close(Number(bar.getAttribute('height')), 92 * slope ** k, 1e-3);
  }
  assert.equal(text(f, 'left-0-10'), 'under 0.000001'); assert.equal(text(f, 'left-1-10'), '1');
  close(Number(f.root.dataset.product), 0.25 ** 10, 1e-18);
});
