#!/usr/bin/env node
// Test-only checks for the Chapter 12 bandwidth scene. Nothing here ships. The
// two error parts are rebuilt from the weights in another arrangement and compared with the
// errors that the chapter printed from 1,000 random draws.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'how-smooth', scene = entry(NAME);
const fs = require('node:fs'), path = require('node:path');
registerSceneSuite(NAME, {witness: /0\.011 from the noise and 0\.013 in the shape, 0\.024 in all/, anchors: ['how-smooth-playback-help'], wide: [713, 330], narrow: [330, 420]});
registerDialTests(NAME, {probe: 0.5, read: f => f.root.dataset.h});

const truth = x => Math.sin(1.5 * x) + 0.3 * Math.cos(4 * x), GRID = Array.from({length: 241}, (_, i) => -2.9 + i * 5.8 / 240);
const parts = (keys, noise, h) => { let miss = 0, jump = 0; for (const q of GRID) { let sum = 0, square = 0, blend = 0; const near = Math.min(...keys.map(k => Math.abs(q - k))); for (const k of keys) { const a = Math.exp((near * near - (q - k) * (q - k)) / (2 * h * h)); sum += a; square += a * a; blend += a * truth(k); } miss += (blend / sum - truth(q)) ** 2 / GRID.length; jump += noise * noise * square / (sum * sum) / GRID.length; } return {miss, jump}; };
const printed = () => { const md = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../_freeze/chapters/part4/12-kernel-regression/execute-results/html.json'), 'utf8')).result.markdown; return [...md.matchAll(/^(\d\.\d\d)   (\d\.\d{4})   (\d\.\d{4})   (\d\.\d{4})   (\d\.\d{4})$/gm)].map(m => m.slice(1).map(Number)); };
const declared = f => ({keys: numbers(f.root.dataset.keys), values: numbers(f.root.dataset.values), noise: Number(f.root.dataset.noise), widths: numbers(f.root.dataset.widths)});
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, minus = v => String(v).replace('-', '−');
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('width: the sample is the chapter\'s size, noise and curve, and the exact errors match its printed ones', t => {
  const f = fixture(t, NAME), d = declared(f), rows = printed(); assert.equal(rows.length, 8); assert.equal(d.keys.length, 60); assert.equal(d.values.length, 60); assert(d.keys.every((k, i) => Math.abs(k) <= 3 && (!i || k >= d.keys[i - 1]))); assert(chapterSource(NAME).includes(`0.0, ${d.noise}, size=keys.size`));
  for (const [h, , miss, jump, all] of rows) { const e = parts(d.keys, d.noise, h); close(e.miss, miss, 0.0008); close(e.jump, jump, 0.0004); close(e.miss + e.jump, all, 0.0011); }
  const best = rows.map(([h]) => [parts(d.keys, d.noise, h), h]).sort((a, b) => a[0].miss + a[0].jump - b[0].miss - b[0].jump)[0][1]; assert.equal(best, d.widths[2]); const rms = Math.sqrt(d.keys.reduce((s, k, i) => s + (d.values[i] - truth(k)) ** 2, 0) / 60); assert(rms > 0.18 && rms < 0.32, `noise of the sample ${rms}`);
});
test('width: the bars and numbers are the two exact parts at every width', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); const small = v => v.toFixed(v < 0.0995 ? 3 : 2);
  for (const [step, h] of [[1, d.widths[0]], [3, d.widths[1]], [4, d.widths[2]]]) { f.seek(end(step)); const e = parts(d.keys, d.noise, h); close(Number(f.root.dataset.h), h, 1e-9); close(Number(f.root.dataset.miss), e.miss, 1e-9); close(Number(f.root.dataset.jump), e.jump, 1e-9); assert.equal(text(f, 'miss'), small(e.miss)); assert.equal(text(f, 'jump'), small(e.jump)); assert.equal(text(f, 'all'), small(e.miss + e.jump)); }
  drag(f, 0.42); const e = parts(d.keys, d.noise, 0.42); assert.equal(text(f, 'all'), small(e.miss + e.jump));
});
test('width: the drawn curve is the weighted average of the points', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open(); f.seek(end(4)); const p = f.$('[data-mark="curve-0"]').getAttribute('d').match(/-?[\d.]+/g).map(Number);
  for (let i = 0; i <= 120; i += 7) { const x = -3 + i * 0.05, a = d.keys.map(k => Math.exp(-((x - k) ** 2) / (2 * 0.18 ** 2))), y = a.reduce((s, v, j) => s + v * d.values[j], 0) / a.reduce((s, v) => s + v, 0); close(p[2 * i + 1], 158 - 66 * y, 0.1); }
});
test('width: narrow curves differ between the draws of the noise, and wide ones agree', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const spread = () => { const all = [0, 1, 2, 3, 4, 5].map(w => f.$(`[data-mark="curve-${w}"]`).getAttribute('d').match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2)); return all[0].reduce((s, _, i) => { const c = all.map(v => v[i]), m = c.reduce((a, b) => a + b, 0) / 6; return s + c.reduce((a, b) => a + (b - m) ** 2, 0) / 6; }, 0) / all[0].length; };
  f.seek(end(2)); const near = spread(); f.seek(end(3)); const far = spread(); assert(near > 8 * far, `${near.toFixed(1)} against ${far.toFixed(1)}`);
});
test('width: with ten times as many points the best width shrinks, as the check answer says', t => {
  const f = fixture(t, NAME), d = declared(f), many = Array.from({length: 600}, (_, i) => -3 + 6 * (i + 0.5) / 600), pick = keys => [0.05, 0.08, 0.12, 0.18, 0.28, 0.42].map(h => { const e = parts(keys, d.noise, h); return [e.miss + e.jump, h]; }).sort((a, b) => a[0] - b[0])[0][1]; assert(pick(many) < pick(d.keys)); assert.match(f.$('.mechanism-check p').textContent, /^It would shrink\./);
});
