// BatchNorm averages down a column of tokens, LayerNorm along the row of one token.
//
// One table, colored by size. Only the numbers that an average uses are written out, and each
// average stands at the end of its own column or row. The tracked objects are these two averages:
// doubling the token below changes the first and leaves the second alone. The panel's data-fixture
// and data-variant hold the chapter's tensor and the token that is doubled.
window.BookScene('layernorm-axis-excerpt', ({root, span}) => {
  const {input, selected, eps} = JSON.parse(root.dataset.fixture), {neighbor, factor, feature} = JSON.parse(root.dataset.variant);
  const rows = input.flatMap((text, b) => text.map((values, t) => ({b, t, values}))), at = ([b, t]) => rows.findIndex(row => row.b === b && row.t === t), mine = at(selected), other = at(neighbor), mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  const read = grow => { const values = rows.map((row, r) => r === other ? row.values.map(v => v * (1 + (factor - 1) * grow)) : row.values), own = values[mine], mu = mean(own), spread = Math.sqrt(mean(own.map(v => (v - mu) ** 2)) + eps); return {values, row: mu, column: mean(values.map(v => v[feature])), output: own.map(v => (v - mu) / spread)}; };
  const show = v => String(Number(v.toFixed(1))).replace('-', '−'), fine = v => v.toFixed(2).replace('-', '−'), before = read(0), after = read(1);
  const names = rows.map((row, r) => r === mine ? 'this token' : r === other ? 'token below' : '');
  const steps = [
    {name: 'Predict', caption: 'Double the token below this one. Will this token’s output change?'},
    {name: 'Column', caption: 'BatchNorm averages down a column, so it mixes different tokens.'},
    {name: 'Row', caption: 'LayerNorm averages along a row, so it uses this token alone.'},
    {name: 'Double', caption: `The token below doubles: the column average jumps to ${show(after.column)}, the row average stays ${show(after.row)}.`},
    {name: 'Takeaway', caption: 'LayerNorm depends on the token alone. BatchNorm depends on the other tokens too.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 306], font: 16, x: 150, y: 34, w: 80, h: 50, row: [522, 50, 82], column: [150, 288, 326], big: 28},
      narrow: {viewBox: [330, 282], font: 13.5, x: 92, y: 42, w: 42, h: 42, row: [328, 20, 71], column: [92, 254, 237], big: 23}
    },
    lit: {'la-mean': [2, 3]},
    state: (step, f) => ({column: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.45) : 1, row: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.45) : 1, grow: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1, focus: step === 1 ? 'column' : step === 2 ? 'row' : ''}),
    publish: s => { const now = read(s.grow); return {rowMean: now.row, columnMean: now.column, output: JSON.stringify(now.output)}; },
    label: s => { const now = read(s.grow); return `Four tokens with four numbers each. This token: ${now.values[mine].map(show).join(', ')}.` + (s.column === 1 ? ` Column average ${show(now.column)}.` : '') + (s.row === 1 ? ` Row average ${show(now.row)}.` : ''); },
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, now = read(s.grow), many = now.values[0].length, tall = rows.length * m.h, right = m.x + many * m.w, quiet = name => s.focus && s.focus !== name ? 0.35 : 1, steady = s.grow === 0 || s.grow === 1, Y = r => m.y + (r + 0.5) * m.h;
      now.values.forEach((values, r) => {
        if (names[r]) pen.text(m.x - 12, Y(r) + 5, names[r], r === mine ? 'm-strong la-row-text' : 'm-strong', {anchor: 'end', size: wide ? 16 : 13.4});
        // Each cell is tinted by the size of its number, on one scale for the whole table.
        values.forEach((v, k) => { const x = m.x + k * m.w, tint = Math.min(1, Math.abs(v) / 150) ** 0.7; pen.rect(x + 1.5, Y(r) - m.h / 2 + 1.5, m.w - 3, m.h - 3, 'la-cell'); pen.rect(x + 1.5, Y(r) - m.h / 2 + 1.5, m.w - 3, m.h - 3, r === other && s.grow ? 'la-tint is-changed' : 'la-tint', {opacity: 0.06 + 0.52 * tint, 'data-mark': `cell-${r}-${k}`, 'data-number': steady || r !== other ? show(v) : undefined}); if (r === mine || k === feature) pen.text(x + m.w / 2, Y(r) + 7, show(steady || r !== other ? v : Math.round(v)), 'm-strong', {size: wide ? 20 : 16.5, value: `cell-${r}-${k}`}); });
      });
      const rest = names.map((name, r) => name ? -1 : r).filter(r => r >= 0); pen.text(m.x - 12, (Y(rest[0]) + Y(rest[rest.length - 1])) / 2 + 5, 'other text', 'm-note', {anchor: 'end', size: wide ? 16 : 13.4});
      if (s.column) pen.rect(m.x + feature * m.w, m.y, m.w, tall * s.column, 'la-column', {rx: 5, opacity: quiet('column'), 'data-mark': 'column'}); if (s.row) pen.rect(m.x, Y(mine) - m.h / 2, many * m.w * s.row, m.h, 'la-row', {rx: 5, opacity: quiet('row'), 'data-mark': 'row'});
      if (step === 0) pen.rect(m.x, Y(mine) - m.h / 2, many * m.w, m.h, 'la-row', {rx: 5});
      if (step === 0 || s.grow === 1) pen.text(right + (wide ? 26 : 22), Y(other) + 6, '× 2', 'la-changed-text m-strong', {size: wide ? 19 : 15.5});
      const verdict = (value, old) => [value === old ? 'the same' : `was ${show(old)}`, value === old ? 'm-pred m-strong' : 'la-changed-text m-strong'], shown = v => show(steady ? v : Math.round(v));
      if (s.column === 1) {
        const [x, y, at] = m.column, mid = m.x + (feature + 0.5) * m.w, top = m.y + tall + 5; pen.arrow(mid, top, mid, top + (wide ? 22 : 20), 'la-lead la-column-lead', {head: 10}); pen.text(x, y, 'BatchNorm: average', 'm-strong la-column-text', {anchor: 'start', size: wide ? 17 : 14}); pen.text(at, y + 2, shown(now.column), 'm-strong', {anchor: 'start', size: m.big, value: 'column-mean'});
        if (s.grow === 1) { const [text, cls] = verdict(now.column, before.column); pen.text(at + (wide ? 46 : 36), y, text, cls, {anchor: 'start', size: wide ? 18 : 15, value: 'column-mean-verdict'}); }
      }
      if (s.row === 1) {
        const [x, y, at] = m.row, lead = right + 5; pen.arrow(lead, Y(mine), lead + (wide ? 34 : 18), Y(mine), 'la-lead la-row-lead', {head: 10}); pen.text(x, y, 'LayerNorm: average', 'm-strong la-row-text', {anchor: wide ? 'start' : 'end', size: wide ? 17 : 14}); const vx = wide ? x : lead + 24; pen.text(vx, at, shown(now.row), 'm-strong', {anchor: 'start', size: m.big, value: 'row-mean'});
        if (s.grow === 1) { const [text, cls] = verdict(now.row, before.row); pen.text(wide ? vx + 30 : 328, wide ? at - 2 : at + 19, text, cls, {anchor: wide ? 'start' : 'end', size: wide ? 18 : 13.5, value: 'row-mean-verdict'}); }
      }
    }
  };
});
