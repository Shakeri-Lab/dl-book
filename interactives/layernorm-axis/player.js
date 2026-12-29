// BatchNorm averages down a column of tokens, LayerNorm along the row of one token.
//
// One table, colored by size. The tracked objects are the two averages on the right: doubling
// the token below changes the first and leaves the second alone. The panel's data-fixture and
// data-variant hold the chapter's tensor and the token that is doubled.
window.BookScene('layernorm-axis-excerpt', ({root, span}) => {
  const {input, selected, eps} = JSON.parse(root.dataset.fixture), {neighbor, factor, feature} = JSON.parse(root.dataset.variant);
  const rows = input.flatMap((text, b) => text.map((values, t) => ({b, t, values}))), at = ([b, t]) => rows.findIndex(row => row.b === b && row.t === t), mine = at(selected), other = at(neighbor), mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  const read = grow => { const values = rows.map((row, r) => r === other ? row.values.map(v => v * (1 + (factor - 1) * grow)) : row.values), own = values[mine], mu = mean(own), spread = Math.sqrt(mean(own.map(v => (v - mu) ** 2)) + eps); return {values, row: mu, column: mean(values.map(v => v[feature])), output: own.map(v => (v - mu) / spread)}; };
  const show = v => String(Number(v.toFixed(1))).replace('-', '−'), fine = v => v.toFixed(2).replace('-', '−'), before = read(0), after = read(1);
  const names = rows.map((row, r) => r === mine ? 'this token' : r === other ? 'token below' : 'other text');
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
      wide: {viewBox: [713, 306], font: 16, x: 104, y: 36, w: 72, h: 54, cards: [[438, 36, 268, 92], [438, 144, 268, 144]], big: 26},
      narrow: {viewBox: [330, 470], font: 13.5, x: 87, y: 30, w: 53, h: 44, cards: [[4, 226, 320, 78], [4, 316, 320, 142]], big: 22}
    },
    lit: {'la-mean': [2, 3]},
    state: (step, f) => ({column: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.45) : 1, row: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.45) : 1, grow: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1, focus: step === 1 ? 'column' : step === 2 ? 'row' : ''}),
    publish: s => { const now = read(s.grow); return {rowMean: now.row, columnMean: now.column, output: JSON.stringify(now.output)}; },
    label: s => { const now = read(s.grow); return `Four tokens with four numbers each. This token: ${now.values[mine].map(show).join(', ')}.` + (s.column === 1 ? ` Column average ${show(now.column)}.` : '') + (s.row === 1 ? ` Row average ${show(now.row)}.` : ''); },
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, now = read(s.grow), tall = rows.length * m.h, quiet = name => s.focus && s.focus !== name ? 0.35 : 1, steady = s.grow === 0 || s.grow === 1;
      now.values.forEach((values, r) => {
        const y = m.y + r * m.h, me = r === mine; pen.text(m.x - 12, y + m.h / 2 + 5, names[r], me ? 'm-strong la-row-text' : r === other ? 'm-strong' : 'm-note', {anchor: 'end', size: wide ? 15 : 12.5});
        // Each cell is tinted by the size of its number, on one scale for the whole table.
        values.forEach((v, k) => { const x = m.x + k * m.w, tint = Math.min(1, Math.abs(v) / 150) ** 0.7; pen.rect(x + 1.5, y + 1.5, m.w - 3, m.h - 3, 'la-cell'); pen.rect(x + 1.5, y + 1.5, m.w - 3, m.h - 3, r === other && s.grow ? 'la-tint is-changed' : 'la-tint', {opacity: 0.06 + 0.52 * tint, 'data-mark': `cell-${r}-${k}`}); pen.text(x + m.w / 2, y + m.h / 2 + 6, show(steady || r !== other ? v : Math.round(v)), 'm-strong', {size: wide ? 18 : 15.5, value: `cell-${r}-${k}`}); });
      });
      if (s.column) pen.rect(m.x + feature * m.w, m.y, m.w, tall * s.column, 'la-column', {rx: 5, opacity: quiet('column'), 'data-mark': 'column'}); if (s.row) pen.rect(m.x, m.y + mine * m.h, 4 * m.w * s.row, m.h, 'la-row', {rx: 5, opacity: quiet('row'), 'data-mark': 'row'});
      if (step === 0) { pen.rect(m.x, m.y + mine * m.h, 4 * m.w, m.h, 'la-row', {rx: 5}); }
      if (step === 0 || s.grow === 1) pen.text(m.x + 4 * m.w + (wide ? 23 : 15), m.y + (other + 0.5) * m.h + 6, '× 2', 'la-changed-text m-strong', {size: wide ? 17 : 14});
      const card = (i, title, cls, value, old, name) => { const [x, y, w, h] = m.cards[i]; pen.rect(x, y, w, h, `la-card ${cls}`, {rx: 7}); pen.text(x + 16, y + 29, title, `m-strong ${cls}-text`, {anchor: 'start'}); pen.text(x + 16, y + (wide ? 68 : 62), show(steady ? value : Math.round(value)), 'm-strong', {anchor: 'start', size: m.big, value: name}); if (s.grow === 1) pen.text(x + 76, y + (wide ? 67 : 61), value === old ? 'the same' : `was ${show(old)}`, value === old ? 'm-pred m-strong' : 'la-changed-text m-strong', {anchor: 'start', size: wide ? 18 : 15.5, value: `${name}-verdict`}); return [x, y, w]; };
      if (s.column === 1) card(0, 'BatchNorm: column average', 'la-column', now.column, before.column, 'column-mean');
      if (s.row === 1) { const [x, y, w] = card(1, 'LayerNorm: row average', 'la-row', now.row, before.row, 'row-mean'), top = y + (wide ? 100 : 94); pen.text(x + 16, top, 'output of this token', 'm-note', {anchor: 'start', size: 14.5}); if (s.grow === 1) pen.text(x + w - 16, top, 'the same', 'm-pred m-strong', {anchor: 'end', size: 14.5}); now.output.forEach((v, k) => pen.text(x + 16 + (k + 0.5) * (w - 32) / 4, top + 28, fine(v), 'm-pred m-strong', {size: wide ? 16.5 : 16, value: `out-${k}`})); }
    }
  };
});
