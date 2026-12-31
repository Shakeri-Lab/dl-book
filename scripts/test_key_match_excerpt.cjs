#!/usr/bin/env node
// Test-only checks for the Chapter 13 query-and-keys scene. Nothing here ships. Scores
// are rebuilt from lengths and angles, and shares from pairwise score differences.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'key-match', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Key 1 gets 49%, key 2 gets 21% and key 3 gets 30%/, anchors: ['key-match-playback-help'], wide: [713, 366], narrow: [330, 332]});

const declared = f => ({query: numbers(f.root.dataset.query), keys: JSON.parse(f.root.dataset.keys)});
const long = v => Math.hypot(...v), minus = text => text.replace('-', '−');
// q·k from the law of cosines, and a share as 1 over the sum of e^(difference).
const score = (q, k) => (long(q) ** 2 + long(k) ** 2 - long(q.map((x, i) => x - k[i])) ** 2) / 2;
const share = (scores, j, root) => 1 / scores.reduce((sum, s) => sum + Math.exp((s - scores[j]) / root), 0);
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;

test('match: the query, the keys, the scores and the shares are the chapter\'s', t => {
  const {query, keys} = declared(fixture(t, NAME)), source = chapterSource(NAME), row = v => `[${v.map(x => x.toFixed(1)).join(', ')}]`;
  assert(source.includes(`query_walk = torch.tensor(${row(query)})`)); for (const key of keys) assert(source.includes(`    ${row(key)},`));
  const scores = keys.map(k => score(query, k)); assert(source.includes(`$(${scores.map(v => v.toFixed(2)).join(',')})$`)); assert(source.includes(`$(${keys.map((_, j) => share(scores, j, 2).toFixed(3)).join(',')})$`));
});
test('match: a cell is marked for or against by the signs in its column', t => {
  const f = fixture(t, NAME, {width: 713}), {query, keys} = declared(f); f.load(); f.open(); f.seek(end(0)); assert(!f.$('.km-for') && !f.$('.km-against')); f.seek(end(1));
  keys.forEach((key, j) => key.forEach((k, i) => { const node = f.$(`[data-mark="cell-${j}-${i}"]`), sign = Math.sign(k) * Math.sign(query[i]); if (!sign) assert.equal(node, null); else assert(node.classList.contains(sign > 0 ? 'km-for' : 'km-against')); }));
  assert.equal(f.root.querySelectorAll('[data-mark^="cell-0-"].km-for').length, 4, 'key 1 agrees in every column');
});
test('match: scores and shares appear in their own steps with the independent values', t => {
  const f = fixture(t, NAME, {width: 713}), {query, keys} = declared(f), scores = keys.map(k => score(query, k)); f.load(); f.open();
  f.seek(end(1)); assert.equal(text(f, 'score-0'), undefined); f.seek(end(2)); assert.deepEqual([0, 1, 2].map(j => text(f, `score-${j}`)), scores.map(v => minus(v.toFixed(2)))); assert.equal(text(f, 'share-0'), undefined);
  f.seek(end(3)); assert.deepEqual([0, 1, 2].map(j => text(f, `share-${j}`)), ['49%', '21%', '30%']); JSON.parse(f.root.dataset.shares).forEach((v, j) => close(v, share(scores, j, 2), 1e-12));
  const wide = j => Number(f.$(`[data-mark="score-${j}"]`).getAttribute('width')); close(wide(0) / wide(1), Math.abs(scores[0] / scores[1]), 1e-3);
});
test('match: the blend is cut in the three shares, and every key keeps a part', t => {
  for (const width of [713, 330]) {
    const f = fixture(t, NAME, {width}), {query, keys} = declared(f), scores = keys.map(k => score(query, k)); f.load(); f.open(); f.seek(end(3)); assert(!f.$('[data-mark="part-0"]')); f.seek(scene.duration);
    const parts = [0, 1, 2].map(j => Number(f.$(`[data-mark="part-${j}"]`).getAttribute('width'))), all = parts.reduce((a, b) => a + b, 0); parts.forEach((w, j) => { close(w / all, share(scores, j, 2), 1e-3); assert(w > 0); });
    assert.deepEqual([0, 1, 2].map(j => text(f, `part-${j}`)), width === 713 ? ['49% of value 1', '21% of value 2', '30% of value 3'] : ['49% v₁', '21% v₂', '30% v₃']);
    // The pieces are the share bars of the step before, in the same colors, and they leave no gap.
    const at = j => Number(f.$(`[data-mark="part-${j}"]`).getAttribute('x')); for (const j of [0, 1]) close(at(j) + parts[j], at(j + 1), 0.01); const bars = [0, 1, 2].map(j => Number(f.$(`[data-mark="share-${j}"]`).getAttribute('width'))); bars.forEach((w, j) => close(w / bars[0], parts[j] / parts[0], 1e-3));
  }
});
test('match: a share bar drops before it moves over, so it never crosses the scores', t => {
  for (const width of [713, 330]) { const f = fixture(t, NAME, {width}); f.load(); f.open(); for (let time = scene.beats[4]; time < scene.beats[5]; time += 0.05) { f.seek(time); for (const j of [0, 1, 2]) { const part = f.$(`[data-mark="part-${j}"]`); if (!part) continue; const at = name => Number(part.getAttribute(name)), last = Number(f.$('[data-value="score-2"]').getAttribute('y')), home = Number(f.$(`[data-mark="share-${j}"]`).getAttribute('x')); if (at('y') < last + 2) assert(at('x') > home - 1, `${width} at ${time.toFixed(2)}s`); } } }
});
test('match: once the scores are read, the comparison steps back', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const ink = () => Number(f.$('[data-mark="bar-0-0"]').getAttribute('opacity')); f.seek(end(2)); assert.equal(ink(), 1); assert(f.$('.km-for-text')); f.seek(end(3)); assert(ink() < 0.35); assert(!f.$('.km-for-text'));
});
test('match: the check answer follows when every sign of the query flips', t => {
  const f = fixture(t, NAME), {query, keys} = declared(f), scores = keys.map(k => score(query.map(v => -v), k)), shares = scores.map((_, j) => share(scores, j, 2)), answer = f.$('.mechanism-check p').textContent;
  assert.equal(shares.indexOf(Math.max(...shares)), 1); assert(answer.includes(`Key 2, with ${Math.round(100 * shares[1])}%`)); assert(answer.includes(`${scores.slice(0, 2).map(v => minus(v.toFixed(2))).join(', ')} and ${minus(scores[2].toFixed(2))}`));
  assert(answer.includes(`Key 3 gets ${Math.round(100 * shares[2])}% and key 1 gets ${Math.round(100 * shares[0])}%`));
});
