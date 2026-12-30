#!/usr/bin/env node
// Test-only checks for the Chapter 1 weight-length scene. Nothing here ships. Angles are
// measured on the drawn vectors and compared with the arctangent of push over length.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'decay-angle', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /turns it by 16\.7°/, anchors: ['decay-angle-playback-help'], wide: [713, 290], narrow: [330, 250]});
registerDialTests(NAME, {probe: 3.3, read: f => f.root.dataset.length, keeps: 'the current step keeps its own label and outline'});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const declared = f => { const d = f.root.dataset, [short, long] = numbers(d.lengths); return {short, long, push: Number(d.nudge), factor: 1 - 2 * Number(d.eta) * Number(d.lambda)}; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const shaft = (f, name) => {
  const node = f.$(`[data-drawing] [data-mark="${name}"]`);
  const [x1, y1, , , x2, y2] = node.getAttribute('d').match(/-?[\d.]+/g).map(Number);
  return {along: x2 - x1, up: y1 - y2, angle: Math.atan2(y1 - y2, x2 - x1) * 180 / Math.PI};
};
const degrees = (push, length) => Math.asin(push / Math.hypot(push, length)) * 180 / Math.PI;

test('turn: the chapter states the relation and the shrink factor', t => {
  const d = declared(fixture(t, NAME));
  assert(chapterSource(NAME).includes('the same nudge rotates a larger\nvector less')); close(d.factor, 0.4, 1e-12);
});
for (const width of [713, 330]) test(`turn: the drawn vectors turn by the stated angles at ${width}px`, t => {
  const f = fixture(t, NAME, {width}), d = declared(f); f.load(); f.open();
  f.seek(end(0)); close(shaft(f, 'short').angle, 0, 1e-6); close(shaft(f, 'long').angle, 0, 1e-6);
  const cases = [[1, 'short', d.short], [2, 'long', d.long], [4, 'long', d.long * d.factor]];
  for (const [step, name, length] of cases) {
    f.seek(end(step)); close(shaft(f, name).angle, degrees(d.push, length), 0.6);
    assert.equal(text(f, `turn-${name}`), `${Math.round(degrees(d.push, length))}°`);
    assert(f.$('[data-caption]').textContent.includes(text(f, `turn-${name}`)));
  }
});
test('turn: both tips are pushed equally far, and decay changes the length only', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open();
  f.seek(end(2)); close(shaft(f, 'short').up, shaft(f, 'long').up, 0.5);
  f.seek(end(3)); close(shaft(f, 'long').angle, 0, 1e-6); close(Number(f.root.dataset.length), d.long * d.factor, 1e-9);
  assert.equal(text(f, 'length-long'), 'long weight, length 2');
});
test('turn: a dragged length redraws the long vector and its angle', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  const knob = f.$('[data-dial] input');
  for (const length of [1, 2.5, 4]) {
    knob.value = String(length); knob.dispatchEvent(new f.w.Event('input', {bubbles: true}));
    assert.equal(text(f, 'turn-long'), `${Math.round(degrees(d.push, length))}°`);
    assert.equal(f.$('[data-dial] output').textContent, `length ${length}, turns ${Math.round(degrees(d.push, length))}°`);
  }
});
