#!/usr/bin/env node
// Test-only checks for the Chapter 14 normalization-axis scene. Nothing here ships. The
// claim is about dependence: which numbers a change to one token can reach.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'layernorm-axis', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /−1\.342, −0\.447, 0\.447, 1\.342/, anchors: ['layernorm-axis-playback-help'], wide: [713, 306], narrow: [330, 282]});

const declared = f => ({...JSON.parse(f.root.dataset.fixture), ...JSON.parse(f.root.dataset.variant)});
const average = list => list.reduce((a, b) => a + b, 0) / list.length;
// Variance by the mean-of-squares route, not the player's centered sum.
const layerNorm = (row, eps) => {
  const mu = average(row), variance = average(row.map(v => v * v)) - mu * mu;
  return row.map(v => (v - mu) / Math.sqrt(variance + eps));
};
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;

test('layernorm: the table is the chapter\'s audit tensor', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME);
  const python = row => `[${row.map(v => Number.isInteger(v) ? v.toFixed(1) : String(v)).join(', ')}]`;
  for (const example of d.input) assert(source.includes(`[${example.map(python).join(', ')}]`));
  assert.deepEqual(d.normalizedShape, [4]); assert.equal(d.eps, 1e-5);
  f.load(); f.open();
  // Every cell carries its number; only the ones an average uses are written out.
  d.input.flat().forEach((row, r) => row.forEach((v, k) => { assert.equal(f.$(`[data-mark="cell-${r}-${k}"]`).dataset.number, String(v).replace('-', '−')); assert.equal(text(f, `cell-${r}-${k}`), r === 0 || k === d.feature ? String(v).replace('-', '−') : undefined); }));
});
test('layernorm: doubling the neighbor moves the column\'s mean and leaves this token\'s output alone', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  const own = d.input[d.selected[0]][d.selected[1]], expected = layerNorm(own, d.eps);
  assert.deepEqual(expected.map(v => v.toFixed(3)), ['-1.342', '-0.447', '0.447', '1.342']);
  const column = grow => average(d.input.flatMap((example, b) => example.map((row, i) =>
    row[d.feature] * (b === d.neighbor[0] && i === d.neighbor[1] ? grow : 1))));
  assert.equal(column(1), 10); assert.equal(column(d.factor), 20);
  for (let time = 0; time <= scene.duration; time += 0.43) {
    f.seek(time);
    JSON.parse(f.root.dataset.output).forEach((v, k) => close(v, expected[k], 1e-12));
    close(Number(f.root.dataset.rowMean), average(own), 1e-12);
    const mean = Number(f.root.dataset.columnMean);
    assert(mean >= column(1) - 1e-12 && mean <= column(d.factor) + 1e-12);
  }
  f.seek(end(2)); close(Number(f.root.dataset.columnMean), column(1), 1e-12);
  f.seek(end(3)); close(Number(f.root.dataset.columnMean), column(d.factor), 1e-12);
});
test('layernorm: the two averages and the output are printed as the independent formula gives them', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open(); const out = () => JSON.parse(f.root.dataset.output).map(v => v.toFixed(2).replace('-', '−'));
  const expected = layerNorm(d.input[0][0], d.eps).map(v => v.toFixed(2).replace('-', '−')), said = () => f.$('[data-caption]').textContent;
  f.seek(end(1)); assert.equal(text(f, 'column-mean'), '10'); assert.equal(text(f, 'row-mean'), undefined);
  f.seek(end(2)); assert.equal(text(f, 'row-mean'), '4'); assert.deepEqual(out(), expected);
  f.seek(end(3)); assert.match(said(), /jumps to 20, the row average stays 4/); assert.deepEqual(['column-mean', 'row-mean'].map(name => text(f, name)), ['20', '4']);
  assert.deepEqual(['column-mean-verdict', 'row-mean-verdict'].map(name => text(f, name)), ['was 10', 'the same']); assert.deepEqual(out(), expected);
  assert.equal(Math.sqrt(5 + d.eps).toFixed(2), '2.24'); assert.match(f.root.textContent, /spread 2\.24/); assert(f.$('.mechanism-transcript').textContent.includes(`the output ${expected.slice(0, 3).join(', ')} and ${expected[3]}`));
});
test('layernorm: while one token doubles, no other number in the table flickers', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  for (let time = scene.beats[3]; time < scene.beats[4]; time += 0.17) {
    f.seek(time); d.input.flat().forEach((row, r) => { if (r !== 1) row.forEach((v, k) => assert.equal(f.$(`[data-mark="cell-${r}-${k}"]`).dataset.number, String(v).replace('-', '−'))); });
  }
});
test('layernorm: a larger number has a darker cell, on one scale', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  for (const [step, grow] of [[1, 1], [4, d.factor]]) {
    f.seek(end(step));
    const cells = d.input.flat().flatMap((row, r) => row.map((v, k) => ({size: Math.abs(v * (r === 1 ? grow : 1)), ink: Number(f.$(`[data-mark="cell-${r}-${k}"]`).getAttribute('opacity'))}))).sort((a, b) => a.size - b.size);
    cells.slice(1).forEach((cell, i) => assert(cell.ink >= cells[i].ink - 1e-9 && (cell.size === cells[i].size || cell.ink > cells[i].ink)));
  }
});
test('layernorm: the question is asked before either average is drawn', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(0));
  assert(!f.$('[data-mark="column"]') && !f.$('[data-mark="row"]') && !text(f, 'column-mean') && !text(f, 'row-mean'));
});
test('layernorm: each average stands at the end of the column or the row it comes from', t => {
  for (const width of [713, 330]) { const f = fixture(t, NAME, {width}); f.load(); f.open(); f.seek(scene.duration); const at = (sel, name) => Number(f.$(sel).getAttribute(name)), box = name => ({x: at(`[data-mark="${name}"]`, 'x'), y: at(`[data-mark="${name}"]`, 'y'), w: at(`[data-mark="${name}"]`, 'width'), h: at(`[data-mark="${name}"]`, 'height')}), row = box('row'), column = box('column'); assert(at('[data-value="row-mean"]', 'x') > row.x + row.w && Math.abs(at('[data-value="row-mean"]', 'y') - (row.y + row.h / 2)) < row.h); assert(at('[data-value="column-mean"]', 'y') > column.y + column.h); }
});
