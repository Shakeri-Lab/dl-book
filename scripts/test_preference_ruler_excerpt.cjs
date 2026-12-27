#!/usr/bin/env node
// Test-only checks for the Chapter 18 preference scene. Nothing here ships. The chance is
// recomputed as the share of two exponentials, which a common shift must cancel.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'preference-ruler', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /the scores are 38 and 36\. The ruler slides/, anchors: ['preference-ruler-playback-help'], wide: [713, 326], narrow: [330, 330]});
registerDialTests(NAME, {probe: 10, read: f => f.root.dataset.add});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const wins = (a, c) => Math.exp(a) / (Math.exp(a) + Math.exp(c));
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent.replace('−', '-');
const under = (f, name) => { const x = Number(f.$(`[data-mark="answer-${name}"]`).getAttribute('cx')); return [...f.root.querySelectorAll('[data-drawing] [data-value^="tick-"]')].filter(n => Math.abs(Number(n.getAttribute('x')) - x) < 0.01).map(n => Number(n.textContent.replace('−', '-')))[0]; };

test('ruler: the scores and the shift are the chapter\'s', t => { const f = fixture(t, NAME), source = chapterSource(NAME), d = f.root.dataset; assert(source.includes(`transitive_scores = torch.tensor([${JSON.parse(d.scores).map(v => v.toFixed(1)).join(', ')}])`) && source.includes(`fitted_transitive + ${Number(d.shift).toFixed(1)})`)); });
test('ruler: the answers stand over their scores before and after the shift', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); const place = Number(f.$('[data-mark="answer-A"]').getAttribute('cx')); assert.deepEqual([under(f, 'A'), under(f, 'C')], [1, -1]); f.seek(end(3)); assert.deepEqual([under(f, 'A'), under(f, 'C')], [38, 36]); close(Number(f.$('[data-mark="answer-A"]').getAttribute('cx')), place, 1e-6);
});
test('ruler: the gap and the chance survive every shift', t => {
  const f = fixture(t, NAME, {width: 713}), knob = f.$('[data-dial] input'); f.load(); f.open(); f.seek(end(2)); assert.equal(text(f, 'chance'), `${Math.round(100 * wins(1, -1))}%`);
  for (let add = 0; add <= 37; add++) { knob.value = String(add); knob.dispatchEvent(new f.w.Event('input', {bubbles: true})); close(Number(f.root.dataset.chance), wins(1 + add, -1 + add), 1e-12); assert.equal(text(f, 'gap'), 'gap 2'); } close(Number(f.$('[data-mark="chance"]').getAttribute('width')), 433 * wins(1, -1), 1e-3); assert.equal(wins(1, -1).toFixed(3), '0.881');
});
test('ruler: only the ruler moves during the shift', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const d = () => f.$('[data-mark="gap"]').getAttribute('d'); f.seek(end(2)); const before = d(); for (let time = scene.beats[3]; time < scene.duration; time += 0.5) { f.seek(time); assert.deepEqual(d().match(/-?[\d.]+/g).map(v => Number(v).toFixed(2)), before.match(/-?[\d.]+/g).map(v => Number(v).toFixed(2))); } });
test('ruler: doubling the scores does change the chance, as the check says', t => { assert.equal(Math.round(100 * wins(2, -2)), 98); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^Yes\. The gap doubles to 4, and the chance rises from 88% to 98%/); });
