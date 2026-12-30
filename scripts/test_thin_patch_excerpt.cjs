#!/usr/bin/env node
// Test-only checks for the Chapter 17 LoRA scene. Nothing here ships. Counts
// are recomputed by counting table cells, and the rank of the drawn product by elimination.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'thin-patch', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /This is 0\.78% of the full table/, anchors: ['thin-patch-playback-help'], wide: [713, 326], narrow: [330, 404]});
registerDialTests(NAME, {probe: 64, read: f => f.root.dataset.rank});

const declared = f => ({size: Number(f.root.dataset.width), r: Number(f.root.dataset.rank), a: numbers(f.root.dataset.row), b: numbers(f.root.dataset.column)});
const cells = (rows, columns) => { let count = 0; for (let i = 0; i < rows; i++) count += columns; return count; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('patch: the counts are the chapter\'s, by counting the cells of B and of A', t => {
  const f = fixture(t, NAME), {size, r} = declared(f), full = cells(size, size), thin = cells(size, r) + cells(r, size), source = chapterSource(NAME); assert(source.includes(full.toLocaleString('en-US')) && source.includes(thin.toLocaleString('en-US').replace(',', '{,}')) && source.includes(`${100 * thin / full}\\%`));
  f.load(); f.open(); f.seek(end(4)); assert(text(f, 'lora').includes(thin.toLocaleString('en-US'))); assert.equal(text(f, 'share'), `${(100 * thin / full).toFixed(1)}%`); assert(f.$('[data-caption]').textContent.includes(thin.toLocaleString('en-US'))); close(Number(f.$('[data-mark="bar-is-lora"]').getAttribute('width')) / Number(f.$('[data-mark="bar-is-full"]').getAttribute('width')), thin / full, 1e-2);
});
test('patch: every cell of the correction is its row of B times its column of A, drawn by sign and size', t => {
  const f = fixture(t, NAME), {a, b} = declared(f); f.load(); f.open(); f.seek(end(2)); assert(!f.$('[data-mark="cell-0-0"]')); f.seek(end(3));
  b.forEach((row, i) => a.forEach((column, j) => { const node = f.$(`[data-mark="cell-${i}-${j}"]`), v = row * column; assert(node.classList.contains(v < 0 ? 'is-minus' : 'is-plus')); close(Number(node.getAttribute('opacity')), 0.16 + 0.8 * Math.abs(v), 1e-3); }));
  const first = b.findIndex(Boolean); b.forEach(row => a.forEach((_, j) => a.forEach((__, k) => close(row * a[j] * (b[first] * a[k]) - row * a[k] * (b[first] * a[j]), 0, 1e-12)))); // rank one
});
test('patch: the thin tables line up with the correction they build', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3)); const at = (name, key) => Number(f.$(`[data-mark="${name}"]`).getAttribute(key)); for (let i = 0; i < 8; i++) { close(at(`b-${i}`, 'y'), at(`cell-${i}-0`, 'y'), 1e-6); close(at(`a-${i}`, 'x'), at(`cell-0-${i}`, 'x'), 1e-6); }
});
test('patch: with the slider the count grows in step with the rank', t => {
  const f = fixture(t, NAME), {size} = declared(f), input = f.$('[data-dial] input'); f.load(); f.open(); for (const r of [1, 8, 128, 256]) { input.value = String(r); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); const thin = cells(size, r) + cells(r, size); assert.equal(Number(f.root.dataset.trained), thin); assert(text(f, 'lora').includes(thin.toLocaleString('en-US'))); assert.equal(f.$('[data-dial] output').textContent, `rank ${r}`); }
  assert.equal(text(f, 'share'), '13%');
  for (let r = 1; r <= 256; r++) { input.value = String(r); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); const true100 = 100 * 2 * r / size, shown = parseFloat(text(f, 'share')); assert(Math.abs(shown - true100) / true100 < 0.08, `rank ${r}: ${shown}% for ${true100.toFixed(3)}%`); }
});
test('patch: the check answer is the rank at which the counts meet', t => {
  const f = fixture(t, NAME), {size} = declared(f); let r = 1; while (cells(size, r) + cells(r, size) < cells(size, size)) r += 1; assert.equal(r, 2048); assert(f.$('.mechanism-check p').textContent.startsWith(`At rank ${r}`));
});
