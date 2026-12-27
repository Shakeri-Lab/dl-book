// Reorder the words and every weight moves with its two words; the output does not change.
//
// The tracked object is bank's weight on river. The panel's data-* attributes hold the
// chapter's four words and weights and one new order; positions are computed here.
window.BookScene('both-axes-excerpt', ({root, numbers, span}) => {
  const words = root.dataset.tokens.split(' '), weights = root.dataset.weights.split(';').map(row => row.trim().split(/\s+/).map(Number)), order = numbers('order'), n = words.length, place = words.map((_, i) => order.indexOf(i));
  const main = 0, other = weights[main].indexOf(Math.max(...weights[main])), show = v => v.toFixed(2), Name = words[main][0].toUpperCase() + words[main].slice(1);
  const ranked = words.map((_, j) => j).sort((a, b) => weights[main][b] - weights[main][a]);
  const steps = [
    {name: 'Predict', caption: `“${Name}” gives “${words[other]}” a weight of ${show(weights[main][other])}. What changes if the words are reordered?`},
    {name: 'Rows', caption: `Reorder the rows. The row of “${words[main]}” moves as a whole.`},
    {name: 'Columns', caption: `Reorder the columns too. The ${show(weights[main][other])} follows “${words[other]}” to its new column.`},
    {name: 'Same output', caption: `“${Name}” still gives every word the same weight, so its output is the same.`},
    {name: 'Takeaway', caption: 'Attention does not see the order of the words. Position has to be added.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 344], font: 16, grid: [92, 62, 66], list: [470, 92, 42, 226]},
      narrow: {viewBox: [330, 500], font: 13.5, grid: [62, 54, 62], list: [14, 372, 30, 300]}
    },
    lit: {'ba-rows': [1], 'ba-columns': [2]},
    state: (step, f) => ({rows: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.7) : 1, columns: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.7) : 1, list: step === 0 ? 0 : 1, same: step >= 3 ? 1 : 0}),
    publish: s => ({row: s.rows === 1 ? place[main] : s.rows === 0 ? main : 'moving', column: s.columns === 1 ? place[other] : s.columns === 0 ? other : 'moving'}),
    label: s => `A grid of attention weights for the words ${words.join(', ')}. The weight of ${words[main]} on ${words[other]} is ${show(weights[main][other])}` + (s.columns === 1 ? ', now in its new row and column.' : '.'),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [gx, gy, cell] = m.grid, row = i => i + (place[i] - i) * s.rows, column = j => j + (place[j] - j) * s.columns, top = 0.7;
      pen.text(gx + n * cell / 2, gy - (wide ? 40 : 36), 'gives weight to', 'm-note', {size: wide ? 15 : 13});
      for (let i = 0; i < n; i++) {
        pen.text(gx - 10, gy + (row(i) + 0.5) * cell + 5, words[i], i === main ? 'ba-main m-strong' : 'm-input', {anchor: 'end'}); pen.text(gx + (column(i) + 0.5) * cell, gy - 12, words[i], i === other ? 'ba-other m-strong' : 'm-input');
      }
      const drawOrder = [...Array(n).keys()].filter(i => i !== main).concat(main);
      for (const i of drawOrder) for (let j = 0; j < n; j++) { const x = gx + column(j) * cell, y = gy + row(i) * cell, v = weights[i][j]; pen.rect(x + 1.5, y + 1.5, cell - 3, cell - 3, 'ba-white'); pen.rect(x + 1.5, y + 1.5, cell - 3, cell - 3, 'ba-cell', {opacity: 0.12 + 0.88 * v / top * (i === main ? 1 : 0.55), 'data-mark': `cell-${i}-${j}`}); if (i === main) pen.text(x + cell / 2, y + cell / 2 + 6, show(v), v > 0.5 ? 'ba-on m-strong' : 'm-strong', {size: wide ? 17 : 15, value: `weight-${j}`}); }
      pen.rect(gx, gy + row(main) * cell, n * cell, cell, 'ba-row', {'data-mark': 'row'}); pen.rect(gx + column(other) * cell + 5, gy + row(main) * cell + 5, cell - 10, cell - 10, 'ba-key', {'data-mark': 'key'});
      if (!s.list) return;
      const [lx, ly, gap, width] = m.list; pen.text(lx, ly - gap + 6, wide ? `output of “${words[main]}”` : `output of “${words[main]}”: its weights`, 'ba-main m-strong', {anchor: 'start'});
      ranked.forEach((j, k) => { const y = ly + k * gap, v = weights[main][j], full = width - 118; pen.text(lx, y + 5, words[j], j === other ? 'ba-other m-strong' : 'm-input', {anchor: 'start'}); pen.rect(lx + 58, y - 9, full * v / top, 18, 'ba-bar', {'data-mark': `bar-${j}`}); pen.text(lx + 58 + full * v / top + 8, y + 5, show(v), 'm-strong', {anchor: 'start', value: `share-${j}`}); });
      if (s.same) pen.text(lx, ly + n * gap + 4, 'the same as before', 'm-pred m-strong', {anchor: 'start', size: wide ? 18 : 15, value: 'verdict'});
    }
  };
});
