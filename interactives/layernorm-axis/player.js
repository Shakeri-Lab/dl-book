// Layer normalization: which numbers share a mean.
//
// One table of tokens by features, with two groups drawn on it: a column (BatchNorm's
// group) and a row (LayerNorm's group). The tracked object is this token's output, drawn
// as four bars. Doubling the token below moves the column's mean and leaves the bars alone.
// The panel's data-fixture and data-variant mirror the chapter's audit tensor.
window.BookScene('layernorm-axis-excerpt', ({root, span, clamp01}) => {
  const {input, selected, eps} = JSON.parse(root.dataset.fixture);
  const {neighbor, factor, feature} = JSON.parse(root.dataset.variant);
  const rows = input.flatMap((example, b) => example.map((values, t) => ({name: `ex ${b + 1}, token ${t + 1}`, b, t, values})));
  const mine = rows.findIndex(row => row.b === selected[0] && row.t === selected[1]);
  const other = rows.findIndex(row => row.b === neighbor[0] && row.t === neighbor[1]);
  const mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  // The tensor with the neighbor scaled: grow runs from 0 (as given) to 1 (doubled).
  const tensor = grow => rows.map((row, r) => r === other ? row.values.map(v => v * (1 + (factor - 1) * grow)) : row.values);
  const read = grow => {
    const values = tensor(grow), own = values[mine], mu = mean(own);
    const spread = Math.sqrt(mean(own.map(v => (v - mu) ** 2)) + eps);
    return {values, mu, spread, column: mean(values.map(v => v[feature])), output: own.map(v => (v - mu) / spread)};
  };
  const show = v => String(v).replace('-', '−');
  const fixed = (v, d) => v.toFixed(d).replace('-', '−');
  const steps = [
    {name: 'Predict', caption: 'Double the token below this one. Will this token’s output change?'},
    {name: 'Column', caption: 'BatchNorm averages down a column: one feature, over every token.'},
    {name: 'Row', caption: 'LayerNorm averages along a row: one token, over its own features.'},
    {name: 'Center', caption: 'Subtract the row’s mean, 4, so the four values sit around zero.'},
    {name: 'Scale', caption: 'Divide by the row’s spread, 2.24. This is the token’s output.'},
    {name: 'Column moves', caption: 'Now double the token below. The column’s mean jumps from 10 to 20.'},
    {name: 'Row holds', caption: 'The row’s mean is still 4, so this token’s output has not moved.'},
    {name: 'Takeaway', caption: 'LayerNorm depends on the token alone. BatchNorm depends on the other tokens too.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 300], font: 15, name: 4, x: 104, y: 40, w: 66, h: 44, mean: 378, plot: {x: 484, w: 224, zero: 196, unit: 17, top: 24}},
      narrow: {viewBox: [330, 470], font: 14, name: 2, x: 84, y: 40, w: 44, h: 40, mean: 264, plot: {x: 84, w: 176, zero: 388, unit: 15, top: 262}}
    },
    lit: {'la-mean': [2, 3, 6], 'la-spread': [4]},
    state(step, f) {
      const s = {column: 0, row: 0, center: 0, scale: 0, bars: 0, grow: 0, focus: ''};
      if (step >= 1) s.column = step === 1 ? span(f, 0.05, 0.4) : 1;
      if (step >= 2) s.row = step === 2 ? span(f, 0.05, 0.4) : 1;
      if (step >= 2) s.bars = step === 2 ? span(f, 0.45, 0.8) : 1;
      if (step >= 3) s.center = step === 3 ? span(f, 0.1, 0.65) : 1;
      if (step >= 4) s.scale = step === 4 ? span(f, 0.1, 0.65) : 1;
      if (step >= 5) s.grow = step === 5 ? span(f, 0.1, 0.7) : 1;
      s.focus = [1, 5].includes(step) ? 'column' : [2, 3, 4, 6].includes(step) ? 'row' : '';
      return s;
    },
    publish: s => { const now = read(s.grow); return {rowMean: now.mu, columnMean: now.column, output: JSON.stringify(now.output)}; },
    label(s) {
      const now = read(s.grow);
      return `Four tokens with four features each. This token: ${now.values[mine].map(show).join(', ')}.`
        + (s.column ? ` Column mean ${fixed(now.column, 0)}.` : '') + (s.row ? ` Row mean ${fixed(now.mu, 0)}.` : '')
        + (s.scale === 1 ? ` Output ${now.output.map(v => fixed(v, 2)).join(', ')}.` : '');
    },
    picture(s, m, pen, step) {
      const now = read(s.grow), cell = (r, k) => [m.x + k * m.w, m.y + r * m.h];
      const bottom = m.y + rows.length * m.h, faint = name => s.focus && s.focus !== name ? 0.35 : 1;
      rows[0].values.forEach((_, k) => pen.text(m.x + (k + 0.5) * m.w, m.y - 12, m.viewBox[0] > 600 ? `feature ${k + 1}` : `f${k + 1}`, 'm-note', {size: 13}));
      // The two groups go under the numbers.
      if (s.row > 0) { const [x, y] = cell(mine, 0); pen.rect(x, y, m.w * 4 * s.row, m.h, 'la-row', {rx: 6, opacity: faint('row')}); }
      if (s.column > 0) { const [x, y] = cell(0, feature); pen.rect(x, y, m.w, rows.length * m.h * s.column, 'la-column', {rx: 6, opacity: faint('column')}); }
      if (step === 0) { const [x, y] = cell(mine, 0); pen.rect(x, y, m.w * 4, m.h, 'la-mine', {rx: 6}); }
      rows.forEach((row, r) => {
        const y = m.y + (r + 0.5) * m.h + 5, me = r === mine;
        pen.text(m.name, y, me ? 'this token' : r === other && (step === 0 || step >= 5) ? 'token below' : row.name.replace('ex ', 'ex').replace(', token ', ' t'), me ? 'm-strong m-input' : 'm-note', {anchor: 'start', size: 13});
        now.values[r].forEach((v, k) => {
          const hot = r === other && s.grow > 0;
          pen.text(m.x + (k + 0.5) * m.w, y, show(Number.isInteger(v) || !hot ? v : Math.round(v)), `${me || hot ? 'm-strong ' : ''}${hot ? 'la-changed' : 'm-input'}`, {'data-cell': `${r}-${k}`});
        });
      });
      if (s.row === 1) {
        const y = m.y + (mine + 0.5) * m.h + 5;
        pen.text(m.mean, y, `mean ${fixed(now.mu, 0)}`, 'm-strong la-row-text', {anchor: 'start', value: 'row-mean', opacity: faint('row')});
      }
      if (s.column === 1) pen.text(m.x + (feature + 0.5) * m.w, bottom + 21, `mean ${fixed(now.column, 0)}`, 'm-strong la-column-text', {value: 'column-mean', opacity: faint('column')});
      // This token's four values, from raw to normalized, on one fixed scale.
      if (s.bars > 0) {
        const p = m.plot, gap = p.w / 4;
        const title = s.scale > 0.5 ? 'this token’s output' : s.center > 0.5 ? 'minus the mean' : 'this token’s values';
        pen.text(p.x + p.w / 2, p.top, title, 'm-note', {size: 14, opacity: s.bars});
        pen.line(p.x, p.zero, p.x + p.w, p.zero, 'm-axis', {opacity: s.bars});
        now.values[mine].forEach((raw, k) => {
          const v = (raw - now.mu * s.center) / (1 + (now.spread - 1) * s.scale), tall = v * p.unit * s.bars;
          pen.rect(p.x + (k + 0.2) * gap, tall >= 0 ? p.zero - tall : p.zero, gap * 0.6, Math.abs(tall), 'la-bar', {'data-mark': `bar-${k}`});
          const text = s.scale === 1 ? fixed(v, 2) : Number.isInteger(v) ? show(v) : fixed(v, 1);
          if (s.bars === 1) pen.text(p.x + (k + 0.5) * gap, tall >= 0 ? p.zero - tall - 8 : p.zero - tall + 19, text, `m-strong ${s.scale === 1 ? 'm-pred' : ''}`, {value: `out-${k}`});
        });
      }
    }
  };
});
