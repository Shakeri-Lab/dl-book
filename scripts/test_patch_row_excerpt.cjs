#!/usr/bin/env node
// Test-only checks for the Chapter 16 patches scene. Nothing here ships. The
// row is rebuilt from the picture pixel by pixel, and the count from the area of the picture.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'patch-row', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /In the row they are 4 places apart/, anchors: ['patch-row-playback-help'], wide: [713, 356], narrow: [330, 330]});
registerDialTests(NAME, {probe: 3, read: f => f.root.dataset.pick});

const box = n => ['x', 'y', 'width'].map(k => Number(n.getAttribute(k)));
// Every inked square of the drawing, as [left, top, size, level], read back from the paths of one layer.
const inked = (f, layer) => { const all = [...f.root.querySelectorAll('[data-drawing] .pr-ink')], per = all.length / layer.of; return all.slice(layer.at * per, (layer.at + 1) * per).flatMap(n => [...n.getAttribute('d').matchAll(/M(-?[\d.]+) (-?[\d.]+)h([\d.]+)/g)].map(m => [Number(m[1]), Number(m[2]), Number(m[3]), Number(n.getAttribute('class').match(/is-(\d)/)[1])])); };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('patches: the picture has 28 by 28 gray levels, and the chapter owns the count', t => {
  const f = fixture(t, NAME), d = f.root.dataset; assert.equal(d.image.length, 28 * 28); assert.match(d.image, /^[0-9a-f]+$/); assert(chapterSource(NAME).includes('$7\\times7=49$\npatches when $P=4$')); assert.deepEqual(numbers(d.widths).map(w => 784 / w ** 2), [4, 16, 49]);
});
test('patches: the first picture shows every gray level at its pixel', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(0); const seen = new Map(inked(f, {at: 0, of: 1}).map(([x, y, , level]) => [`${Math.round((y - 8) / 7)},${Math.round((x - 10) / 7)}`, level])), d = f.root.dataset.image;
  for (let r = 0; r < 28; r++) for (let c = 0; c < 28; c++) assert.equal(seen.get(`${r},${c}`) ?? 0, Math.round(parseInt(d[28 * r + c], 16) * 7 / 15), `${r},${c}`);
});
test('patches: each patch keeps its pixels in the row, at the place of its reading order', t => {
  const f = fixture(t, NAME, {width: 713}), d = f.root.dataset.image; f.load(); f.open();
  for (const [index, width] of [[1, 14], [2, 7], [3, 4]]) { drag(f, index); const n = 28 / width, tiles = [...f.root.querySelectorAll('[data-mark^="patch-"]')].map(box); assert.equal(tiles.length, n * n); tiles.forEach((b, p) => { if (p) { assert(b[0] > tiles[p - 1][0] + tiles[p - 1][2]); assert.equal(b[1], tiles[0][1]); } }); assert(tiles.at(-1)[0] + tiles.at(-1)[2] <= 713);
    const unit = tiles[0][2] / width, ink = inked(f, {at: 1, of: 2}); let count = 0;
    for (const [x, y, , level] of ink) { const p = tiles.findIndex(b => x >= b[0] - 0.02 && x < b[0] + b[2] - unit / 2), c = Math.round((x - tiles[p][0]) / unit), r = Math.round((y - tiles[p][1]) / unit), gray = d[28 * (Math.floor(p / n) * width + r) + (p % n) * width + c]; assert.equal(level, Math.round(parseInt(gray, 16) * 7 / 15), `patch ${p}`); count++; }
    assert.equal(count, [...d].filter(g => Math.round(parseInt(g, 16) * 7 / 15)).length); assert.equal(text(f, 'patches'), `${n * n} patches`); assert.equal(text(f, 'tokens'), `${n * n} tokens`); assert.equal(f.root.querySelectorAll('[data-mark^="token-"]').length, n * n); }
});
test('patches: every cut stays inside the picture, on both layouts', t => {
  for (const width of [713, 330]) { const f = fixture(t, NAME, {width}), [w, h] = width > 600 ? [713, 356] : [330, 330]; f.load(); f.open(); for (const index of [1, 2, 3]) { drag(f, index); for (const n of f.root.querySelectorAll('[data-drawing] rect')) { const at = k => Number(n.getAttribute(k)); assert(at('x') >= 0 && at('x') + at('width') <= w + 0.5 && at('y') >= 0 && at('y') + at('height') <= h, `${width}: ${n.outerHTML}`); } } }
});
test('patches: tokens stand under their patches and carry the place', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3)); assert.equal(text(f, 'place-0'), undefined); f.seek(end(5)); for (let p = 0; p < 16; p++) { const a = box(f.$(`[data-mark="patch-${p}"]`)), b = box(f.$(`[data-mark="token-${p}"]`)); close(a[0], b[0], 0.02); assert(b[1] > a[1] + a[2]); assert.equal(text(f, `place-${p}`), String(p + 1)); }
});
test('patches: the marked pair touches in the picture and is four places apart in the row', t => {
  const f = fixture(t, NAME, {width: 713}), first = Number(f.root.dataset.first); f.load(); f.open(); f.seek(end(4)); const [a, b] = [first, first + 4].map(p => box(f.$(`[data-mark="pick-${p}"]`))); assert.equal(a[0], b[0]); assert(b[1] - a[1] < 1.2 * a[2] && b[1] > a[1]); assert.equal(text(f, 'far'), '4 places');
  const ink = p => { let sum = 0; for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) sum += parseInt(f.root.dataset.image[28 * (Math.floor(p / 4) * 7 + r) + (p % 4) * 7 + c], 16); return sum; }; assert(ink(first) > 100 && ink(first + 4) > 100, 'both patches show a part of the boot');
});
test('patches: the check answer counts a color picture', t => { const said = fixture(t, NAME).$('.mechanism-check p').textContent; assert(said.includes(`= ${(224 / 16) ** 2} tokens`)); assert(said.includes(`= ${16 * 16 * 3} numbers`)); });
