#!/usr/bin/env node
// Test-only checks for the Chapter 11 search scene. Nothing here ships. The products are
// checked as sums of logarithms, and every hidden branch is bounded by its own share.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'greedy-tree', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /0\.6 × 0\.55 × 0\.8 = 0\.264/, anchors: ['greedy-tree-playback-help'], wide: [713, 320], narrow: [330, 440]});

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
  f.seek(end(1)); close(Number(text(f, 'total-0-2')), joint(a), 5e-4); assert.equal(text(f, 'total-1-0'), undefined);
  close(Number(f.root.dataset.greedy), joint(a), 1e-12); assert.equal(f.root.dataset.beam, 'none');
});
test('search: beam search keeps both, and the sentence that started behind wins', t => {
  const f = fixture(t, NAME), [a, b] = table(f); f.load(); f.open();
  f.seek(end(3)); close(Number(text(f, 'total-1-1').replace(/\D*([\d.]+)$/, '$1')), b[0] * b[1], 5e-4);
  f.seek(end(4)); close(Number(text(f, 'total-1-2')), joint(b), 5e-4); assert(joint(b) > joint(a) && b[0] < a[0]);
  assert(f.$('[data-value="total-1-2"]').classList.contains('m-strong') && !f.$('[data-value="total-0-2"]').classList.contains('m-strong'));
});
test('search: no branch that is not shown can beat the winner', t => {
  const [a, b] = table(fixture(t, NAME));
  const hidden = [a, b].flatMap(row => [row[0] * (1 - row[1]), row[0] * row[1] * (1 - row[2])]);
  close(Math.max(...hidden), 0.27, 1e-12); assert(Math.max(...hidden) < joint(b));
});
test('search: the picture shows the shares that were not kept', t => {
  const f = fixture(t, NAME, {width: 713}), [a, b] = table(f); f.load(); f.open(); f.seek(scene.duration);
  const shown = [...f.root.querySelectorAll('[data-drawing] text')].map(n => n.textContent).filter(s => s.startsWith('other')).map(s => Number(s.slice(6)));
  const want = [1 - a[1], 1 - a[2], 1 - b[1], 1 - b[2]]; shown.forEach((v, i) => close(v, want[i], 1e-9)); assert.equal(shown.length, 4);
});
test('search: the check answer is recomputed', t => {
  const f = fixture(t, NAME), [a, b] = table(f); close(joint([a[0], 0.85, a[2]]), 0.408, 1e-12); assert(0.408 > joint(b));
  assert.match(f.$('.mechanism-check p').textContent, /0\.408, above 0\.361/);
});
