#!/usr/bin/env node
// Test-only checks for the Chapter 7 matrix scene. Nothing here ships. The
// table is rebuilt by sliding a window over unit inputs, one column at a time.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'one-band', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Twelve of the 24 cells are zero/, anchors: ['one-band-playback-help'], wide: [713, 300], narrow: [330, 372]});
registerDialTests(NAME, {probe: 17, read: f => f.root.dataset.count});

// Feed the inputs one by one through a sliding window; what comes out is a column of the table.
const table = n => { const columns = Array.from({length: n}, (_, c) => { const x = Array(n).fill(0); x[c] = 1; return Array.from({length: n - 2}, (_, r) => [1, 2, 3].reduce((sum, v, k) => sum + v * x[r + k], 0)); }); return Array.from({length: n - 2}, (_, r) => columns.map(col => col[r])); };
const kind = n => { const m = n.getAttribute('class').match(/is-([012])\b/); return m ? Number(m[1]) + 1 : n.classList.contains('is-zero') ? 0 : null; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('band: the sizes are the chapter\'s', t => { const d = fixture(t, NAME).root.dataset; assert.equal(d.inputs, '6'); assert.equal(d.window, '3'); assert(chapterSource(NAME).includes('weight_ids[row, row:row + 3] = torch.tensor([1, 2, 3])')); });
test('band: the cells are the table of the sliding window, for every number of inputs', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const n of [4, 6, 9, 10, 23, 40]) { drag(f, n); const T = table(n); T.forEach((row, r) => row.forEach((v, c) => assert.equal(kind(f.$(`[data-mark="cell-${r}-${c}"]`)), v, `${n}: ${r},${c}`))); assert.equal(f.root.querySelectorAll('[data-mark^="cell-"]').length, n * (n - 2)); assert.equal(text(f, 'dense'), `${(n * (n - 2)).toLocaleString('en-US')} weights`); assert.equal(text(f, 'shared'), '3 weights'); assert(!f.$('[data-drawing]').textContent.includes('undefined')); }
});
test('band: the rows fill one by one under the window, and the counts are right', t => {
  const f = fixture(t, NAME, {width: 713}), filled = () => [0, 1, 2, 3].filter(r => kind(f.$(`[data-mark="cell-${r}-5"]`)) !== null).length; f.load(); f.open(); f.seek(end(0)); assert.equal(filled(), 0); assert.equal(text(f, 'dense'), '24 weights'); f.seek(end(1)); assert.equal(filled(), 1); f.seek(end(2)); assert.equal(filled(), 4); f.seek(end(3)); assert.equal(text(f, 'zeros'), '12 of 24'); assert.equal(table(6).flat().filter(v => v === 0).length, 12); f.seek(end(4)); assert.equal(text(f, 'shared'), '3 weights');
});
test('band: everything stays inside the picture, on both layouts', t => {
  for (const width of [713, 330]) { const f = fixture(t, NAME, {width}), [w, h] = width > 600 ? [713, 300] : [330, 372]; f.load(); f.open(); for (const n of [4, 6, 40]) { drag(f, n); for (const r of f.root.querySelectorAll('[data-drawing] rect')) { const at = k => Number(r.getAttribute(k)); assert(at('width') > 0 && at('height') > 0 && at('x') >= 0 && at('x') + at('width') <= w && at('y') + at('height') <= h, r.outerHTML); } } }
});
test('band: the check answer', t => { assert.equal(98 * 100, 9800); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /= 9,800 weights\. The convolution still has 3/); });
test('band: zeros are written only in the step that counts them', t => { const f = fixture(t, NAME, {width: 713}), zeros = () => [...f.root.querySelectorAll('[data-drawing] text')].filter(n => n.textContent === '0').length; f.load(); f.open(); for (const step of [0, 1, 2, 3, 4, 5]) { f.seek(end(step)); assert.equal(zeros(), step === 3 ? 12 : 0); } });
