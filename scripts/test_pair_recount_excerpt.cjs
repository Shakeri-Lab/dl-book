#!/usr/bin/env node
// Test-only checks for the Chapter 15 pair-recount scene. Nothing here ships. The chapter's
// loop is rebuilt here on strings, the way the cell writes it, and its merges, counts and
// final pieces are compared with what the picture draws.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'pair-recount', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /the loop counts again before each one/, anchors: ['pair-recount-playback-help'], wide: [713, 322], narrow: [330, 426]});

const declared = f => ({words: f.root.dataset.words.split(' '), freq: numbers(f.root.dataset.frequencies),
  marker: f.root.dataset.endMarker, budget: Number(f.root.dataset.merges)});
function train({words, freq, marker, budget}) {
  let table = words.map(word => [...word, marker]);
  const log = [];
  for (let round = 0; round < budget; round++) {
    const counts = {};
    table.forEach((symbols, w) => { for (let i = 1; i < symbols.length; i++) { const key = `${symbols[i - 1]}+${symbols[i]}`; counts[key] = (counts[key] ?? 0) + freq[w]; } });
    const maximum = Math.max(...Object.values(counts));
    const best = Object.keys(counts).filter(key => counts[key] === maximum).sort((a, b) => {
      const [a0, a1] = a.split('+'), [b0, b1] = b.split('+');
      return a0 < b0 ? -1 : a0 > b0 ? 1 : a1 < b1 ? -1 : 1;
    })[0];
    log.push({best, maximum, counts, table});
    const [left, right] = best.split('+');
    table = table.map(symbols => symbols.reduce((out, symbol) => {
      if (symbol === right && out.at(-1) === left && !out.fused) { out[out.length - 1] = left + right; out.fused = true; } else { out.push(symbol); out.fused = false; }
      return out;
    }, []).slice());
  }
  return {log, table};
}
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const value = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('pair recount: the corpus, budget and tie-break are the chapter\'s', t => {
  const f = fixture(t, NAME), d = declared(f), source = chapterSource(NAME);
  assert(source.includes(`corpus = {${d.words.map((w, i) => `"${w}": ${d.freq[i]}`).join(', ')}}`));
  assert(source.includes(`for _ in range(${d.budget}):`) && source.includes(`(\"${d.marker}\",)`));
  assert.equal(f.root.dataset.tieBreak, 'lexicographic');
});
test('pair recount: the merges are the ones the chapter\'s cell prints', t => {
  const {log, table} = train(declared(fixture(t, NAME)));
  assert.deepEqual(log.map(round => [round.best, round.maximum]),
    [['e+s', 9], ['es+t', 9], ['est+</w>', 9], ['l+o', 7], ['lo+w', 7]]);
  assert.deepEqual(log.map(round => round.counts['w+e']), [8, 2, 2, 2, 2]);
  assert.deepEqual(log.map(round => round.counts['l+o']), [7, 7, 7, 7, undefined]);
  assert.deepEqual(table.map(row => row.join('|')), ['low|</w>', 'low|e|r|</w>', 'n|e|w|est</w>', 'w|i|d|est</w>']);
});
test('pair recount: the tiles and the merge list follow that loop, step by step', t => {
  const f = fixture(t, NAME), {log, table} = train(declared(f)); f.load(); f.open();
  const states = [...log.map(round => round.table), table].map(rows => rows.map(row => row.join('|')).join(' '));
  [0, 1, 1, 3, 4, 5, 5].forEach((merged, step) => {
    f.seek(end(step));
    assert.equal(f.root.dataset.merged, String(merged), `step ${step + 1}`);
    assert.equal(f.root.dataset.pieces, states[merged]);
    assert.equal(value(f, 'merges')?.replace(/\s*→\s*/g, ' '), merged ? log.slice(0, merged).map(r => r.best).join(' ') : undefined);
    assert.equal(f.root.querySelectorAll('[data-drawing] .pr-tile').length, states[merged].split(/[| ]/).length);
  });
});
test('pair recount: w+e falls from 8 to 2 only at the recount, and never merges', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  const read = step => { f.seek(end(step)); return [value(f, 'count-1'), value(f, 'count-2')]; };
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(read),
    [['8', '7'], ['8', '7'], ['2', '7'], ['2', '7'], ['2', '7'], ['2', 'merged'], ['gone', 'merged']]);
  f.seek(end(2)); assert.match(f.$('[data-caption]').textContent, /from 8 to 2/);
  assert(f.$('.pr-was'), 'the first count stays as an outline');
});
test('pair recount: each arc carries its word\'s count, and they add up to the board', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  for (const [step, total] of [[0, 8], [2, 2], [4, 2], [6, 0]]) {
    f.seek(end(step));
    const arcs = [...f.root.querySelectorAll('[data-drawing] [data-mark^="arc-0-"]')].map(node => d.freq[Number(node.dataset.mark.split('-')[2])]);
    assert.equal(arcs.reduce((a, b) => a + b, 0), total);
  }
});
