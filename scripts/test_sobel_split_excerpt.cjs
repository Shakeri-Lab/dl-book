#!/usr/bin/env node
// Test-only checks for the Chapter 7 Sobel scene. Nothing here ships. The chapter's image is
// rebuilt at full size and filtered with the nine numbers directly.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'sobel-split', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /0\.9 \+ 1\.8 \+ 0\.9 = 3\.6/, anchors: ['sobel-split-playback-help'], wide: [713, 324], narrow: [330, 522]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const image = Array.from({length: 64}, (_, r) => Array.from({length: 64}, (_, c) => r >= 10 && r < 26 && c >= 8 && c < 30 ? 0.9 : 0));
const filter = (kernel, r, c) => { let sum = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) sum += kernel[3 * i + j] * image[r + i - 1][c + j - 1]; return sum; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('sobel: the kernel, the rectangle and the crop are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME), k = numbers(d.kernel), [top, bottom, left, right] = numbers(d.rect);
  assert(source.includes(`"Sobel (vert.)": torch.tensor([[${k.slice(0, 3).map(v => `${v}.`).join(', ')}], [${k.slice(3, 6).map(v => `${v}.`).join(', ')}], [${k.slice(6).map(v => `${v}.`).join(', ')}]])`) && source.includes(`img[${top}:${bottom}, ${left}:${right}] = ${d.level}`));
  const a = numbers(d.along), b = numbers(d.across); k.forEach((v, i) => assert.equal(v, a[Math.floor(i / 3)] * b[i % 3]));
});
test('sobel: inside, left and top give 0, 3.6 and 0', t => {
  const f = fixture(t, NAME), d = f.root.dataset, k = numbers(d.kernel), [r0, c0] = numbers(d.crop), stops = numbers(d.stops); f.load(); f.open(); const seen = [];
  for (const [step, i] of [[1, 0], [2, 1], [3, 2]]) { f.seek(end(step)); const want = filter(k, r0 + stops[2 * i], c0 + stops[2 * i + 1]); close(Number(text(f, 'response')), want, 1e-9); seen.push(Number(text(f, 'response'))); close([0, 1, 2].reduce((sum, r) => sum + Number(f.$(`[data-mark="part-${r}"]`)?.dataset.part ?? 0), 0), want, 1e-9); }
  assert.deepEqual(seen, [0, 3.6, 0]);
});
test('sobel: the map is the filtered image, lit along the left edge only', t => {
  const f = fixture(t, NAME), k = numbers(f.root.dataset.kernel), [r0, c0] = numbers(f.root.dataset.crop); f.load(); f.open(); f.seek(scene.duration);
  const cells = [...f.root.querySelectorAll('[data-drawing] [data-response]')]; assert.equal(cells.length, 36);
  for (const cell of cells) { const [, i, j] = cell.dataset.mark.split('-').map(Number), v = filter(k, r0 + i, c0 + j); close(Number(cell.dataset.response), v, 1e-9); assert.equal(v !== 0, i >= 2 && (j === 2 || j === 3)); }
});
test('sobel: the two columns beside the image are the pixels under the window, and the bars are their differences', t => {
  for (const width of [713, 330]) {
    const f = fixture(t, NAME, {width}), d = f.root.dataset, [r0, c0] = numbers(d.crop), stops = numbers(d.stops), along = numbers(d.along); f.load(); f.open();
    for (const [step, i] of [[1, 0], [2, 1], [3, 2]]) {
      f.seek(end(step)); const r = r0 + stops[2 * i], c = c0 + stops[2 * i + 1];
      for (const k of [0, 1, 2]) { const side = name => Number(f.$(`[data-mark="side-${name}-${k}"]`).dataset.pixel), bar = f.$(`[data-mark="part-${k}"]`); assert.equal(side('left'), image[r - 1 + k][c - 1]); assert.equal(side('right'), image[r - 1 + k][c + 1]); const jump = side('right') - side('left'); if (!jump) { assert.equal(bar, null); assert.equal(text(f, `part-${k}`), '0'); } else { close(Number(bar.getAttribute('width')) / Number(f.$('[data-mark="part-0"]').getAttribute('width')), along[k], 1e-3); assert.equal(text(f, `part-${k}`), along[k] > 1 ? `${along[k]} × ${jump}` : String(jump)); } }
    }
  }
});
test('sobel: the kernel moves in a straight slide and rests before it answers', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(scene.beats[2] + 1); assert.equal(f.root.dataset.response, 'moving'); assert.equal(text(f, 'response'), undefined);
});
test('sobel: the turned kernel of the check swaps the two edges', t => {
  const f = fixture(t, NAME), [r0, c0] = numbers(f.root.dataset.crop), turned = [-1, -2, -1, 0, 0, 0, 1, 2, 1]; close(filter(turned, r0 + 3, c0 + 5), 3.6, 1e-9); close(filter(turned, r0 + 5, c0 + 3), 0, 1e-12); assert.match(f.$('.mechanism-check p').textContent, /^3\.6 on the top edge and 0 on the left one/);
});
