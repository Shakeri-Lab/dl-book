#!/usr/bin/env node
// Test-only checks for the Appendix E standard-error scene. Nothing here ships. The
// spread is recomputed from all pairs of runs, which needs no mean.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'runs-and-mean', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The spread is 2\.1, and the doubt about the mean is 0\.26/, anchors: ['runs-and-mean-playback-help'], wide: [713, 338], narrow: [330, 332]});
registerDialTests(NAME, {probe: 30, read: f => f.root.dataset.runs});

const draw = (seed, mean, sd, n) => { let a = seed >>> 0; const next = () => { a = (a + 1831565813) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; return Array.from({length: n}, () => { const u = next(), v = next(); return mean + sd * Math.sqrt(-2 * Math.log(1 - u)) * Math.cos(2 * Math.PI * v); }); };
const spread = v => { let sum = 0; for (let i = 0; i < v.length; i++) for (let j = 0; j < i; j++) sum += (v[i] - v[j]) ** 2; return Math.sqrt(sum / (v.length * (v.length - 1))); }, two = v => v.toFixed(v < 0.995 ? 2 : 1);
const all = f => { const d = f.root.dataset, [mean, sd] = numbers(d.law); return draw(Number(d.seed), mean, sd, 64); }, half = (f, name) => { const n = f.$(`[data-mark="bar-${name}"]`); return (Number(n.getAttribute('x2')) - Number(n.getAttribute('x1'))) / 2 / 673 * 12; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('runs: both bars are the two formulas, for every number of runs', t => {
  const f = fixture(t, NAME, {width: 713}), runs = all(f); assert(chapterSource(NAME).includes('often estimated as $s/\\sqrt K$')); f.load(); f.open();
  for (const k of [2, 3, 4, 9, 16, 33, 64]) { drag(f, k); const s = spread(runs.slice(0, k)); close(half(f, 'sd'), s, 1e-3); close(half(f, 'se'), s / Math.sqrt(k), 1e-3); assert.equal(text(f, 'sd'), `one run ± ${two(s)}`); assert.equal(text(f, 'se'), `the mean ± ${two(s / Math.sqrt(k))}`); assert.equal(f.root.querySelectorAll('.rm-run').length, k); const x = Number(f.$('[data-mark="center-se"]').getAttribute('cx')); close(74 + (x - 20) / 673 * 12, runs.slice(0, k).reduce((a, b) => a + b, 0) / k, 1e-3); }
});
test('runs: every dot stands at its accuracy, rounded to 0.4 points, and no two share a place', t => {
  const f = fixture(t, NAME, {width: 713}), runs = all(f); f.load(); f.open(); f.seek(end(5)); const dots = runs.map((_, i) => f.$(`[data-mark="run-${i}"]`)), places = new Set(dots.map(n => `${n.getAttribute('cx')},${n.getAttribute('cy')}`)); assert.equal(places.size, 64); dots.forEach((n, i) => { const x = 74 + (Number(n.getAttribute('cx')) - 20) / 673 * 12; assert(Math.abs(x - runs[i]) <= 0.2002, `run ${i}`); assert(Number(n.getAttribute('cy')) > 40); });
});
test('runs: the steps show 4, 16 and 64 runs; the spread stays and the doubt shrinks', t => {
  const f = fixture(t, NAME, {width: 713}), runs = all(f), sd = [4, 16, 64].map(k => spread(runs.slice(0, k))), se = sd.map((s, i) => s / Math.sqrt([4, 16, 64][i])); assert(sd.every(s => Math.abs(s - 2) < 0.1)); close(se[1] / se[0], 0.5, 0.04); close(se[2] / se[1], 0.5, 0.04); f.load(); f.open();
  for (const [step, i] of [[2, 0], [3, 1], [4, 2]]) { f.seek(end(step)); assert.equal(text(f, 'runs'), `${[4, 16, 64][i]} runs`); assert.equal(text(f, 'sd'), `one run ± ${two(sd[i])}`); assert.equal(text(f, 'se'), `the mean ± ${two(se[i])}`); } const said = f.$('.mechanism-transcript').textContent; for (const v of [...sd, ...se]) assert(said.includes(two(v)), two(v));
});
test('runs: the check answer is one hundred', t => { assert.equal(Math.round((2 / 0.2) ** 2), 100); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^One hundred/); });
