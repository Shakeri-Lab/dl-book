#!/usr/bin/env node
// Test-only checks for the Chapter 17 quantization-scale scene. Nothing here ships. Each
// claim is arithmetic on the audit's settings, redone here in integers where possible.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'scale-granularity', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /16,384 bytes/, anchors: ['scale-granularity-playback-help'], wide: [713, 300], narrow: [330, 306]});

const declared = f => JSON.parse(f.root.dataset.fixture);
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const marks = (f, name) => [...f.root.querySelectorAll(`[data-drawing] [data-mark^="${name}-"]`)];

test('scale: bit width, shape and row ranges are the audit\'s', t => {
  const d = declared(fixture(t, NAME)), source = chapterSource(NAME);
  assert(source.includes(`QUANT_D_IN, QUANT_D_OUT = ${d.cols}, ${d.rows}`));
  assert(source.includes('row_ranges = torch.logspace(-2, 1, QUANT_D_OUT)'));
  assert.equal(d.quietMax, 10 ** -2); assert.equal(d.loudMax, 10 ** 1);
  assert(source.includes('for bits in (8, 4):') && d.bits === 8);
  assert(source.includes(`metadata_bytes = scale.numel() * ${d.scaleBytes}`));
});
test('scale: the shared grid sends every quiet weight to zero, its own grid sends none of the others there', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  const Q = 2 ** (d.bits - 1) - 1;
  assert(d.quietMax * Q * 2 < d.loudMax, 'the whole quiet range is under half a shared step');
  f.seek(end(3)); assert.equal(marks(f, 'kept').length, 9);
  assert(marks(f, 'kept').every(node => Math.abs(Number(node.dataset.code)) === 0));
  close(Number(f.root.dataset.scale), d.loudMax / Q, 1e-15);
  f.seek(end(5));
  marks(f, 'kept').forEach((node, i) => {
    const code = Number(node.dataset.code), exact = Q * (i - 4) / 4;
    assert(Math.abs(code - exact) <= 0.5 + 1e-9); assert.equal(code === 0, i === 4);
  });
  close(Number(f.root.dataset.scale), d.quietMax / Q, 1e-18);
});
test('scale: every grid point in view is drawn, and the shared grid has one left after the zoom', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  const lines = cls => f.root.querySelectorAll(`[data-drawing] .${cls}`).length;
  f.seek(end(1)); assert.equal(lines('sg-shared-point'), 255); assert.match(f.$('[data-caption]').textContent, new RegExp((10 / 127).toFixed(3)));
  f.seek(end(2)); assert.equal(lines('sg-shared-point'), 1); assert.equal(lines('sg-own-point'), 0);
  f.seek(end(4)); assert.equal(lines('sg-own-point'), 255); assert.equal(lines('sg-shared-point'), 0);
});
test('scale: the zoom is a thousandfold and moves in one direction', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  const window = time => { f.seek(time); return Number(f.root.dataset.window); };
  close(window(0) / window(scene.duration), d.loudMax / d.quietMax, 1e-6);
  let last = Infinity;
  for (let time = scene.beats[2]; time < scene.beats[3]; time += 0.25) { const w = window(time); assert(w <= last + 1e-12); last = w; }
});
test('scale: the storage note and the takeaway agree with the byte counts', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open(); f.seek(scene.duration);
  const codes = d.rows * d.cols * d.bits / 8, scales = d.rows * d.scaleBytes;
  const note = f.$('[data-value="note"]').textContent;
  assert(note.includes(codes.toLocaleString('en-US')) && note.includes(`${scales} bytes`));
  const growth = 100 * ((codes + scales) / (codes + d.scaleBytes) - 1);
  assert(f.$('[data-caption]').textContent.includes(`${growth.toFixed(1)}%`), growth);
});
