#!/usr/bin/env node
// Test-only checks for the Chapter 16 budget scene. Nothing here ships. The
// lowest point is found by a search and compared with the numbers that the chapter printed.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'one-budget', scene = entry(NAME);
const fs = require('node:fs'), path = require('node:path');
registerSceneSuite(NAME, {witness: /smallest near 32 billion weights and 3 trillion tokens/, anchors: ['one-budget-playback-help'], wide: [713, 338], narrow: [330, 392]});
registerDialTests(NAME, {probe: 2.1, read: f => f.root.dataset.at});

const C = 5.76e23, tokens = n => C / 6 / n, model = n => 406.4 * Math.exp(-0.34 * Math.log(n)), reading = n => 410.7 * Math.exp(-0.28 * Math.log(tokens(n))), both = n => model(n) + reading(n);
const lowest = () => { let a = 4e9, b = 5e11; for (let i = 0; i < 200; i++) { const p = a * (b / a) ** 0.382, q = a * (b / a) ** 0.618; if (both(p) < both(q)) b = q; else a = p; } return Math.sqrt(a * b); };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('budget: the constants and the budget are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME); assert.deepEqual(numbers(d.fit), [1.69, 406.4, 410.7, 0.34, 0.28]); assert.equal(Number(d.budget), C); assert(source.includes('E_inf, A_fit, B_fit = 1.69, 406.4, 410.7')); assert(source.includes('C_budget = 5.76e23'));
});
test('budget: the lowest point is the one the chapter printed', () => {
  const md = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../_freeze/chapters/part4/16-vit-scaling/execute-results/html.json'), 'utf8')).result.markdown, [, n, d] = md.match(/joint-fit minimum: N=([\d.]+)B, D=([\d.]+)T/); close(lowest() / 1e9, Number(n), 0.01); close(tokens(lowest()) / 1e12, Number(d), 0.002);
});
test('budget: areas, marker and numbers follow the two errors for every model', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const at of [0.61, 1, 1.5, 1.85, 2.45, 2.69]) { drag(f, at); const n = 10 ** at * 1e9, dot = f.$('[data-mark="now"]'); close(Number(dot.getAttribute('cy')), 268 - 640 * both(n), 0.02); close(Number(dot.getAttribute('cx')), 14 + 462 * Math.log(n / 4e9) / Math.log(125), 0.02); assert.equal(text(f, 'error'), both(n).toFixed(3)); assert.equal(text(f, 'tokens'), `${Number((tokens(n) / 1e12).toPrecision(2))} trillion tokens`); }
  const line = f.$('[data-mark="sum"]').getAttribute('d').match(/-?[\d.]+/g).map(Number); for (let i = 0; i < line.length; i += 2) close(line[i + 1], 268 - 640 * both(4e9 * 125 ** ((line[i] - 14) / 462)), 0.15);
});
test('budget: the steps show a model that is too small, one with too little text, and the lowest point', t => {
  const f = fixture(t, NAME, {width: 713}), height = name => Number(f.$(`[data-mark="${name}"]`).getAttribute('height')); f.load(); f.open(); f.seek(end(1)); close(height('model-small'), 640 * model(4e9), 0.02); assert(height('model-small') > 2 * height('text-small')); f.seek(end(2)); close(height('text-big'), 640 * reading(280e9), 0.02); assert(height('text-big') > 2 * height('model-big')); f.seek(end(3)); close(Number(f.root.dataset.weights), lowest() / 1e9, 1e-3); f.seek(end(4)); assert.equal(text(f, 'weights'), '70 billion weights'); close(Number(f.$('[data-mark="best"]').getAttribute('cy')), 268 - 640 * both(lowest()), 0.02);
  const said = f.$('.mechanism-transcript').textContent; assert(said.includes(`only ${(both(70e9) - both(lowest())).toFixed(3)} higher`)); assert(said.includes(`only ${Number((tokens(280e9) / 1e12).toPrecision(2))} trillion tokens`)); assert(said.includes(`read ${Number((tokens(4e9) / 1e12).toPrecision(2))} trillion tokens`));
});
test('budget: the check answer: twice the model, half the text', t => { close(tokens(2e10) / tokens(1e10), 0.5, 1e-12); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^It is cut in half/); });
