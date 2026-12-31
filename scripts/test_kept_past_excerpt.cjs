#!/usr/bin/env node
// Test-only checks for the Appendix C cache scene. Nothing here ships. The
// counts are compared with the number of colored cells and with a loop that writes word by word.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'kept-past', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /= 21 words\. The first one was computed six times/, anchors: ['kept-past-playback-help'], wide: [713, 292], narrow: [330, 404]});
registerDialTests(NAME, {probe: 17, read: f => f.root.dataset.count});

// Write n words; count what is computed with and without a store of earlier results.
const write = (n, cached) => { const store = new Set(); let computed = 0; for (let now = 1; now <= n; now++) for (let word = 1; word <= now; word++) { if (cached && store.has(word)) continue; computed++; store.add(word); } return computed; };
const cells = (f, side, kind) => f.root.querySelectorAll(`[data-drawing] .kp-cell.${kind}[data-mark^="${side}-"]`).length;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('cache: the colored cells are the words that a writer computes, for every length', t => {
  const f = fixture(t, NAME, {width: 713}); assert(chapterSource(NAME).includes('a new token cannot\nchange earlier representations.')); f.load(); f.open(); for (const n of [2, 6, 7, 23, 40]) { drag(f, n); assert.equal(cells(f, 'a', 'is-computed'), write(n, false)); assert.equal(cells(f, 'a', 'is-kept'), 0); assert.equal(cells(f, 'b', 'is-computed'), write(n, true)); assert.equal(cells(f, 'b', 'is-kept'), write(n, false) - n); assert.equal(text(f, 'plain'), `${write(n, false)} computed`); assert.equal(text(f, 'kept'), `${n} computed`); }
});
test('cache: the steps grow the first triangle, mark its first column and then grow the second', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(0)); assert.equal(cells(f, 'a', 'is-computed'), 1); assert.equal(text(f, 'plain'), undefined); f.seek(end(1)); assert.equal(text(f, 'plain'), '21 computed'); assert.equal(text(f, 'kept'), undefined); f.seek(end(2)); const mark = f.$('[data-mark="column"]'), at = k => Number(mark.getAttribute(k)), inside = [...f.root.querySelectorAll('[data-mark^="a-"]')].filter(n => Number(n.getAttribute('x')) < at('x') + at('width') - 2); assert.equal(inside.length, 6); f.seek(end(3)); assert.equal(cells(f, 'b', 'is-computed'), 6); assert.equal(cells(f, 'b', 'is-kept'), 15);
});
test('cache: only the newest word of a row is computed with a cache', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(5)); f.root.querySelectorAll('[data-mark^="b-"]').forEach(n => { const [, r, c] = n.dataset.mark.split('-').map(Number); assert.equal(n.classList.contains('is-computed'), r === c); });
});
test('cache: every cell stays inside the picture, on both layouts', t => {
  for (const width of [713, 330]) { const f = fixture(t, NAME, {width}), [w, h] = width > 600 ? [713, 292] : [330, 404]; f.load(); f.open(); for (const n of [2, 6, 40]) { drag(f, n); for (const r of f.root.querySelectorAll('[data-drawing] rect')) { const at = k => Number(r.getAttribute(k)); assert(at('width') > 0 && at('height') > 0 && at('x') >= 0 && at('x') + at('width') <= w && at('y') + at('height') <= h, r.outerHTML); } } }
});
test('cache: the numbers in the notes and the check answer hold', t => { const f = fixture(t, NAME); assert.equal(write(1000, false), 500500); assert(f.root.textContent.includes('500,500 without a cache and 1,000 with one')); assert.equal(write(10, false), 55); assert.match(f.$('.mechanism-check p').textContent, /= 55, with a cache 10\./); });
test('cache: a word is written out once, in the row where it is new', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(1)); const words = f.root.dataset.words.split(' '), shown = [...f.root.querySelectorAll('[data-drawing] text')].map(n => n.textContent).filter(s => words.includes(s)); assert.deepEqual(shown, words); f.seek(end(3)); assert.equal([...f.root.querySelectorAll('[data-drawing] text')].filter(n => words.includes(n.textContent)).length, 2 * words.length); });
