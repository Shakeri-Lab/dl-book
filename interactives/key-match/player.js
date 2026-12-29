// One query, three keys: number-by-number agreement becomes a score, and scores become shares.
//
// The query's four numbers stand above the same four numbers of each key, so a match is seen
// as equal signs in a column. The tracked object is key 1, the best match. The vectors are the
// chapter's own; every score and share is computed from the panel's data-* attributes.
window.BookScene('key-match-excerpt', ({root, numbers, span}) => {
  const query = numbers('query'), keys = JSON.parse(root.dataset.keys), size = Math.sqrt(query.length);
  const products = keys.map(key => key.map((k, i) => k * query[i])), scores = products.map(row => row.reduce((a, b) => a + b, 0)), powers = scores.map(v => Math.exp(v / size)), total = powers.reduce((a, b) => a + b, 0), shares = powers.map(v => v / total), best = scores.indexOf(Math.max(...scores));
  const fixed = v => v.toFixed(2).replace('-', '−'), percent = v => `${Math.round(100 * v)}%`;
  const steps = [
    {name: 'Predict', caption: 'One query and three keys, four numbers each. Which key matches the query best?'},
    {name: 'Compare', caption: 'Multiply column by column. Equal signs count for a match, opposite signs against it.'},
    {name: 'Score', caption: `Add up each row. Key ${best + 1} scores highest, ${fixed(scores[best])}.`},
    {name: 'Share', caption: `Divide by ${size} and apply softmax. Every key gets a share of the whole.`},
    {name: 'Read', caption: 'The output blends the three stored values in these shares.'},
    {name: 'Takeaway', caption: 'Attention picks no single winner. The best match only gets the largest share.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 372], font: 16, cell: [74, 60], top: 32, row: 60, gap: 14, unit: 25, score: 424, share: 536, value: 664, out: [74, 318, 634, 38]},
      narrow: {viewBox: [330, 332], font: 13.5, cell: [48, 32], top: 30, row: 50, gap: 12, unit: 20, score: 204, share: 254, value: 304, out: [4, 284, 322, 36]}
    },
    lit: {'km-comparing': [1, 2], 'km-sharing': [3], 'km-mixing': [4, 5]},
    state: (step, f) => ({tint: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.6) : 1, score: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.5) : 1, share: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.5) : 1, mix: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.6) : 1}),
    publish: s => ({scores: s.score === 1 ? JSON.stringify(scores) : '', shares: s.share === 1 ? JSON.stringify(shares) : ''}),
    label: s => 'A query of four numbers above three keys of four numbers.' + (s.score === 1 ? ` Scores ${scores.map(fixed).join(', ')}.` : '') + (s.share === 1 ? ` Shares ${shares.map(percent).join(', ')}.` : '') + (s.mix === 1 ? ' The output is a blend of the three values in these shares.' : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [x0, w] = m.cell, across = w * query.length, rowTop = j => m.top + (j < 0 ? 0 : m.row + m.gap + j * m.row);
      const strip = (list, j, cls) => { const y = rowTop(j), mid = y + m.row / 2; list.forEach((v, i) => { const tall = Math.abs(v) * m.unit; if (tall) pen.rect(x0 + (i + 0.2) * w, v > 0 ? mid - tall : mid, w * 0.36, tall, cls, {'data-mark': `bar-${j}-${i}`}); }); pen.line(x0, mid, x0 + across, mid, 'km-zero'); };
      keys.forEach((key, j) => key.forEach((_, i) => {
        const y = rowTop(j), p = products[j][i], on = Math.max(0, Math.min(1, s.tint * query.length - i)); pen.rect(x0 + i * w + 1.5, y + 2, w - 3, m.row - 4, 'km-cell', {rx: 4});
        if (p && on) { pen.rect(x0 + i * w + 1.5, y + 2, w - 3, m.row - 4, p > 0 ? 'km-for' : 'km-against', {rx: 4, opacity: (0.22 + 0.6 * Math.abs(p) / 0.72) * on, 'data-mark': `cell-${j}-${i}`}); if (on === 1) pen.text(x0 + (i + 1) * w - (wide ? 13 : 7), y + (wide ? 20 : 16), p > 0 ? '+' : '−', `m-strong ${p > 0 ? 'km-for-text' : 'km-against-text'}`, {size: wide ? 18 : 15}); }
      }));
      pen.rect(x0, m.top, across, m.row, 'km-query', {rx: 5}); strip(query, -1, 'km-query-bar'); pen.text(2, m.top + m.row / 2 + 5, 'query', 'm-input m-strong', {anchor: 'start', size: wide ? 17 : 14});
      if (step >= 2) pen.rect(x0 - 3, rowTop(best), across + 6, m.row, 'km-best', {rx: 6, opacity: s.score});
      keys.forEach((key, j) => {
        const mid = rowTop(j) + m.row / 2; strip(key, j, 'km-key-bar'); pen.text(2, mid + 5, `key ${j + 1}`, 'm-strong', {anchor: 'start', size: wide ? 17 : 14});
        if (s.score > 0) { const side = scores[j] < 0 ? -1 : 1, long = Math.abs(scores[j]) * 54 * s.score; if (wide) { pen.rect(side < 0 ? m.score - long : m.score, mid - 11, long, 22, side < 0 ? 'km-against' : 'km-for', {rx: 2, 'data-mark': `score-${j}`}); pen.line(m.score, mid - 17, m.score, mid + 17, 'm-axis'); } if (s.score === 1) pen.text(wide ? m.score + side * (long + 8) : m.score, mid + 6, fixed(scores[j]), 'm-strong', {anchor: wide ? (side < 0 ? 'end' : 'start') : 'middle', value: `score-${j}`, size: wide ? 17 : 14.5}); }
        if (s.share > 0) { if (wide) { pen.rect(m.share, mid - 11, 106, 22, 'km-track', {rx: 3}); pen.rect(m.share, mid - 11, 106 * shares[j] * s.share, 22, 'km-share', {rx: 3, 'data-mark': `share-${j}`}); } if (s.share === 1) pen.text(wide ? m.share + 101 : m.share, mid + 6, percent(shares[j]), 'm-strong', {anchor: wide ? 'end' : 'middle', value: `share-${j}`, size: wide ? 17 : 14.5}); }
        if (s.mix > 0) { pen.rect(m.value - (wide ? 6 : 19), mid - 15, wide ? 50 : 38, 30, `km-value is-${j}`, {rx: 5}); pen.text(m.value + (wide ? 19 : 0), mid + 6, `v${'₁₂₃'[j]}`, 'km-value-text m-strong', {size: wide ? 17 : 15}); }
      });
      [['score', s.score, wide ? m.score + 14 : m.score], ['share', s.share, wide ? m.share + 53 : m.share], ['value', s.mix, wide ? m.value + 19 : m.value]].forEach(([name, on, x]) => { if (on > 0) pen.text(x, rowTop(0) - 11, name, 'm-note', {size: wide ? 15 : 13}); });
      if (s.mix > 0) { const [x, y, all, tall] = m.out; let at = x; pen.text(wide ? 2 : x, wide ? y + 25 : y - 9, 'output', 'm-pred m-strong', {anchor: 'start', size: wide ? 17 : 14}); shares.forEach((v, j) => { const long = all * v * s.mix; pen.rect(at, y, long, tall, `km-value is-${j}`, {'data-mark': `part-${j}`}); if (s.mix === 1) pen.text(at + long / 2, y + tall / 2 + 6, `${percent(v)} v${'₁₂₃'[j]}`, 'km-value-text m-strong', {size: wide ? 17 : 14.5, value: `part-${j}`}); at += long; }); }
    }
  };
});
