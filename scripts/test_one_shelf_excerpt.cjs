#!/usr/bin/env node
// Test-only checks for the Appendix B layout scene. Nothing here ships. The memory
// is a plain array, and both tables are filled by writing, without any stride.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'one-shelf', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /visits the places 0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7 and 11/, anchors: ['one-shelf-playback-help'], wide: [713, 330], narrow: [330, 366]});
registerDialTests(NAME, {probe: 7, read: f => f.root.dataset.walk});

const table = [], turned = [[], [], [], []]; { let k = 0; for (let r = 0; r < 3; r++) { table.push([]); for (let c = 0; c < 4; c++) { table[r].push(k); turned[c].push(k); k++; } } }
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, x = (f, mark) => Number(f.$(`[data-mark="${mark}"]`).getAttribute('x')), y = (f, mark) => Number(f.$(`[data-mark="${mark}"]`).getAttribute('y'));
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
// What the drawn table holds, read off the places of its cells.
const drawn = f => { const cells = Array.from({length: 12}, (_, k) => [y(f, `cell-${k}`), x(f, `cell-${k}`), k]), lines = [...new Set(cells.map(c => c[0]))].sort((a, b) => a - b); return lines.map(l => cells.filter(c => c[0] === l).sort((a, b) => a[1] - b[1]).map(c => c[2])); };

test('shelf: shapes and strides are the appendix\'s', t => { const source = chapterSource(NAME); assert(source.includes('original = torch.arange(24).reshape(2, 3, 4)')); assert(source.includes('The permutation changes `(2, 3, 4)` with stride `(12, 4, 1)` into `(2, 4, 3)` with\nstride `(12, 1, 4)`.')); });
test('shelf: the table is transposed, and no number moves in memory', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(1)); assert.deepEqual(drawn(f), table); const memory = () => Array.from({length: 12}, (_, k) => x(f, `memory-${k}`)), before = memory(); for (let s = scene.beats[2]; s <= scene.duration; s += 0.5) { f.seek(s); assert.deepEqual(memory(), before); } f.seek(end(2)); assert.deepEqual(drawn(f), turned); before.slice(1).forEach((v, k) => close(v - before[k], 54, 1e-9));
});
test('shelf: the printed jumps are the distances in memory of neighbors in the table', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const [step, T] of [[1, table], [2, turned]]) { f.seek(end(step)); const right = T[0][1] - T[0][0], down = T[1][0] - T[0][0], places = n => `${n} ${n === 1 ? 'place' : 'places'}`; T.forEach((row, r) => row.forEach((v, c) => { if (c) assert.equal(v - row[c - 1], right); if (r) assert.equal(v - T[r - 1][c], down); })); assert.equal(text(f, 'right'), `one step right: ${places(right)}`); assert.equal(text(f, 'down'), `one step down: ${places(down)}`); }
});
test('shelf: the reader goes through the new table line by line', t => {
  const f = fixture(t, NAME, {width: 713}), order = turned.flat(); f.load(); f.open(); order.forEach((k, i) => { drag(f, i); assert.equal(f.root.dataset.place, String(k)); assert(f.$(`[data-mark="memory-${k}"]`).classList.contains('is-here') && f.$(`[data-mark="cell-${k}"]`).classList.contains('is-here')); assert.equal(f.root.querySelectorAll('[data-mark^="read-"]').length, i); assert.equal(f.$('[data-dial] output').textContent, `number ${i + 1} is at place ${k}`); });
  f.seek(end(3)); assert.equal(f.root.querySelectorAll('[data-mark^="read-"]').length, 11); assert(f.$('.mechanism-transcript').textContent.includes(`${order.slice(0, 11).join(', ')} and 11`));
});
test('shelf: no single jump reads the new table, and the copy has jumps of 1', t => {
  const order = turned.flat(), jumps = new Set(order.slice(1).map((v, i) => v - order[i])); assert(jumps.size > 1); const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); const fresh = order.map((_, i) => [x(f, `fresh-${i}`), Number(text(f, `fresh-${i}`))]); assert.deepEqual(fresh.map(p => p[1]), order); fresh.slice(1).forEach((p, i) => close(p[0] - fresh[i][0], 54, 1e-9)); assert(y(f, 'fresh-0') > y(f, 'memory-0') + 30);
});
test('shelf: the check answer', t => { assert.equal(table[2][3], 11); assert.equal(turned[3][2], 11); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^Both at place 11/); });
test('shelf: the outlined neighbors are the numbers that the jumps lead to', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const [step, T] of [[1, table], [2, turned]]) { f.seek(end(step)); close(x(f, 'mark-is-right'), x(f, `memory-${T[0][1]}`), 1e-9); close(x(f, 'mark-is-down'), x(f, `memory-${T[1][0]}`), 1e-9); }
});
