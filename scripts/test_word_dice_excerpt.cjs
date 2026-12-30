#!/usr/bin/env node
// Test-only checks for the Chapter 11 temperature scene. Nothing here ships. The
// chances are rebuilt as powers, and the picks from the edges of the summed chances.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'word-dice', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Of twenty tries, 18 give mat/, anchors: ['word-dice-playback-help'], wide: [713, 340], narrow: [330, 354]});
registerDialTests(NAME, {probe: 2.2, read: f => f.root.dataset.heat});

const stream = seed => { let a = seed >>> 0; return () => { a = (a + 1831565813) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; };
const at = (p, heat) => { const e = p.map(v => v ** (1 / heat)), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); };
const tally = (f, heat) => { const p = at(numbers(f.root.dataset.chances), heat), next = stream(Number(f.root.dataset.seed)), edges = p.map((_, i) => p.slice(0, i + 1).reduce((a, b) => a + b, 0)), out = [0, 0, 0, 0, 0]; for (let i = 0; i < 20; i++) { const u = next(); out[edges.filter((e, k) => k < 4 && e <= u).length]++; } return out; };
const balls = f => { const out = [0, 0, 0, 0, 0]; f.root.querySelectorAll('.wd-ball').forEach(n => { out[Math.floor((Number(n.getAttribute('cx')) - 12) / 138)]++; }); return out; }, percent = p => p < 0.005 ? '<1%' : `${Math.round(100 * p)}%`;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('temperature: the chances add up to 1, and the rule is the chapter\'s', t => {
  const p = numbers(fixture(t, NAME).root.dataset.chances); close(p.reduce((a, b) => a + b, 0), 1, 1e-12); assert(p.every((v, i) => !i || v < p[i - 1])); assert(chapterSource(NAME).includes('it divides each logit $z_i$ by $\\tau$ before the softmax'));
});
test('temperature: bars, numbers and balls follow the rule at every temperature', t => {
  const f = fixture(t, NAME, {width: 713}), p = numbers(f.root.dataset.chances); f.load(); f.open();
  for (const heat of [0.2, 0.3, 0.5, 1, 1.7, 3]) { drag(f, heat); const q = at(p, heat); q.forEach((v, i) => { close(Number(f.$(`[data-mark="bar-${i}"]`).getAttribute('height')), 144 * v, 0.02); assert.equal(text(f, `chance-${i}`), percent(v)); }); assert.deepEqual(balls(f), tally(f, heat), `picks at ${heat}`); assert(q.every((v, i) => !i || v <= q[i - 1]), 'the order stays'); }
});
test('temperature: the steps show 1, 0.3, 3 and 1 again, with the picks that the text names', t => {
  const f = fixture(t, NAME, {width: 713}), said = f.$('.mechanism-transcript').textContent; f.load(); f.open(); f.seek(end(0)); assert.equal(f.root.querySelectorAll('.wd-ball').length, 0);
  for (const [step, heat] of [[1, 1], [2, 0.3], [3, 3], [4, 1], [5, 1]]) { f.seek(end(step)); assert.equal(text(f, 'heat'), `temperature ${heat}`); assert.deepEqual(balls(f), tally(f, heat)); }
  assert.deepEqual(tally(f, 1), [11, 5, 2, 2, 0]); assert(said.includes('mat 11 times, sofa 5 times, and floor and roof 2 times each')); assert.equal(tally(f, 0.3)[0], 18); assert(tally(f, 3).every(n => n > 0)); const hot = at(numbers(f.root.dataset.chances), 3); assert(said.includes(`from ${percent(hot[0])} for mat to ${percent(hot[4])} for moon`)); assert(said.includes(`the likeliest word takes ${percent(at(numbers(f.root.dataset.chances), 0.3)[0])}`));
});
test('temperature: the check answer is the squared ratio', t => { const f = fixture(t, NAME), q = at(numbers(f.root.dataset.chances), 0.5); close(q[0] / q[1], 4, 1e-9); assert.match(f.$('.mechanism-check p').textContent, /^Four times/); });
