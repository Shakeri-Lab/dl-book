#!/usr/bin/env node
// Test-only checks for the Chapter 4 momentum scene. Nothing here ships. The velocity is
// rebuilt as an explicit fading sum over past gradients, not by the player's recursion.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'momentum-memory', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /3\.4 times the first one/, anchors: ['momentum-memory-playback-help'], wide: [713, 366], narrow: [330, 390]});

const declared = f => { const d = f.root.dataset; return {curve: numbers(d.curvature), start: numbers(d.start), eta: Number(d.rate), beta: Number(d.beta), steps: Number(d.steps)}; };
const run = ({curve, start, eta, steps}, beta) => {
  const path = [start], grads = [], sums = [];
  for (let t = 0; t < steps; t++) {
    grads.push(path[t].map((x, i) => curve[i] * x));
    sums.push([0, 1].map(i => grads.reduce((sum, g, s) => sum + beta ** (t - s) * g[i], 0)));
    path.push(path[t].map((x, i) => x - eta * sums[t][i]));
  }
  return {path, grads, sums};
};
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const spot = (f, mark) => { const node = f.$(`[data-drawing] [data-mark="${mark}"]`); return [Number(node.getAttribute('cx')), Number(node.getAttribute('cy'))]; };
// The drawing's own scale, from two marks whose places in the valley are known.
const scales = (f, d) => {
  const [x0, y0] = spot(f, 'is-plain-0'), [x1, y1] = spot(f, 'is-plain-1'), {path} = run(d, 0);
  return ([a, along]) => [x0 + (along - path[0][1]) * (x1 - x0) / (path[1][1] - path[0][1]), y0 + (a - path[0][0]) * (y1 - y0) / (path[1][0] - path[0][0])];
};

test('momentum: the recursion, the range of beta and the race\'s 0.9 are the chapter\'s', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME);
  assert(source.includes(`momentum=${d.beta}`)); assert(d.beta >= 0 && d.beta < 1);
  assert(source.includes('speed builds') && source.includes('they cancel'));
  const first = run(d, d.beta).grads[0]; assert.equal(first[0], first[1], 'both parts of the first gradient are equal');
});
test('momentum: both paths are drawn where the fading sums put them', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); f.seek(scene.duration); const place = scales(f, d);
  for (const [cls, beta] of [['is-plain', 0], ['is-heavy', d.beta]]) run(d, beta).path.forEach((at, k) => {
    const [x, y] = spot(f, `${cls}-${k}`), [ex, ey] = place(at); close(x, ex, 0.05); close(y, ey, 0.05);
  });
});
test('momentum: the arrow on the ball is minus the learning rate times the running sum', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f), {path, sums} = run(d, d.beta); f.load(); f.open(); f.seek(scene.duration); const place = scales(f, d);
  for (const [step, k] of [[2, 2], [3, 5]]) {
    f.seek(end(step)); assert.equal(Number(f.root.dataset.heavy), k);
    const p = numbers(f.$('[data-mark="next"]').getAttribute('d').replace(/[A-Za-z,]+/g, ' ').trim());
    const tail = place(path[k]), tip = place(path[k].map((x, i) => x - d.eta * sums[k][i]));
    close(p[0], tail[0], 0.05); close(p[1], tail[1], 0.05); close(p[4], tip[0], 0.05); close(p[5], tip[1], 0.05);
  }
  f.seek(scene.duration); assert(!f.$('[data-mark="next"]'));
});
test('momentum: the arrow is up while the ball waits, and the ball then travels along it', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let waited = 0, moved = 0;
  for (let time = scene.beats[2] + 0.5; time < scene.beats[4] - 1.2; time += 0.1) {
    f.seek(time); assert(f.$('[data-mark="next"]'), `an arrow at ${time.toFixed(1)}`);
    if (Number.isInteger(Number(f.root.dataset.heavy))) waited += 1; else moved += 1;
  }
  assert(waited > 20 && moved > 20, `${waited} waiting, ${moved} moving`);
});
test('momentum: across the valley the sum never exceeds one gradient; along it, it does by the stated factor', t => {
  const f = fixture(t, NAME), d = declared(f), {grads, sums} = run(d, d.beta), unit = grads[0][1];
  assert(sums.every(v => Math.abs(v[0]) <= unit + 1e-12));
  assert(grads.every(g => g[1] > 0), 'the along gradients agree');
  assert(grads.some((g, t) => t && Math.sign(g[0]) !== Math.sign(grads[t - 1][0])));
  const factor = Math.max(...sums.map(v => v[1])) / unit; assert(f.root.textContent.includes(`${factor.toFixed(1)} times the first one`));
});
test('momentum: both runs take the same number of equal-rate steps, and only one arrives', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f), plain = run(d, 0), heavy = run(d, d.beta); f.load(); f.open(); f.seek(scene.duration);
  assert.equal(f.root.querySelectorAll('[data-drawing] circle.is-plain').length, d.steps + 1);
  assert.equal(f.root.querySelectorAll('[data-drawing] circle.is-heavy').length, d.steps + 1);
  assert.equal(plain.path.at(-1)[1].toFixed(1), '6.6'); assert.equal(heavy.path.at(-1)[1].toFixed(1), '-0.7');
  assert(heavy.path.at(-2)[1] > 0, 'the bottom is reached between the seventh and the eighth step');
  assert.deepEqual([0, 1].map(i => f.$(`[data-value="left-${i}"]`).textContent), ['6.6', '0.7']);
  const width = cls => Number(f.$(`[data-mark="left-${cls}"]`).getAttribute('width'));
  close(width('is-heavy') / width('is-plain'), Math.abs(heavy.path.at(-1)[1]) / plain.path.at(-1)[1], 1e-3);
  assert.match(f.root.textContent, /distance left is 6\.6/); assert.match(f.root.textContent, /with 0\.7 left/); assert.match(f.root.textContent, /slightly past the bottom/);
});
test('momentum: a bar says after how many steps it was read, so that 2 steps are not compared with 8', t => {
  for (const width of [713, 330]) { const f = fixture(t, NAME, {width}); f.load(); f.open(); f.seek(end(2)); const text = f.$('[data-drawing]').textContent; assert(text.includes('after 8 steps') && text.includes('after 2 steps')); }
});
test('momentum: the check answer follows from the two geometric sums', t => {
  const f = fixture(t, NAME), answer = f.$('.mechanism-check p').textContent;
  assert(answer.includes(String(Math.round(10 / (1 - 0.95))))); assert(answer.includes(`±${(10 / 1.9).toFixed(1)}`)); assert(answer.includes((10 / 1.95).toFixed(1)));
  assert(answer.includes(`${Math.round((1 + 0.9) / (1 - 0.9))} times to ${Math.round((1 + 0.95) / (1 - 0.95))} times`));
});
