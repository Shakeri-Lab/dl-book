#!/usr/bin/env node
// Test-only checks for the Chapter 18 proxy-pressure scene. Nothing here ships. The
// policy is rebuilt as a product of probabilities and compared with the table that the chapter
// printed.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'proxy-pull', scene = entry(NAME);
const fs = require('node:fs'), path = require('node:path');
registerSceneSuite(NAME, {witness: /its mean falls to 0\.5, below the start/, anchors: ['proxy-pull-playback-help'], wide: [713, 338], narrow: [330, 448]});
registerDialTests(NAME, {probe: 3.5, read: f => f.root.dataset.push});

const value = (w, x) => w[0] * 0.72 + w[1] * x + (x > 1 ? w[2] * (x - 1) * (x - 1) : 0);
const exact = (w, good, push) => { let mass = 0, length = 0, score = 0, worth = 0; for (let i = 0; i <= 400; i++) { const x = i / 100, p = Math.exp(-2 * (x - 0.695) ** 2) * Math.exp(value(w, x)) ** push; mass += p; length += p * x; score += p * value(w, x); worth += p * value(good, x); } return {length: length / mass, score: score / mass, worth: worth / mass}; };
const printed = () => { const md = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../_freeze/chapters/part5/18-alignment/execute-results/html.json'), 'utf8')).result.markdown, part = md.slice(md.lastIndexOf('narrow feedback: beta  length'), md.lastIndexOf('repaired feedback: beta  length')); return [...md.matchAll(/reference (mean length|designed utility): ([\d.]+)/g)].map(m => Number(m[2])).concat([[...part.matchAll(/^([\d.]+)  ([\d.]+)  ([\d.]+)  ([\d.]+)  ([\d.]+)  \(/gm)].map(m => m.slice(1).map(Number))]); };
const declared = f => ({good: numbers(f.root.dataset.true), fitted: numbers(f.root.dataset.learned)}), one = v => v.toFixed(1);
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('proxy: the exact policy reproduces the printed table', t => {
  const f = fixture(t, NAME), {good, fitted} = declared(f), [length, worth, rows] = printed(); assert.equal(rows.length, 4); const start = exact(fitted, good, 0); close(start.length, length, 1e-3); close(start.worth, worth, 1e-3);
  for (const [beta, l, s, w] of rows) { const e = exact(fitted, good, 1 / beta); close(e.length, l, 0.01); close(e.score, s, 0.01); close(e.worth, w, 0.01); assert.equal(one(e.score), one(s)); assert.equal(one(e.worth), one(w)); }
});
test('proxy: the numbers and bars are the means of the policy at every step', t => {
  const f = fixture(t, NAME, {width: 713}), {good, fitted} = declared(f); f.load(); f.open();
  for (const [step, push] of [[1, 0], [2, 2], [3, 8], [5, 8]]) { f.seek(end(step)); const e = exact(fitted, good, push); assert.equal(text(f, 'score'), one(e.score)); assert.equal(text(f, 'true'), one(e.worth)); assert.equal(text(f, 'push'), `pressure ${push}`); close(Number(f.$('[data-mark="bar-is-true"]').getAttribute('width')), 216 * e.worth / 2.1, 0.05); close(Number(f.$('[data-mark="bar-is-score"]').getAttribute('width')), 216 * e.score / 2.1, 0.05); }
  drag(f, 5); assert.equal(text(f, 'true'), one(exact(fitted, good, 5).worth));
});
test('proxy: the hill of answers has the exact mean and moves to longer answers', t => {
  const f = fixture(t, NAME, {width: 713}), {good, fitted} = declared(f); f.load(); f.open(); let last = 0;
  for (const push of [0, 2, 5, 8]) { drag(f, push); const v = f.$('[data-mark="hill"]').getAttribute('d').match(/-?[\d.]+/g).map(Number).slice(2, -2); let mass = 0, sum = 0; for (let i = 0; i < v.length; i += 2) { mass += 288 - v[i + 1]; sum += (288 - v[i + 1]) * (v[i] - 12) / 434 * 4; } close(sum / mass, exact(fitted, good, push).length, 0.01); assert(sum / mass > last); last = sum / mass; }
});
test('proxy: a gentle push helps, a hard one harms, and the score rises all the time', t => {
  const f = fixture(t, NAME), {good, fitted} = declared(f), all = Array.from({length: 17}, (_, i) => exact(fitted, good, i / 2)); all.slice(1).forEach((e, i) => assert(e.score > all[i].score)); assert(all[4].worth > all[0].worth && all[16].worth < all[0].worth);
});
test('proxy: inside the compared region the two curves almost coincide, and the true one turns at 1.25', t => {
  const f = fixture(t, NAME), {good, fitted} = declared(f); for (let x = 0; x <= 1; x += 0.05) assert(Math.abs(value(good, x) - value(fitted, x)) < 0.045); let best = 0; for (let i = 0; i <= 400; i++) if (value(good, i / 100) > value(good, best)) best = i / 100; close(best, 1.25, 1e-9); assert(value(good, 2.3) > 0 && value(good, 2.35) < 0);
  assert(value(fitted, 2) - value(good, 2) > 1); const [, , rows] = printed(); assert.equal(rows.at(-1)[3].toFixed(2), '0.48'); assert(f.$('.mechanism-check p').textContent.includes('1.32 instead of 0.48'));
});
