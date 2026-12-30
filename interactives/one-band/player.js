// The matrix view: a convolution is an ordinary layer with most weights zero and the rest shared.
//
// Inputs stand above the table of weights, outputs beside it. The tracked object is the window: it
// fills one row for each place. The counts are the numbers of cells and of different weights.
window.BookScene('one-band-excerpt', ({numbers, span, clamp01, num}) => {
  const [usual] = numbers('inputs'), [wide3] = numbers('window'), rowsFor = n => n - wide3 + 1, rows = rowsFor(usual), full = rows * usual, comma = v => String(v).replace(/\B(?=(\d{3})+$)/g, ','), zeros = n => rowsFor(n) * (n - wide3), sub = i => [...String(i + 1)].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join('');
  const steps = [
    {name: 'Predict', caption: `Six inputs, four outputs: an ordinary layer has ${full} weights. How many does a convolution need?`},
    {name: 'One place', caption: 'The window covers three inputs. Its three weights make the first output and fill one row.'},
    {name: 'Slide', caption: 'It moves on by one, and the same three weights fill the next row.'},
    {name: 'Zeros', caption: `${zeros(usual)} of the ${full} cells stay zero, because each output sees only three inputs.`},
    {name: 'Shared', caption: `The other ${rows * wide3} cells repeat the same three weights. So 3 numbers replace ${full}.`},
    {name: 'Takeaway', caption: 'A convolution is an ordinary layer: most weights are zero, and the others are shared.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 300], font: 16, x: 12, across: 318, most: [53, 44], top: 92, tall: 190, input: [44, 32], notes: [448, 84, 74], value: 24},
      narrow: {viewBox: [330, 372], font: 13.5, x: 6, across: 276, most: [46, 40], top: 78, tall: 176, input: [34, 28], notes: [6, 292, 46], value: 18}
    },
    lit: {'bd-table': [2, 3], 'bd-few': [4]},
    state: (step, f) => ({n: usual, dense: step === 0 ? 1 : step === 1 ? 1 - span(f, 0.02, 0.2) : 0, filled: step === 0 ? 0 : step === 1 ? span(f, 0.3, 0.5) : step === 2 ? 1 + (rows - 1) * clamp01((f - 0.05) / 0.75) : rows, window: step === 1 || step === 2 ? 1 : 0, zero: step === 3 ? 1 : 0, shared: step < 4 ? 0 : 1, asked: step === 0}),
    dial: {value: s => s.n, set: (s, n) => ({n, dense: 0, filled: rowsFor(n), window: 0, zero: 0, shared: 1, asked: false}), text: n => `${Math.round(n)} inputs`},
    publish: s => ({count: s.n, rows: Math.floor(s.filled + 1e-9), cells: rowsFor(s.n) * s.n}),
    label: s => `A table of ${rowsFor(s.n)} rows and ${s.n} columns of weights.` + (s.asked ? ' Every cell has its own weight.' : ` ${Math.floor(s.filled + 1e-9)} rows hold the three weights of the window, each row one place further to the right.`) + (s.shared ? ` ${comma(rowsFor(s.n) * s.n)} cells, 3 different weights.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, n = s.n, R = rowsFor(n), w = Math.min(m.most[0], m.across / n), h = Math.min(m.most[1], m.tall / R), named = w > 30 && h > 20, gap = w > 14 && h > 10 ? 2 : w > 7 && h > 4 ? 1 : 0, X = c => m.x + c * w, Y = r => m.top + r * h, done = Math.floor(s.filled + 1e-9), [iy, ih] = m.input;
      pen.text(m.x, iy - 12, 'inputs', 'm-input m-strong', {anchor: 'start', size: m.font}); for (let c = 0; c < n; c++) { pen.rect(num(X(c) + gap / 2), iy, num(w - gap), ih, 'bd-input', {rx: named ? 4 : 0}); if (named) pen.text(X(c) + w / 2, iy + ih / 2 + 5, `x${sub(c)}`, 'm-strong', {size: wide ? 16 : 14}); }
      for (let r = 0; r < R; r++) { const on = r < s.filled || r < done; for (let c = 0; c < n; c++) { const k = c - r, inside = k >= 0 && k < wide3, filled = r < done; pen.rect(num(X(c) + gap / 2), num(Y(r) + gap / 2), num(w - gap), num(h - gap), `bd-cell ${s.dense > 0.5 ? 'is-own' : filled ? inside ? `is-${k}` : `is-zero${s.zero ? ' is-shown' : ''}` : 'is-empty'}`, {rx: named ? 3 : 0, 'data-mark': `cell-${r}-${c}`}); if (named && s.dense > 0.5) pen.text(X(c) + w / 2, Y(r) + h / 2 + 5, 'w', 'm-note', {size: wide ? 15 : 13}); else if (named && filled) pen.text(X(c) + w / 2, Y(r) + h / 2 + 5, inside ? `v${sub(k)}` : '0', inside ? 'm-strong' : 'm-note', {size: wide ? 16 : 14}); }
        if (named) pen.text(X(n) + 9, Y(r) + h / 2 + 5, `h${sub(r)}`, on || s.dense > 0.5 ? 'm-pred m-strong' : 'm-note', {anchor: 'start', size: wide ? 17 : 14.5}); }
      if (s.window) { const at = Math.max(0, Math.min(R - 1, s.filled - 1)); pen.rect(num(X(at) - 1), iy - 3, num(wide3 * w + 2), ih + 6, 'bd-window', {rx: 6, 'data-mark': 'window'}); if (done > 0) pen.rect(num(X(at) - 1), num(Y(at) - 1), num(wide3 * w + 2), num(h + 2), 'bd-window', {rx: 6}); }
      const [nx, ny, pitch] = m.notes, note = (i, name, value, cls, key) => { const y = ny + i * pitch; pen.text(nx, y, name, 'm-note', {anchor: 'start', size: wide ? 15 : 13.5}); pen.text(nx, y + (wide ? 28 : 21), value, `${cls} m-strong`, {anchor: 'start', size: m.value, value: key}); };
      note(0, 'ordinary layer', `${comma(R * n)} weights`, 'm-strong', 'dense'); if (s.asked) note(1, 'convolution', '?', 'm-strong', 'asked'); else if (s.shared) note(1, 'convolution', `${wide3} weights`, 'm-param', 'shared'); if (s.zero) note(1, 'cells that are zero', `${zeros(n)} of ${R * n}`, 'm-strong', 'zeros');
    }
  };
});
