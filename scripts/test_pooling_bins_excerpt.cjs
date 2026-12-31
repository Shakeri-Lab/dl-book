#!/usr/bin/env node
// Test-only checks for the Chapter 8 pooling scene. Nothing here ships. The grids are filled
// cell by cell and pooled the way the chapter's call does.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'pooling-bins', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /the output becomes 0, 0, 9 and 3/, anchors: ['pooling-bins-playback-help'], wide: [713, 330], narrow: [330, 502]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const pooled = (f, dr, dc) => { const s = numbers(f.root.dataset.scene), grid = Array.from({length: 4}, () => Array(4).fill(0)); grid[s[0] + dr][s[1] + dc] = s[2]; grid[s[3] + dr][s[4] + dc] = s[5]; return [0, 2].flatMap(r => [0, 2].map(c => Math.max(grid[r][c], grid[r][c + 1], grid[r + 1][c], grid[r + 1][c + 1]))); };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const shown = f => [0, 1, 2, 3].map(i => text(f, `out-${i}`)).filter(v => v !== undefined).map(Number);
const cell = (f, i) => { const n = f.$(`[data-mark="value-${i}"]`); return [(Number(n.getAttribute('y')) - 40) / 66, (Number(n.getAttribute('x')) - 22) / 66]; };

test('blocks: the grid and the shift to the right are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME), s = numbers(d.scene), [dr, dc] = numbers(d.right);
  for (const i of [0, 3]) { assert(source.includes(`scene[0, 0, ${s[i]}, ${s[i + 1]}] = ${s[i + 2].toFixed(1)}`)); assert(source.includes(`shifted[0, 0, ${s[i] + dr}, ${s[i + 1] + dc}] = ${s[i + 2].toFixed(1)}`)); } assert(source.includes('F.max_pool2d(scene,   2)'));
});
test('blocks: the output is the pooled grid at every rest', t => {
  const f = fixture(t, NAME, {width: 713}), s = numbers(f.root.dataset.scene); f.load(); f.open(); f.seek(end(0)); assert.deepEqual(shown(f), []);
  for (const [step, dr, dc] of [[1, 0, 0], [2, 0, 1], [3, 1, 0], [4, 1, 0]]) { f.seek(end(step)); assert.deepEqual(shown(f), pooled(f, dr, dc)); [0, 1].forEach(i => { const [r, c] = cell(f, i); close(r, s[3 * i] + dr, 1e-4); close(c, s[3 * i + 1] + dc, 1e-4); }); }
});
test('blocks: right changes nothing, down changes the two outputs of the 9', t => {
  const f = fixture(t, NAME), home = pooled(f, 0, 0); assert.deepEqual(pooled(f, 0, 1), home); assert.equal(pooled(f, 1, 0).filter((v, i) => v !== home[i]).length, 2);
  f.load(); f.open(); f.seek(end(2)); assert.equal(text(f, 'verdict'), 'same output as before'); assert.equal(f.$('[data-mark="changed"]'), null);
  f.seek(end(3)); assert.equal(text(f, 'verdict'), 'two outputs changed'); assert.equal(f.root.querySelectorAll('[data-drawing] [data-mark="changed"]').length, 2);
});
test('blocks: the output waits until the values have arrived', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(scene.beats[3] + 3); assert.deepEqual(shown(f), pooled(f, 0, 0)); assert.equal(text(f, 'verdict'), undefined);
});
test('blocks: the check answer moves both values up', t => { const f = fixture(t, NAME); assert.deepEqual(pooled(f, -1, 0), [9, 3, 0, 0]); assert.match(f.$('.mechanism-check p').textContent, /^9, 3, 0 and 0\./); });
