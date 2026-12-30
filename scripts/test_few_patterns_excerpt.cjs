#!/usr/bin/env node
// Test-only checks for the Appendix A picture scene. Nothing here ships. The
// strongest patterns are found one after another by repeated multiplication, without rotations.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'few-patterns', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /They hold 99% of the picture and need 448 numbers instead of 784/, anchors: ['few-patterns-playback-help'], wide: [713, 312], narrow: [330, 382]});
registerDialTests(NAME, {probe: 6, read: f => f.root.dataset.kept});

const table = f => Array.from({length: 28}, (_, r) => Array.from({length: 28}, (_, c) => parseInt(f.root.dataset.image[28 * r + c], 16) / 15)), times = (A, v) => A.map(row => row.reduce((s, x, i) => s + x * v[i], 0)), back = (A, u) => A[0].map((_, c) => A.reduce((s, row, r) => s + row[c] * u[r], 0));
// Power iteration, then take the pattern away and look for the next one.
const patterns = (A, count) => { let rest = A.map(r => [...r]); const out = []; for (let k = 0; k < count; k++) { let v = Array.from({length: 28}, (_, i) => 1 + ((i * 7 + k * 3) % 5) / 10); for (let i = 0; i < 4000; i++) { const w = back(rest, times(rest, v)), n = Math.hypot(...w); v = w.map(x => x / n); } const u = times(rest, v), s = Math.hypot(...u); out.push({s, u, v}); rest = rest.map((row, r) => row.map((x, c) => x - u[r] * v[c])); } return out; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('patterns: strengths, shares and copies agree with patterns found one after another', t => {
  const f = fixture(t, NAME, {width: 713}), A = table(f), found = patterns(A, 8), all = A.flat().reduce((s, x) => s + x * x, 0); f.load(); f.open(); for (const kept of [1, 2, 4, 8]) { drag(f, kept); const share = found.slice(0, kept).reduce((s, p) => s + p.s * p.s, 0) / all; close(Number(f.root.dataset.share), share, 1e-6); assert.equal(text(f, 'share'), `${Math.round(100 * share)}% of the picture`); assert.equal(text(f, 'need'), `${56 * kept} numbers`);
    const seen = Array(784).fill(0); f.root.querySelectorAll('[data-mark^="new-"]').forEach(n => { const level = Number(n.dataset.mark.slice(4)); for (const m of n.getAttribute('d').matchAll(/M([\d.]+) ([\d.]+)h/g)) seen[Math.round((m[2] - 40) / 7.5) * 28 + Math.round((m[1] - 238) / 7.5)] = level; }); let off = 0; A.forEach((row, r) => row.forEach((_, c) => { const v = found.slice(0, kept).reduce((s, p) => s + p.u[r] * p.v[c], 0), level = Math.round(15 * Math.min(1, Math.max(0, v))); if (seen[28 * r + c] !== level) { off++; assert(Math.abs(seen[28 * r + c] - level) === 1); } })); assert(off <= 2, `${off} pixels on a rounding edge`); }
  found.forEach((p, k) => close(Number(f.$(`[data-mark="bar-${k}"]`).getAttribute('height')), 196 * p.s / found[0].s, 0.02));
});
test('patterns: all 28 patterns give the picture back', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); drag(f, 28); close(Number(f.root.dataset.share), 1, 1e-12); for (let level = 1; level <= 15; level++) { const [a, b] = ['old', 'new'].map(id => f.$(`[data-mark="${id}-${level}"]`)?.getAttribute('d').match(/M/g).length ?? 0); assert.equal(a, b, `level ${level}`); }
});
test('patterns: the steps keep 1, 4 and 8, and the text names their numbers', t => {
  const f = fixture(t, NAME, {width: 713}), said = f.$('.mechanism-transcript').textContent; assert(chapterSource(NAME).includes('Eckart–Young–Mirsky')); f.load(); f.open(); [0, 1, 4, 8, 8, 8].forEach((kept, step) => { f.seek(end(step)); assert.equal(Number(f.root.dataset.kept), kept); }); assert.equal(text(f, 'share'), '99% of the picture'); assert(said.includes('28 + 28 = 56 numbers')); assert.equal(8 * 56, 448); assert.equal(28 - 8, 20); assert.equal(f.root.querySelectorAll('.fp-bar.is-kept').length, 8);
});
test('patterns: the check answer', t => { assert.equal(14 * 56, 784); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^From 14 on, because 14 × 56 = 784/); });
