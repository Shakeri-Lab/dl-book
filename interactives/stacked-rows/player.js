// From one query to an attention matrix: every query fills one row with its weights.
//
// Five measured points and nine places at which a value is wanted. The tracked object is the row of
// one query, first alone and then in the table of all rows. Weights follow the chapter's Gaussian rule.
window.BookScene('stacked-rows-excerpt', ({numbers, span, num}) => {
  const keys = numbers('keys'), values = numbers('values'), [first, last, count] = numbers('queries'), [h] = numbers('width'), [usual] = numbers('focus'), asks = Array.from({length: count}, (_, i) => first + (last - first) * i / (count - 1)), rows = asks.map(q => { const e = keys.map(k => Math.exp(-((q - k) ** 2) / (2 * h * h))), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); }), out = rows.map(r => r.reduce((s, a, i) => s + a * values[i], 0)), columns = keys.map((_, j) => rows.reduce((s, r) => s + r[j], 0)), pc = v => `${Math.round(100 * v)}%`, two = v => v.toFixed(2), one = v => v.toFixed(1), heavy = columns.indexOf(Math.max(...columns));
  const steps = [
    {name: 'Predict', caption: 'One query gives one average of the points. How do we get a whole curve?'},
    {name: 'One row', caption: `The query at ${one(asks[usual - 1])} weighs the five points. Write these weights as one row.`},
    {name: 'All rows', caption: 'Now ask at nine places. Every query fills its own row, without looking at the others.'},
    {name: 'Sums', caption: `Each row adds up to 100%. A column does not: point ${heavy + 1} collects ${pc(columns[heavy])}.`},
    {name: 'Values', caption: 'Each row averages the five values. The table times the values gives the whole curve.'},
    {name: 'Takeaway', caption: 'An attention matrix holds one row of weights for every query.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, plot: [14, 322, 40, 262], table: [420, 62, 46, 24], side: 704, alone: [180, 0], r: 8},
      narrow: {viewBox: [330, 424], font: 13.5, plot: [8, 322, 24, 142], table: [62, 204, 41, 19], side: 322, alone: [0, 110], r: 6.5}
    },
    lit: {'sr-row': [1, 2, 3], 'sr-val': [4]},
    state: (step, f) => ({row: step === 2 ? Math.max(1, Math.min(count, Math.ceil(count * Math.min(1, f / 0.8)))) : usual, rows: step < 1 ? 0 : step === 1 ? 1 : step === 2 ? Math.max(1, Math.min(count, Math.ceil(count * Math.min(1, f / 0.8)))) : count, only: step === 1 ? 1 : 0, light: step === 0 ? 0 : step === 1 ? span(f, 0.14, 0.45) : 1, fill: step === 0 ? 0 : step === 1 ? span(f, 0.45, 0.75) : 1, sums: step === 3 ? 1 : 0, curve: step < 4 ? 0 : step === 4 ? span(f, 0.08, 0.7) : 1, slide: step === 0 ? 0 : step === 1 ? span(f, 0, 0.12) : 1, asked: step === 0}),
    dial: {value: s => s.row, set: (s, row) => ({row: Math.round(row), rows: count, only: 0, light: 1, fill: 1, sums: 0, curve: 1, slide: 1, asked: false}), text: n => `query at ${one(asks[Math.round(n) - 1])}`},
    publish: s => ({row: s.row, rows: s.asked ? 0 : s.rows, weights: rows[s.row - 1].map(v => v.toFixed(5)).join(' '), value: out[s.row - 1].toFixed(5)}),
    label: s => s.asked ? 'Five measured points.' : `The query at ${one(asks[s.row - 1])} gives the points ${rows[s.row - 1].map(pc).join(', ')}` + (s.curve === 1 ? `, and its value is ${two(out[s.row - 1])}.` : '.'),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [p0, p1, q0, q1] = m.plot, sx = m.alone[0] * (1 - s.slide), sy = m.alone[1] * (1 - s.slide), X = k => p0 + sx + k / 6 * (p1 - p0), Y = v => q1 + sy - (v - 0.8) / 3.3 * (q1 - q0), now = rows[s.row - 1], q = asks[s.row - 1];
      pen.rect(p0 + sx, q0 + sy, p1 - p0, q1 - q0, 'sr-frame', {rx: 3}); if (s.light > 0) { pen.line(X(q), q0 + sy, X(q), q1 + sy, 'sr-query', {'data-mark': 'query'}); pen.text(X(q), q1 + sy + (wide ? 20 : 17), `query ${one(q)}`, 'm-input m-strong', {size: m.font, anchor: q < 1 ? 'start' : q > 5 ? 'end' : 'middle'}); }
      if (s.curve > 0) { const shown = Math.ceil(count * s.curve), pts = asks.slice(0, shown).map((a, i) => `${num(X(a))} ${num(Y(out[i]))}`); if (shown > 1) pen.path('M' + pts.join('L'), 'sr-curve', {'data-mark': 'curve'}); asks.slice(0, shown).forEach((a, i) => pen.circle(X(a), Y(out[i]), i === s.row - 1 ? m.r * 0.75 : m.r * 0.5, 'sr-out', {'data-mark': `out-${i + 1}`})); }
      keys.forEach((k, i) => { if (s.light > 0) pen.line(X(k), Y(values[i]), X(q), Y(values[i]), 'sr-beam', {'stroke-width': num(0.6 + 11 * now[i] * s.light), opacity: now[i] < 0.005 ? 0 : 0.55}); pen.circle(X(k), Y(values[i]), m.r, 'sr-key', {'data-mark': `key-${i + 1}`}); const over = rows.length && keys.map(c => asks.reduce((b, a, n) => Math.abs(a - c) < Math.abs(asks[b] - c) ? n : b, 0)).map(n => out[n])[i] > values[i]; pen.text(X(k), Y(values[i]) + (over ? m.r + m.font : -m.r - 5), String(i + 1), 'm-target m-strong sr-halo', {size: m.font}); });
      if (s.asked) { pen.text(X(4.2), Y(1.75), '?', 'm-strong', {size: 34}); return; } if (s.slide < 1) return;
      const [tx, ty, cw, ch] = m.table, sizeOf = wide ? 14.5 : 13.3; pen.text(tx + 2.5 * cw, ty - (wide ? 32 : 27), 'point', 'm-target m-strong', {size: m.font}); keys.forEach((_, j) => pen.text(tx + (j + 0.5) * cw, ty - 9, String(j + 1), 'm-target m-strong', {size: m.font})); pen.text(tx - 8, ty - 9, 'query', 'm-input m-strong', {anchor: 'end', size: m.font});
      rows.forEach((r, i) => { const y = ty + i * ch, here = i === s.row - 1, seen = s.only ? here : i < s.rows; pen.rect(tx, y, 5 * cw, ch - 2, 'sr-empty'); pen.text(tx - 8, y + ch / 2 + 4, one(asks[i]), here ? 'm-input m-strong' : 'm-note', {anchor: 'end', size: sizeOf}); if (!seen) return; r.forEach((a, j) => { const v = here && s.only ? a * s.fill : a; pen.rect(tx + j * cw, y, cw - 2, ch - 2, 'sr-cell', {'fill-opacity': v.toFixed(4), 'data-mark': `cell-${i + 1}-${j + 1}`}); if (here && s.fill === 1 && !s.sums) pen.text(tx + (j + 0.5) * cw - 1, y + ch / 2 + 4, pc(a), a > 0.5 ? 'sr-on m-strong' : 'm-strong', {size: sizeOf, value: `weight-${j + 1}`}); }); });
      if (s.fill === 1) { const y = ty + (s.row - 1) * ch; pen.rect(tx - 2, y - 2, 5 * cw + 2, ch + 2, 'sr-focus', {'data-mark': 'focus'}); }
      const base = ty + count * ch + (wide ? 16 : 13); if (s.sums) { pen.text(m.side, ty - 9, 'sum', 'm-note', {anchor: 'end', size: m.font}); rows.forEach((r, i) => pen.text(m.side, ty + i * ch + ch / 2 + 4, pc(r.reduce((a, b) => a + b, 0)), 'm-pred m-strong', {anchor: 'end', size: sizeOf, value: `row-sum-${i + 1}`})); columns.forEach((c, j) => pen.text(tx + (j + 0.5) * cw, base, pc(c), 'm-loss m-strong', {size: sizeOf, value: `column-sum-${j + 1}`})); pen.text(tx - 8, base, 'sum', 'm-note', {anchor: 'end', size: m.font}); }
      if (s.curve > 0) { pen.text(m.side, ty - 9, 'value', 'm-pred m-strong', {anchor: 'end', size: m.font}); out.slice(0, Math.ceil(count * s.curve)).forEach((v, i) => pen.text(m.side, ty + i * ch + ch / 2 + 4, two(v), i === s.row - 1 ? 'm-pred m-strong' : 'm-note', {anchor: 'end', size: sizeOf, value: `out-${i + 1}`})); }
    }
  };
});
