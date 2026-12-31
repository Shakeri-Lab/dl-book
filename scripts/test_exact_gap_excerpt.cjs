#!/usr/bin/env node
// Test-only checks for the Chapter 19 bound scene. Nothing here ships. The evidence, the
// bound and the divergence are found by adding up thin slices, without the closed forms.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'exact-gap', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /−2\.53 \+ 0\.93 = −1\.60/, anchors: ['exact-gap-playback-help'], wide: [713, 330], narrow: [330, 340]});
registerDialTests(NAME, {probe: 1.5, read: f => f.root.dataset.guess});

const log = (z, m, v) => -0.5 * (Math.log(2 * Math.PI * v) + (z - m) ** 2 / v), joint = z => log(z, 0, 1) + log(1.2, z, 0.36);
const add = fn => { let sum = 0; for (let z = -9; z <= 9; z += 0.004) sum += fn(z) * 0.004; return sum; }, evidence = Math.log(add(z => Math.exp(joint(z))));
const way = t => { const m = 0.35 + (1.2 / 1.36 - 0.35) * t, v = Math.exp((1 - t) * Math.log(0.75) + t * Math.log(0.36 / 1.36)); return z => log(z, m, v); }, bound = q => add(z => { const l = q(z); return Math.exp(l) * (joint(z) - l); }), miss = q => add(z => { const l = q(z); return Math.exp(l) * (l - (joint(z) - evidence)); });
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, minus = v => v.toFixed(2).replace('-', '−');
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
const box = (f, id) => { const n = f.$(`[data-mark="${id}"]`); return n ? [Number(n.getAttribute('x')), Number(n.getAttribute('width'))] : null; };

test('gap: the slices give the numbers the chapter prints', t => { const source = chapterSource(NAME); close(evidence, -1.602093, 1e-6); close(bound(way(0)), -2.533343, 1e-6); close(miss(way(0)), 0.93125, 1e-6); assert(source.includes('both -1.602093') && source.includes('the ELBO is -2.533343; its 0.931250 gap')); });
test('gap: bound and gap are right for every guess, and always add up to the evidence', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const s of [0, 0.3, 0.6, 1, 1.4, 1.6]) { drag(f, s); close(Number(f.root.dataset.bound), bound(way(s)), 1e-6); close(Number(f.root.dataset.gap), miss(way(s)), 1e-6); close(Number(f.root.dataset.bound) + Number(f.root.dataset.gap), evidence, 1e-6); }
});
test('gap: the bar keeps its length, and its cut is drawn to scale', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const scale = 686 / (evidence + 3); for (let s = scene.beats[2]; s <= scene.duration; s += 0.4) { f.seek(s); const b = box(f, 'bound'), g = box(f, 'gap'); close(b[0], 12, 1e-9); close(b[1] / scale - 3, Number(f.root.dataset.bound), 1e-3); if (g) { close(b[0] + b[1], g[0], 0.01); close(g[0] + g[1], 698, 0.01); } else assert(Number(f.root.dataset.gap) < 0.002); }
});
test('gap: moving toward the truth never lowers the bound, and moving past it does', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let last = -9; for (let s = scene.beats[3]; s <= scene.duration; s += 0.3) { f.seek(s); const now = Number(f.root.dataset.bound); assert(now >= last - 1e-9); last = now; } close(last, evidence, 1e-6); drag(f, 1.6); assert(Number(f.root.dataset.bound) < evidence - 0.05);
});
test('gap: the steps print the values, and the question comes before the answer', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(0)); assert.equal(text(f, 'gap'), undefined); assert(!f.$('[data-mark="truth"]')); assert(f.$('[data-drawing]').textContent.includes('?')); assert(text(f, 'evidence').endsWith(minus(evidence))); assert.equal(text(f, 'bound'), `bound ${minus(bound(way(0)))}`);
  f.seek(end(2)); assert.equal(text(f, 'gap'), 'gap 0.93'); assert(f.$('[data-caption]').textContent.includes('0.93')); f.seek(end(4)); assert.equal(text(f, 'gap'), 'gap 0'); assert.equal(text(f, 'bound'), `bound ${minus(evidence)}`);
});
test('gap: the bells are the true posterior and the guess', t => {
  const f = fixture(t, NAME, {width: 713}), curve = id => { const v = f.$(`[data-mark="${id}"]`).getAttribute('d').match(/-?[\d.]+/g).map(Number), out = []; for (let i = 0; i < v.length; i += 2) out.push([(v[i] - 12) / 689 * 5.4 - 2.2, (186 - v[i + 1]) / 150]); return out; }; f.load(); f.open(); drag(f, 0); curve('truth').forEach(([z, d]) => close(d, Math.exp(joint(z) - evidence), 2e-3)); curve('guess').forEach(([z, d]) => close(d, Math.exp(way(0)(z)), 2e-3));
});
test('gap: the two names stand on different sides, whichever bell lies further right', t => {
  for (const width of [713, 330]) { const f = fixture(t, NAME, {width}), at = id => Number(f.$(`[data-value="${id}"]`).getAttribute('x')); f.load(); f.open(); drag(f, 0.4); assert(at('guess') < at('truth')); drag(f, 1.5); assert(at('guess') > at('truth')); }
});
test('gap: the check answer', t => { assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^It fell by exactly 0\.5/); });
