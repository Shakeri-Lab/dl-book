// One query, three keys: number-by-number agreement becomes a score, and scores become shares.
//
// The query's four numbers stand above the same four numbers of each key, so a match is seen
// as equal signs in a column. Then the shares, one bar for each key, drop down and join into the
// output. The tracked objects are these three bars. The vectors are the chapter's own; every score and share is computed from the panel's data-* attributes.
window.BookScene('key-match-excerpt', ({root, numbers, span, ease}) => {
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
      wide: {viewBox: [713, 366], font: 16, cell: [74, 60], top: 32, row: 60, gap: 14, unit: 25, score: 430, share: [556, 148], out: [74, 312, 630, 40]},
      narrow: {viewBox: [330, 332], font: 13.5, cell: [46, 31], top: 30, row: 50, gap: 12, unit: 20, score: 200, share: [232, 94], out: [4, 284, 322, 36]}
    },
    lit: {'km-comparing': [1, 2], 'km-sharing': [3], 'km-mixing': [4, 5]},
    state: (step, f) => ({tint: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.6) : 1, score: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.5) : 1, share: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.5) : 1, mix: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.6) : 1}),
    publish: s => ({scores: s.score === 1 ? JSON.stringify(scores) : '', shares: s.share === 1 ? JSON.stringify(shares) : ''}),
    label: s => 'A query of four numbers above three keys of four numbers.' + (s.score === 1 ? ` Scores ${scores.map(fixed).join(', ')}.` : '') + (s.share === 1 ? ` Shares ${shares.map(percent).join(', ')}.` : '') + (s.mix === 1 ? ' The output is a blend of the three values in these shares.' : ''),
    picture(s, m, pen, step) {
      // Once the scores are read, the comparison they came from steps back.
      const wide = m.viewBox[0] > 600, [x0, w] = m.cell, across = w * query.length, rowTop = j => m.top + (j < 0 ? 0 : m.row + m.gap + j * m.row), back = step >= 3 ? 1 - 0.7 * s.share : 1, signs = step < 3;
      const strip = (list, j, cls) => { const y = rowTop(j), mid = y + m.row / 2; list.forEach((v, i) => { const tall = Math.abs(v) * m.unit; if (tall) pen.rect(x0 + (i + 0.2) * w, v > 0 ? mid - tall : mid, w * 0.36, tall, cls, {opacity: back, 'data-mark': `bar-${j}-${i}`}); }); pen.line(x0, mid, x0 + across, mid, 'km-zero', {opacity: back}); };
      keys.forEach((key, j) => key.forEach((_, i) => {
        const y = rowTop(j), p = products[j][i], on = Math.max(0, Math.min(1, s.tint * query.length - i)); pen.rect(x0 + i * w + 1.5, y + 2, w - 3, m.row - 4, 'km-cell', {rx: 4, opacity: back});
        if (p && on) { pen.rect(x0 + i * w + 1.5, y + 2, w - 3, m.row - 4, p > 0 ? 'km-for' : 'km-against', {rx: 4, opacity: (0.22 + 0.6 * Math.abs(p) / 0.72) * on * back, 'data-mark': `cell-${j}-${i}`}); if (on === 1 && signs) pen.text(x0 + (i + 1) * w - (wide ? 13 : 7), y + (wide ? 20 : 16), p > 0 ? '+' : '−', `m-strong ${p > 0 ? 'km-for-text' : 'km-against-text'}`, {size: wide ? 18 : 15}); }
      }));
      pen.rect(x0, m.top, across, m.row, 'km-query', {rx: 5, opacity: back}); strip(query, -1, 'km-query-bar'); pen.text(2, m.top + m.row / 2 + 5, 'query', 'm-input m-strong', {anchor: 'start', size: wide ? 17 : 14});
      if (step === 2) pen.rect(x0 - 3, rowTop(best), across + 6, m.row, 'km-best', {rx: 6, opacity: s.score});
      const [ox, oy, all, tall] = m.out, [hx, long] = m.share, starts = shares.map((_, j) => shares.slice(0, j).reduce((a, b) => a + b, 0)), sub = j => '₁₂₃'[j];
      keys.forEach((key, j) => {
        const mid = rowTop(j) + m.row / 2; strip(key, j, 'km-key-bar'); pen.text(2, mid + 5, `key ${j + 1}`, 'm-strong', {anchor: 'start', size: wide ? 17 : 14});
        if (s.score > 0) { const side = scores[j] < 0 ? -1 : 1, reach = Math.abs(scores[j]) * 54 * s.score; if (wide) { pen.rect(side < 0 ? m.score - reach : m.score, mid - 11, reach, 22, side < 0 ? 'km-against' : 'km-for', {rx: 2, 'data-mark': `score-${j}`}); pen.line(m.score, mid - 17, m.score, mid + 17, 'm-axis'); } if (s.score === 1) pen.text(wide ? m.score + side * (reach + 8) : m.score, mid + 6, fixed(scores[j]), 'm-strong', {anchor: wide ? (side < 0 ? 'end' : 'start') : 'middle', value: `score-${j}`, size: wide ? 17 : 14.5}); }
        if (s.share > 0) {
          // The share bar in its row; in the next step a copy of it drops down its own column and only then
          // moves over to its place in the output, so it never crosses the scores.
          const bar = long * shares[j] * s.share, t = s.mix; pen.rect(hx, mid - 13, long, 26, 'km-track', {rx: 3}); pen.rect(hx, mid - 13, bar, 26, `km-value is-${j}`, {opacity: 1 - 0.65 * t, 'data-mark': `share-${j}`}); if (s.share === 1) pen.text(hx + bar + 8, mid + 6, percent(shares[j]), 'm-strong', {anchor: 'start', value: `share-${j}`, size: wide ? 17 : 14.5});
          if (t > 0) { const down = ease(t / 0.55), over = ease((t - 0.45) / 0.55), x = hx + (ox + starts[j] * all - hx) * over, y = mid - 13 + (oy - mid + 13) * down, wideNow = long * shares[j] + (all - long) * shares[j] * over; pen.rect(x, y, wideNow, 26 + (tall - 26) * down, `km-value is-${j}`, {'data-mark': `part-${j}`}); if (t === 1) pen.text(x + wideNow / 2, y + tall / 2 + 6, wide ? `${percent(shares[j])} of value ${j + 1}` : `${percent(shares[j])} v${sub(j)}`, 'km-value-text m-strong', {size: wide ? 16.5 : 14.5, value: `part-${j}`}); }
        }
      });
      [['score', s.score, wide ? m.score + 14 : m.score, 'middle'], ['share', s.share, hx, 'start']].forEach(([name, on, x, anchor]) => { if (on > 0) pen.text(x, rowTop(0) - 11, name, 'm-note', {anchor, size: wide ? 16 : 13.5}); });
      if (s.mix > 0) pen.text(wide ? 2 : ox, wide ? oy + 26 : oy - 9, 'output', 'm-pred m-strong', {anchor: 'start', size: wide ? 17 : 14});
    }
  };
});
