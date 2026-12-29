#!/usr/bin/env node
// Test-only checks for the Chapter 20 contrastive-pairs scene. Nothing here ships. The
// player moves the points by a hand-derived gradient; here the loss is written as the
// chapter's code computes it, and its slopes are finite differences.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'pair-pull', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /0 of 3 pictures are closest to their own caption/, anchors: ['pair-pull-playback-help'], wide: [713, 350], narrow: [330, 400]});

const declared = f => { const d = f.root.dataset, turn = v => v * Math.PI / 180; return {start: [...numbers(d.pictures), ...numbers(d.captions)].map(turn), tau: Number(d.temperature), rate: Number(d.rate), steps: Number(d.steps), mixed: numbers(d.mixed)}; };
const crossEntropy = (logits, labels) => logits.reduce((sum, row, i) => sum + Math.log(row.reduce((s, v) => s + Math.exp(v - row[labels[i]]), 0)), 0) / logits.length;
const loss = (angles, tau, mate) => { const u = angles.slice(0, 3).map(a => [Math.cos(a), Math.sin(a)]), v = mate.map(j => [Math.cos(angles[3 + j]), Math.sin(angles[3 + j])]), logits = u.map(x => v.map(y => (x[0] * y[0] + x[1] * y[1]) / tau)); return 0.5 * (crossEntropy(logits, [0, 1, 2]) + crossEntropy(logits[0].map((_, j) => logits.map(row => row[j])), [0, 1, 2])); };
const slopes = (angles, tau, mate, h = 1e-5) => angles.map((_, i) => { const at = d => angles.map((v, k) => k === i ? v + d : v); return (loss(at(h), tau, mate) - loss(at(-h), tau, mate)) / (2 * h); });
const run = ({start, tau, rate, steps}, mate) => { let at = start; for (let k = 0; k < steps; k++) { const g = slopes(at, tau, mate); at = at.map((v, i) => v - rate * g[i]); } return at; };
const nearest = (at, i) => { const s = [0, 1, 2].map(j => Math.cos(at[i] - at[3 + j])); return s.indexOf(Math.max(...s)); }, hits = at => [0, 1, 2].filter(i => nearest(at, i) === i).length;
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, RIGHT = [0, 1, 2];

test('pairs: training is the chapter\'s symmetric loss, minimized step by step', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME); f.load(); f.open();
  assert(source.includes('return 0.5 * (') && source.includes('+ F.cross_entropy(logits.T, labels)'));
  for (const [step, mate] of [[3, RIGHT], [4, d.mixed]]) { f.seek(end(step)); const drawn = JSON.parse(f.root.dataset.angles).flat(), expected = run(d, mate); drawn.forEach((v, i) => close(v, expected[i], 1e-4)); assert(loss(expected, d.tau, mate) < loss(d.start, d.tau, mate) / 20); }
});
test('pairs: the counts are right before training, after it, and after training with mixed-up pairs', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f), after = run(d, RIGHT), wrong = run(d, d.mixed); f.load(); f.open();
  assert.deepEqual([hits(d.start), hits(after), hits(wrong)], [1, 3, 0]);
  f.seek(end(0)); assert.equal(text(f, 'hits'), '1 of 3'); f.seek(end(3)); assert.equal(text(f, 'hits'), '3 of 3'); f.seek(end(4)); assert.equal(text(f, 'hits'), '0 of 3');
  f.seek(scene.duration); assert.deepEqual([text(f, 'hits-right'), text(f, 'hits-mixed')], ['3 of 3', '0 of 3']);
  assert(d.mixed.every((j, i) => j !== i), 'no picture keeps its caption in the mixed-up run'); [0, 1, 2].forEach(i => assert.equal(nearest(wrong, i), d.mixed[i], 'each picture meets the caption it was given'));
});
test('pairs: the comparison names the closest caption, and it is a wrong one', t => {
  const f = fixture(t, NAME, {width: 713}), {start} = declared(f); f.load(); f.open(); f.seek(end(1));
  const scores = [0, 1, 2].map(j => Math.cos(start[0] - start[3 + j]).toFixed(2).replace('-', '−')); assert.deepEqual([0, 1, 2].map(j => text(f, `score-${j}`)), scores);
  assert.equal(nearest(start, 0), 2); assert.match(f.$('[data-caption]').textContent, /A wrong one, c, is the closest/); for (const s of scores) assert(f.$('.mechanism-transcript').textContent.includes(s));
});
test('pairs: the arrows point where the first steps go: A and a together, c away from A', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f), g = slopes(d.start, d.tau, RIGHT); f.load(); f.open(); f.seek(end(2));
  const apart = (x, y) => Math.acos(Math.cos(x - y)), later = d.start.map((v, i) => v - 0.01 * g[i]);
  assert(apart(later[0], later[3]) < apart(d.start[0], d.start[3])); assert(apart(later[0], d.start[5]) > apart(d.start[0], d.start[5]) || apart(d.start[0], later[5]) > apart(d.start[0], d.start[5]));
  for (const [name, i] of [['A', 0], ['a', 3], ['c', 5]]) {
    const p = f.$(`[data-mark="move-${name}"]`).getAttribute('d').match(/-?[\d.]+/g).map(Number), angle = (x, y) => Math.atan2(176 - y, x - 214), turn = Math.sin(angle(p[4], p[5]) - angle(p[0], p[1]));
    assert.equal(Math.sign(turn), -Math.sign(g[i]), `${name} moves downhill`);
  }
});
test('pairs: a good caption from another pair is pushed away, as the check answer says', t => {
  // Picture A's own row of the loss, with caption c standing just ahead of A and then farther off.
  const f = fixture(t, NAME), d = declared(f), row = gap => crossEntropy([[d.start[3], d.start[4], d.start[0] + gap].map(v => Math.cos(d.start[0] - v) / d.tau)], [0]);
  [0.1, 0.4, 0.8, 1.6].reduce((near, far) => { assert(row(far) < row(near), 'the loss falls as c leaves A'); return far; }); assert.match(f.$('.mechanism-check p').textContent, /^No\. It pushes them apart/);
  assert(chapterSource(NAME).includes('false negatives'));
});
test('pairs: every mark stays on the circle, at both widths', t => {
  for (const [width, cx, cy, R, off] of [[713, 214, 176, 128, 17], [330, 165, 140, 100, 15]]) { const f = fixture(t, NAME, {width}); f.load(); f.open(); for (const time of [1, 24, 26, 32]) { f.seek(time); for (const [name, side] of [['A', 1], ['B', 1], ['C', 1], ['a', -1], ['b', -1], ['c', -1]]) { const n = f.$(`[data-drawing] [data-mark="${name}"]`), at = key => Number(n.getAttribute(key)), [x, y] = n.tagName === 'circle' ? [at('cx'), at('cy')] : [at('x') + at('width') / 2, at('y') + at('height') / 2]; close(Math.hypot(x - cx, y - cy), R + side * off, 0.05); } } }
});
