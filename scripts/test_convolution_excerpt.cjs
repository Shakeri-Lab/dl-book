#!/usr/bin/env node
// Test-only checks for the Chapter 7 convolution scene. Nothing here ships. Every output is
// recomputed with the four nested loops of the definition, not with the player's own code.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'convolution', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /1 \+ 2 \+ 1 = 4/, anchors: ['convolution-playback-help'], wide: [713, 300], narrow: [330, 400], labels: 44}); // nine products are written out, each with its two factors

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const declared = f => {
  const d = f.root.dataset, [rows, cols] = numbers(d.shape), flat = numbers(d.image), kernel = numbers(d.kernel);
  return {rows, cols, patch: numbers(d.patch), X: Array.from({length: rows}, (_, r) => flat.slice(r * cols, (r + 1) * cols)), V: [0, 1, 2].map(r => kernel.slice(3 * r, 3 * r + 3))};
};
const convolve = ({rows, cols, X, V}) => {
  const Z = [];
  for (let i = 1; i < rows - 1; i++) for (let j = 1; j < cols - 1; j++) {
    let sum = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) sum += V[a + 1][b + 1] * X[i + a][j + b];
    Z.push(sum);
  }
  return Z;
};
const number = text => Number(text.replace('−', '-'));
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const products = f => Array.from({length: 9}, (_, i) => text(f, `p-${i}`)).filter(v => v !== undefined).map(number);
const written = f => Array.from({length: 12}, (_, k) => text(f, `out-${k}`));

test('convolution: the kernel is the chapter\'s vertical Sobel kernel', t => {
  const {V} = declared(fixture(t, NAME));
  const rows = V.map(row => `[${row.map(v => `${v}.`).join(', ')}]`).join(', ');
  assert(chapterSource(NAME).includes(`"Sobel (vert.)": torch.tensor([${rows}])`));
});
test('convolution: the nine products and their sum on the marked patch', t => {
  const f = fixture(t, NAME), {X, V, patch: [r, c]} = declared(f); f.load(); f.open();
  const expected = V.flatMap((row, a) => row.map((w, b) => w * X[r + a][c + b] || 0));
  f.seek(end(1)); assert.deepEqual(products(f), [], 'nothing is multiplied before its step');
  f.seek(end(2)); assert.deepEqual(products(f).map(v => v || 0), expected);
  assert.equal(text(f, 'sum'), undefined); assert(written(f).every(v => v === undefined));
  f.seek(end(3)); const sum = expected.reduce((a, b) => a + b, 0);
  assert.equal(text(f, 'sum'), `sum = ${sum}`);
  assert.deepEqual(written(f).filter(Boolean), [String(sum)]); assert.equal(text(f, `out-${r * 4 + c}`), String(sum));
});
test('convolution: the sweep writes the output in reading order, each value once', t => {
  const f = fixture(t, NAME), Z = convolve(declared(f)); f.load(); f.open();
  let last = 0;
  for (let time = scene.beats[4]; time < scene.beats[5]; time += 0.2) {
    f.seek(time);
    const now = written(f), done = Number(f.root.dataset.written);
    // Position 1 was written in the step before, so it stays while the sweep starts at 0.
    assert(done >= last); last = done; now.forEach((v, k) => assert.equal(v !== undefined, k < done || k === 1));
    now.slice(0, done).forEach((v, k) => assert.equal(number(v), Z[k]));
    assert.equal(text(f, 'sum'), `sum = ${String(Z[done - 1]).replace('-', '−')}`);
  }
  assert.equal(last, Z.length); assert.deepEqual(JSON.parse(f.root.dataset.output), Z);
});
test('convolution: the output is zero exactly where the patch is flat', t => {
  const f = fixture(t, NAME), d = declared(f), Z = convolve(d);
  Z.forEach((value, k) => {
    const r = Math.floor(k / 4), c = k % 4, patch = [0, 1, 2].flatMap(a => d.X[r + a].slice(c, c + 3));
    assert.equal(value === 0, new Set(patch).size === 1);
  });
  assert.equal(d.V.flat().reduce((a, b) => a + b, 0), 0, 'the nine weights add to zero');
});
test('convolution: the window stays on the image and its weights never change', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  const weights = () => Array.from({length: 9}, (_, i) => text(f, `w-${i}`)).join(' ');
  const first = weights();
  for (let time = scene.beats[2]; time <= scene.duration; time += 0.3) {
    f.seek(time); assert.equal(weights(), first);
    const box = f.$('[data-mark="window"]'), x = Number(box.getAttribute('x')), y = Number(box.getAttribute('y'));
    assert(x >= 9.99 && x + 114 <= 10.01 + 6 * 38); assert(y >= 59.99 && y + 114 <= 60.01 + 5 * 38);
  }
});
test('convolution: the check answer is right', t => {
  const answer = fixture(t, NAME).$('.mechanism-check p').textContent, places = 28 - 3 + 1;
  assert(answer.startsWith(`${places ** 2} values and 9 weights`));
});
test('convolution: a pixel shows its value by its color, and the key above the image names both', t => {
  const f = fixture(t, NAME, {width: 713}), image = f.root.dataset.image.trim().split(/\s+/).map(Number); f.load(); f.open(); f.seek(scene.duration);
  const pixels = [...f.root.querySelectorAll('[data-drawing] .cv-pixel')]; assert.deepEqual(pixels.map(n => Number(n.classList.contains('is-bright'))), image); assert.match(f.$('[data-drawing]').textContent, /image: white 0, blue 1/);
});
