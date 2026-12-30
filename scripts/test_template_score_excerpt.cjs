#!/usr/bin/env node
// Test-only checks for the Chapter 1 dot-product scene. Nothing here ships. Scores are
// recomputed from coordinates, component by component.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'template-score', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /An x of length 4 at 60 degrees scores 3\.0/, anchors: ['template-score-playback-help'], wide: [713, 320], narrow: [330, 414]});
registerDialTests(NAME, {probe: 45, read: f => f.root.dataset.angle, keeps: 'the rows of the earlier angles stay for comparison'});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const turned = 0.7; // Both vectors are turned by the same amount: the score must not notice.
const dot = (w, x, degrees) => { const a = degrees * Math.PI / 180 + turned; return w * Math.cos(turned) * x * Math.cos(a) + w * Math.sin(turned) * x * Math.sin(a); };
const cases = f => { const d = f.root.dataset, x = Number(d.inputNorm); return [...numbers(d.angles).map(a => [x, a]), numbers(d.longInput)]; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent.replace('−', '-');

test('score: the panel illustrates the chapter\'s identity', t => {
  fixture(t, NAME); const source = chapterSource(NAME); assert(source.includes('a large dot product can mean strong alignment, large magnitude,\nor both.'));
});
test('score: the table keeps one case per step, each a dot product', t => {
  const f = fixture(t, NAME), w = Number(f.root.dataset.templateNorm); f.load(); f.open();
  cases(f).forEach(([x, a], i) => {
    f.seek(end(i + 1)); close(Number(f.root.dataset.score), dot(w, x, a), 1e-9); close(Number(text(f, `score-${i}`)), dot(w, x, a), 0.051); assert.equal(text(f, `score-${i + 1}`), undefined);
  });
});
test('score: the shadow is the length of x times the cosine, and it changes sides', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  const shadow = () => { const n = f.$('[data-mark="shadow"]'); return (Number(n.getAttribute('x2')) - Number(n.getAttribute('x1'))) / 56; };
  cases(f).forEach(([x, a], i) => { f.seek(end(i + 1)); close(shadow(), dot(1, x, a), 1e-3); });
  f.seek(end(2)); assert.equal(shadow(), 0); f.seek(end(3)); assert(shadow() < 0);
});
test('score: the longer input is a worse match with a higher score', t => {
  const f = fixture(t, NAME), w = Number(f.root.dataset.templateNorm), list = cases(f), [good, , , long] = list;
  assert(dot(w, ...long) > dot(w, ...good) && dot(1, 1, long[1]) < dot(1, 1, good[1]));
  assert.match(f.$('.mechanism-check p').textContent, new RegExp(`${dot(1, 1, good[1]).toFixed(2)} for the first case and ${dot(1, 1, long[1]).toFixed(2)} for the last`));
});
test('score: the reader\'s own angle gets its own row', t => {
  const f = fixture(t, NAME), knob = f.$('[data-dial] input'); f.load(); f.open(); f.seek(end(1)); knob.value = '45'; knob.dispatchEvent(new f.w.Event('input', {bubbles: true}));
  close(Number(text(f, 'mine')), dot(1.5, 2, 45), 0.051);
});
