#!/usr/bin/env node
// Test-only checks for the PCA interlude's decoder-family scene. Nothing here ships. Decoded
// values are read back from the drawn curve and compared with the polynomial.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'decoder-family', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /hits them just as well, but at 0\.5 it gives −0\.05/, anchors: ['decoder-family-playback-help'], wide: [713, 340], narrow: [330, 340]});
registerDialTests(NAME, {probe: 0.4, read: f => f.root.dataset.a, keeps: 'the earlier decoders stay for comparison'});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const g = (z, a) => a * z ** 3 + z ** 2 - a * z;
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent.replace('−', '-');

test('decoders: the codes, the second decoder and the new code are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME), [z0, z1] = numbers(d.grid); assert(source.includes(`torch.tensor([${numbers(d.codes).map(v => v.toFixed(1)).join(', ')}])`) && source.includes(`g_2(z)=z^2+${d.multiple}z(z^2-1).`) && source.includes(`torch.tensor(${d.draw})`) && source.includes(`torch.linspace(${z0}, ${z1}, 400)`));
});
test('decoders: each one fits all three codes and gives its own value at the new one', t => {
  const f = fixture(t, NAME), values = new Set(); f.load(); f.open();
  for (const [step, a] of [[1, 0], [2, 0.8], [3, -0.8], [4, -0.8]]) { f.seek(end(step)); close(Number(f.root.dataset.a), a, 1e-9); for (const z of numbers(f.root.dataset.codes)) close(g(z, a), z * z, 1e-12); assert.equal(Number(f.root.dataset.error), 0); assert.equal(text(f, 'decoded'), String(Number(g(0.5, a).toFixed(2)))); values.add(text(f, 'decoded')); }
  assert.deepEqual([...values], ['0.25', '-0.05', '0.55']);
});
test('decoders: the drawn curve is the polynomial', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); const d = f.$('[data-mark="curve"]').getAttribute('d').match(/-?[\d.]+/g).map(Number);
  for (let i = 0; i < d.length; i += 2) close(2.35 - (d[i + 1] - 34) / 252 * 2.9, g(-1.45 + (d[i] - 60) / 560 * 2.9, 0.8), 0.005);
});
test('decoders: earlier decoders stay on the picture with their values', t => {
  const f = fixture(t, NAME); f.load(); f.open(); const old = () => f.root.querySelectorAll('[data-drawing] [data-mark^="old-"]').length; f.seek(end(1)); assert.equal(old(), 0); f.seek(end(2)); assert.equal(old(), 1); f.seek(end(3)); assert.equal(old(), 2); assert.equal(text(f, 'kept-0.25'), '0.25'); assert.equal(text(f, 'kept-−0.05'), '-0.05');
});
test('decoders: the check answer adds a fourth code', t => { close(g(0.5, 1) - 0.25, -0.375, 1e-12); const extra = z => z * (z * z - 1) * (z - 0.5); for (const z of [-1, 0, 1, 0.5]) assert(Math.abs(extra(z)) < 1e-15); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^Only a = 0/); });
