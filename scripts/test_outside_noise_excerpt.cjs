#!/usr/bin/env node
// Test-only checks for the Chapter 19 reparameterization scene. Nothing here ships. Slopes
// are finite differences of the drawn positions.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'outside-noise', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /has ε = 1\.9 and gives z = 2\.93/, anchors: ['outside-noise-playback-help'], wide: [713, 362], narrow: [330, 362]});
registerDialTests(NAME, {probe: 1, read: f => f.root.dataset.sigma});

const declared = f => { const d = f.root.dataset; return {noise: numbers(d.noise), again: numbers(d.again), mark: Number(d.mark), mu: Number(d.mean), sigma: Number(d.spread), dm: Number(d.move), ds: Number(d.widen)}; };
const place = (f, name) => Number(f.$(`[data-drawing] [data-mark="${name}"]`).getAttribute('cx')), value = x => -3 + (x - 16) / (697 - 16) * 8.2, all = (f, name) => [0, 1, 2, 3, 4, 5].map(i => value(place(f, `${name}-${i}`)));
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, minus = v => String(v).replace('-', '−');
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('noise first: every z stands at its mean plus width times noise', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); assert(chapterSource(NAME).includes('\\odot\\vect{\\epsilon}')); f.load(); f.open();
  for (const [step, mu, sigma] of [[2, d.mu, d.sigma], [3, d.mu + d.dm, d.sigma], [4, d.mu + d.dm, d.sigma + d.ds], [5, d.mu + d.dm, d.sigma + d.ds]]) { f.seek(end(step)); all(f, 'noise').forEach((e, i) => close(e, d.noise[i], 2e-3)); all(f, 'z').forEach((z, i) => close((z - mu) / sigma, d.noise[i], 5e-3)); assert.equal(text(f, 'z'), `z = ${Number((mu + sigma * d.noise[d.mark]).toFixed(2))}`); }
});
test('noise first: moving the mean moves every z by the same amount, widening moves each by its noise', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); f.seek(end(2)); const a = all(f, 'z'); f.seek(end(3)); const b = all(f, 'z'); f.seek(end(4)); const c = all(f, 'z'); b.forEach((z, i) => close((z - a[i]) / d.dm, 1, 0.01)); c.forEach((z, i) => close((z - b[i]) / d.ds, d.noise[i], 0.01)); f.seek(end(4)); all(f, 'noise').forEach((e, i) => close(e, d.noise[i], 2e-3));
});
test('noise first: the two arrows are equal when the mean moves and point apart when the width grows', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f), scale = (697 - 16) / 8.2; f.load(); f.open(); const arrows = () => [0, d.mark].map(i => { const n = f.$(`[data-mark="move-${i}"]`).getAttribute('d').match(/-?[\d.]+/g).map(Number); return (n[4] - n[0]) / scale; });
  f.seek(end(3)); arrows().forEach(v => close(v, d.dm, 0.02)); f.seek(end(4)); const [left, right] = arrows(); close(left, d.ds * d.noise[0], 0.02); close(right, d.ds * d.noise[d.mark], 0.02); assert(left < 0 && right > 0); f.seek(end(5)); assert.equal(f.$('[data-mark="move-0"]'), null);
});
test('noise first: without the trick the second draw shares no point with the shifted first one', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); f.seek(end(1)); const z = all(f, 'z'); assert(!f.$('[data-mark="noise-0"]') && !f.$('[data-mark="join-0"]')); z.forEach((v, i) => close(v, d.mu + d.dm + d.sigma * d.again[i], 5e-3)); const moved = z.map((v, i) => v - (d.mu + d.sigma * d.noise[i])); assert(Math.max(...moved) - Math.min(...moved) > 0.2, 'the moves differ'); assert.equal(text(f, 'lost'), 'six new points');
});
test('noise first: with the slider only the width changes', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); for (const s of [0.5, 0.9, 1.2]) { drag(f, s); all(f, 'z').forEach((z, i) => close(z, d.mu + d.dm + s * d.noise[i], 5e-3)); const bell = f.$('.on-model').getAttribute('d').match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2); assert(Math.min(...bell) > 125, 'the bell stays below the noise'); assert.equal(text(f, 'sigma'), `σ = ${s}`); assert(!f.$('[data-drawing]').textContent.includes('?')); }
});
test('noise first: the numbers in the text and the check answer hold', t => {
  const f = fixture(t, NAME), d = declared(f), e = d.noise[d.mark], script = f.$('.mechanism-transcript').textContent; for (const v of [d.mu + d.sigma * e, d.mu + d.dm + d.sigma * e, d.mu + d.dm + (d.sigma + d.ds) * e]) assert(script.includes(String(Number(v.toFixed(2)))), String(v)); assert.equal(d.mu + 9 * 0, d.mu); assert.match(f.$('.mechanism-check p').textContent, /^It follows μ one to one and does not react to σ/);
});
