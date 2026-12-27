#!/usr/bin/env node
// Test-only checks for the Chapter 10 GRU scene. Nothing here ships. The blend is recomputed
// as a walk from the candidate towards the old state.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'gru-blend', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /0\.5 × 0\.8 \+ 0\.5 × 0\.3 = 0\.55/, anchors: ['gru-blend-playback-help'], wide: [713, 320], narrow: [330, 316]});
registerDialTests(NAME, {probe: 0.25, read: f => f.root.dataset.keep});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const land = (f, keep) => { const d = f.root.dataset, a = Number(d.candidate), b = Number(d.old); return a + keep * (b - a); };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('blend: the rule and its reading of the gate are the chapter\'s', t => { fixture(t, NAME); const source = chapterSource(NAME); assert(source.includes('\\vect{h}_t = \\vect{z}_t \\odot \\vect{h}_{t-1} + (1 - \\vect{z}_t) \\odot \\tilde{\\vect{h}}_t .') && source.includes('state, so it reads as **keep**.')); });
test('blend: the new state lands where the walk ends', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  for (const [step, keep] of [[1, 1], [2, 0.5], [3, 0], [4, 0.5]]) { f.seek(end(step)); const want = land(f, keep); close(Number(f.root.dataset.state), want, 1e-9); close(Number(f.$('[data-mark="state"]').getAttribute('cx')), 56 + 600 * want, 1e-3); assert.equal(text(f, 'state'), `new state ${Number(want.toFixed(2))}`); }
});
test('blend: what is not kept is written', t => {
  const f = fixture(t, NAME, {width: 713}), knob = f.$('[data-dial] input'); f.load(); f.open();
  for (let keep = 0; keep <= 1; keep += 0.25) { knob.value = String(keep); knob.dispatchEvent(new f.w.Event('input', {bubbles: true})); close(Number(text(f, 'keep').slice(5)) + Number(text(f, 'write').slice(6)), 1, 1e-9); close(Number(f.$('[data-mark="keep"]').getAttribute('width')), 600 * keep, 1e-6); close(Number(f.root.dataset.state), land(f, keep), 1e-9); }
});
test('blend: the sum on the picture is true at every rest', t => {
  const f = fixture(t, NAME); f.load(); f.open(); for (const step of [1, 2, 3, 4]) { f.seek(end(step)); const [z, a, w, b, sum] = text(f, 'sum').match(/[\d.]+/g).map(Number); close(z * a + w * b, sum, 1e-9); close(z + w, 1, 1e-9); }
});
test('blend: the state never leaves the range of its two ends, as the check says', t => { const f = fixture(t, NAME); let h = 0; for (let k = 0; k < 200; k++) { const z = Math.abs(Math.sin(k * 7.1)), c = Math.sin(k * 3.3); h = z * h + (1 - z) * c; assert(Math.abs(h) < 1); } assert.match(f.$('.mechanism-check p').textContent, /^No\./); });
