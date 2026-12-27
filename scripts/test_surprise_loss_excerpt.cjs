#!/usr/bin/env node
// Test-only checks for the Chapter 2 cross-entropy scene. Nothing here ships. Losses are
// integrated from the slope -1/p, so no logarithm is shared with the player.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'surprise-loss', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Every halving adds 0\.6931/, anchors: ['surprise-loss-playback-help'], wide: [713, 330], narrow: [330, 330]});
registerDialTests(NAME, {probe: 0.35, read: f => f.root.dataset.belief});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const loss = p => { const n = 4000, h = (1 - p) / n; let sum = 0; for (let i = 0; i < n; i++) { const a = p + i * h; sum += h / 6 * (1 / a + 4 / (a + h / 2) + 1 / (a + h)); } return sum; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const stops = f => [...numbers(f.root.dataset.drops), ...numbers(f.root.dataset.halved)];

test('loss: the formula is the chapter\'s, with the label set to 1', t => {
  assert(chapterSource(NAME).includes('y \\log \\hat{p}')); assert.equal(fixture(t, NAME).root.dataset.label, '1');
});
test('loss: the point stops at every declared belief with the right loss', t => {
  const f = fixture(t, NAME), list = stops(f); f.load(); f.open();
  for (const [step, i] of [[0, 0], [1, 1], [2, 2], [3, 5], [4, 5]]) {
    f.seek(end(step)); close(Number(f.root.dataset.belief), list[i], 1e-6); close(Number(f.root.dataset.loss), loss(list[i]), 1e-5);
    assert(text(f, 'reading').endsWith(`loss ${loss(list[i]).toFixed(2)}`));
  }
});
test('loss: the printed rises are the differences, and the halvings are equal', t => {
  const f = fixture(t, NAME, {width: 713}), list = stops(f); f.load(); f.open(); f.seek(scene.duration);
  const rises = list.slice(1).map((p, i) => loss(p) - loss(list[i]));
  rises.forEach((rise, i) => {
    assert(text(f, `rise-${i}`).startsWith(`+${rise.toFixed(2)}`));
    const bar = f.$(`[data-mark="rise-${i}"]`), drawn = Number(bar.getAttribute('y1')) - Number(bar.getAttribute('y2'));
    close(drawn / 50, rise, 0.04);
  });
  for (const i of [2, 3, 4]) { close(rises[i], rises[2], 1e-6); close(list[i + 1] / list[i], 0.5, 1e-12); }
  close(list[0] - list[1], list[1] - list[2], 1e-12); assert(rises[1] / rises[0] > 2.5 && rises[1] / rises[0] < 3);
});
test('loss: a dragged belief shows its own reading and hides the staircase', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(scene.duration);
  const knob = f.$('[data-dial] input');
  for (const p of [0.02, 0.35, 0.8]) {
    knob.value = String(p); knob.dispatchEvent(new f.w.Event('input', {bubbles: true}));
    assert.equal(text(f, 'reading'), `belief ${p}, loss ${loss(p).toFixed(2)}`); assert.equal(text(f, 'rise-0'), undefined);
  }
});
test('loss: the check answer adds up', t => {
  const answer = fixture(t, NAME).$('.mechanism-check p').textContent;
  for (const value of [2 * loss(0.5), loss(0.9), loss(0.1), loss(0.9) + loss(0.1)]) assert(answer.includes(value.toFixed(4)));
});
