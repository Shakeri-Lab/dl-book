#!/usr/bin/env node
// Test-only checks for the Chapter 11 search scene. Nothing here ships. The products are
// checked as sums of logarithms, and every hidden branch is bounded by its own share.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'greedy-tree', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /0\.6 × 0\.55 × 0\.8 = 0\.264/, anchors: ['greedy-tree-playback-help'], wide: [713, 316], narrow: [330, 444]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const table = f => { const {root, next, eos} = JSON.parse(f.root.dataset.fixture); return [0, 1].map(r => [root[r], next[r], eos[r]]); };
const joint = row => Math.exp(row.reduce((sum, p) => sum + Math.log(p), 0));
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('search: every probability is in the chapter\'s table', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), [a, b] = table(f);
  assert(source.includes(`| \`<bos>\` | \`A\`: ${a[0].toFixed(2)} | \`B\`: ${b[0].toFixed(2)} |`));
  assert(source.includes(`| \`A\` | \`x\`: ${a[1].toFixed(2)} |`) && source.includes(`| \`B\` | \`y\`: ${b[1].toFixed(2)} |`));
  assert(source.includes(`| \`A x\` | \`<eos>\`: ${a[2].toFixed(2)} |`) && source.includes(`| \`B y\` | \`<eos>\`: ${b[2].toFixed(2)} |`));
});
test('search: greedy picks the largest share at every step and ends with 0.264', t => {
  const f = fixture(t, NAME), [a, b] = table(f); f.load(); f.open();
  assert(a[0] > b[0] && a[1] > 1 - a[1] && a[2] > 1 - a[2]);
  f.seek(end(1)); close(Number(text(f, 'total-0-2')), joint(a), 5e-4); assert.equal(f.$('[data-mark="band-1-0"]'), null);
  close(Number(f.root.dataset.greedy), joint(a), 1e-12); assert.equal(f.root.dataset.beam, 'none');
});
test('search: beam search keeps both, and the sentence that started behind wins', t => {
  const f = fixture(t, NAME), [a, b] = table(f); f.load(); f.open();
  f.seek(end(3)); assert(f.$('[data-mark="band-1-1"]') && !f.$('[data-mark="band-1-2"]')); assert.match(f.$('.mechanism-transcript').textContent, new RegExp(`= ${(b[0] * b[1]).toFixed(2)} and A x at ${(a[0] * a[1]).toFixed(2)}\\.`));
  f.seek(end(4)); close(Number(text(f, 'total-1-2')), joint(b), 5e-4); assert(joint(b) > joint(a) && b[0] < a[0]);
  assert(f.$('[data-value="total-1-2"]').classList.contains('m-strong') && !f.$('[data-value="total-0-2"]').classList.contains('m-strong'));
});
test('search: no branch that is not shown can beat the winner', t => {
  const [a, b] = table(fixture(t, NAME));
  const hidden = [a, b].flatMap(row => [row[0] * (1 - row[1]), row[0] * row[1] * (1 - row[2])]);
  close(Math.max(...hidden), 0.27, 1e-12); assert(Math.max(...hidden) < joint(b));
});
test('search: a path is as thick as its probability so far, and gray branches hold what it lost', t => {
  for (const width of [713, 330]) {
    const f = fixture(t, NAME, {width}); f.load(); f.open(); f.seek(scene.duration); const wide = name => Number(f.$(`[data-mark="${name}"]`).dataset.wide), unit = wide('band-0-0') / 0.6;
    table(f).forEach((row, r) => { for (const c of [0, 1, 2]) close(wide(`band-${r}-${c}`) / unit, joint(row.slice(0, c + 1)), 1e-4); for (const c of [1, 2]) close(wide(`lost-${r}-${c}`) / unit, joint(row.slice(0, c)) * (1 - row[c]), 1e-4); });
    // The drawn outline has that thickness where it arrives at a word.
    const numbersOf = f.$('[data-mark="band-1-2"]').getAttribute('d').match(/-?[\d.]+/g).map(Number), half = numbersOf.length / 2, across = width === 713 ? 1 : 0; close(Math.abs(numbersOf[half - 2 + across] - numbersOf[half + across]), wide('band-1-2'), 0.01);
  }
});
test('search: the check answer is recomputed', t => {
  const f = fixture(t, NAME), [a, b] = table(f); close(joint([a[0], 0.85, a[2]]), 0.408, 1e-12); assert(0.408 > joint(b));
  assert.match(f.$('.mechanism-check p').textContent, /0\.408, above 0\.361/);
});
