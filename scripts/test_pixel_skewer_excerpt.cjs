#!/usr/bin/env node
// Test-only checks for the Chapter 9 1 x 1 convolution scene. Nothing here ships. The two
// output columns are recomputed as W x + b by rows of the declared weight grid.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'pixel-skewer', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /272 numbers/, anchors: ['pixel-skewer-playback-help'], wide: [713, 316], narrow: [330, 478]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const declared = f => {
  const d = f.root.dataset, C = Number(d.channels), W = numbers(d.weights);
  return {C, out: Number(d.out), size: Number(d.size), count: W.length, b: numbers(d.bias),
    rows: Array.from({length: Number(d.out)}, (_, i) => W.slice(i * C, (i + 1) * C)),
    a: numbers(d.columnA), z: numbers(d.columnB)};
};
const layer = ({rows, b}, x) => rows.map((row, i) => Math.max(0, row.reduce((sum, w, j) => sum + w * x[j], 0) + b[i]));
const column = (f, name) => [...f.root.querySelectorAll(`[data-drawing] [data-mark^="${name}-"]`)].map(node => Number(node.dataset.amount));

test('1x1: the shapes and counts are NINSmall\'s', t => {
  const d = declared(fixture(t, NAME)), source = chapterSource(NAME);
  assert(source.includes('nn.Conv2d(c_out, c_out, 1), nn.ReLU(),') && source.includes(`*nin_block(1, ${d.C})`));
  assert.equal(d.count, d.C * d.out);
  assert.equal(d.b.length, d.out);
  assert.equal(d.a.length, d.C);
  assert.equal(d.z.length, d.C);
  assert(source.includes(`${d.size}, ${d.size})`));
});
test('1x1: both pixels pass through the same weights', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  f.seek(end(2));
  assert.deepEqual(column(f, 'in'), d.a);
  layer(d, d.a).forEach((v, i) => close(column(f, 'out')[i], v, 1e-9));
  const wires = f.root.querySelectorAll('.sk-wire').length;
  assert.equal(wires, d.rows.flat().filter(Boolean).length);
  f.seek(end(3));
  assert.deepEqual(column(f, 'in'), d.z);
  layer(d, d.z).forEach((v, i) => close(column(f, 'out')[i], v, 1e-9));
  assert.equal(f.root.querySelectorAll('.sk-wire').length, wires, 'the connections do not change');
  assert.notDeepEqual(layer(d, d.a), layer(d, d.z));
});
test('1x1: the sweep visits every pixel once and never adds a parameter', t => {
  const f = fixture(t, NAME), d = declared(f), bill = d.C * d.out + d.out; f.load(); f.open();
  let last = -1;
  for (let time = scene.beats[4]; time <= scene.duration; time += 0.25) {
    f.seek(time);
    const swept = Number(f.root.dataset.swept);
    assert(swept >= last); last = swept;
    assert.equal(Number(f.root.dataset.weights), bill);
  }
  assert.equal(last, d.size ** 2);
  f.seek(end(4));
  const said = f.$('[data-caption]').textContent;
  assert(said.includes(String(d.size ** 2)) && said.includes(String(bill)));
  assert.equal(f.$('[data-value="bill"]').textContent, `${bill} parameters in all`);
});
test('1x1: nothing leaves the input before its step', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  f.seek(end(0)); assert.deepEqual(column(f, 'in'), []);
  f.seek(end(1)); assert.equal(column(f, 'in').length, 16);
  assert.deepEqual(column(f, 'out'), []); assert.equal(f.root.querySelectorAll('.sk-wire').length, 0);
});
test('1x1: the check answer counts the sequence layer correctly', t => {
  assert(fixture(t, NAME).$('.mechanism-check p').textContent.startsWith((256 * 32 + 32).toLocaleString('en-US')));
});
