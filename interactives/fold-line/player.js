// Depth as folding: two ReLU units stretch a line and fold it once, and every layer does it again.
//
// The picture is the graph of the output over the input. The tracked object is this graph: it is
// stretched to twice its height, and the part above the crease is folded down. That is exactly
// what the tent 2 ReLU(x) - 4 ReLU(x - 1/2) does to the output of the layers before it.
window.BookScene('fold-line-excerpt', ({numbers, ease, clamp01, num}) => {
  const [deep] = numbers('deep'), [each] = numbers('units'), pieces = n => 2 ** n, count = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], Cap = w => w[0].toUpperCase() + w.slice(1);
  const steps = [
    {name: 'Predict', caption: `Two units fold a line into two pieces. How many pieces after ${count[deep]} such layers?`},
    {name: 'Fold', caption: 'Stretch the line to twice its height, then fold the top half down. Two pieces.'},
    {name: 'Again', caption: 'The next layer does the same to the folded line. Now there are four.'},
    {name: 'Double', caption: 'Once more, and there are eight. Each layer doubles the number of pieces.'},
    {name: 'Deep', caption: `${Cap(count[deep])} layers: ${pieces(deep)} pieces from ${each * deep} units. One wide layer needs ${pieces(deep) - 1} units for that.`},
    {name: 'Takeaway', caption: 'Each layer folds everything before it, so the pieces multiply with depth.'}
  ];
  // `n` finished folds and the progress of the next one.
  const run = (from, to, t) => { const q = from + (to - from) * clamp01(t), n = Math.min(to, Math.floor(q + 1e-9)); return {n, move: n === to ? 0 : q - n}; };
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, from: 40, to: 468, base: 296, unit: 132, notes: [508, 76, 66], big: 25},
      narrow: {viewBox: [330, 392], font: 13.5, from: 26, to: 322, base: 262, unit: 116, notes: [10, 318, 0], big: 20}
    },
    lit: {'fl-tent': [1, 2, 3], 'fl-count': [4]},
    state: (step, f) => ({...(step === 0 ? {n: 0, move: 0} : step < 4 ? run(step - 1, step, (f - 0.08) / 0.68) : step === 4 ? run(3, deep, (f - 0.04) / 0.7) : {n: deep, move: 0}), wide: step >= 4 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.n, set: (s, n) => ({n: Math.round(n), move: 0, wide: 1, asked: false}), text: n => `${Math.round(n)} ${Math.round(n) === 1 ? 'layer' : 'layers'}`},
    publish: s => ({layers: s.n, pieces: pieces(s.n)}),
    label: s => s.asked ? 'A straight line from 0 to 1.' : `After ${s.n} ${s.n === 1 ? 'layer' : 'layers'} the line has ${pieces(s.n)} straight ${pieces(s.n) === 1 ? 'piece' : 'pieces'}, made by ${each * s.n} units.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, X = x => m.from + x * (m.to - m.from), Y = y => m.base - y * m.unit, up = 1 + ease(s.move / 0.45), turn = Math.cos(Math.PI * ease((s.move - 0.5) / 0.46));
      pen.line(m.from, m.base, m.to, m.base, 'm-axis'); pen.line(m.from, m.base, m.from, Y(1), 'm-axis'); pen.line(m.from, Y(1), m.from, Y(2), 'fl-spare'); for (const v of [0, 1, 2]) { if (v < 2)  pen.text(X(v), m.base + 20, String(v), 'm-note', {size: wide ? 15 : 13.5}); pen.text(m.from - 8, Y(v) + 5, String(v), 'm-note', {anchor: 'end', size: wide ? 15 : 13.5}); }
      pen.text(X(0.5), m.base + 21, 'input', 'm-input m-strong', {size: m.font}); pen.text(m.from + 8, Y(1) - 10, 'output', 'm-pred m-strong fl-halo', {anchor: 'start', size: m.font});
      if (!s.asked) { pen.line(m.from, Y(1), m.to, Y(1), 'fl-crease', {'data-mark': 'crease'}); pen.text(m.to, Y(1) - 10, 'fold here', 'm-param fl-halo', {anchor: 'end', size: m.font}); }
      // Points at every height 0, 1/2 and 1; a moving line has its middle points on the crease.
      const many = s.move > 0 ? 2 ** (s.n + 1) : 2 ** s.n, half = [0, 0.5, 1, 0.5], at = k => { if (s.move === 0) return [k / many, k % 2]; const y = half[k % 4] * up; return [k / many, y > 1 ? 1 + (y - 1) * turn : y]; }, parts = ['', ''];
      for (let k = 0; k < many; k++) { const [x1, y1] = at(k), [x2, y2] = at(k + 1), over = many > 1 && (k % 4 === 1 || k % 4 === 2) ? 1 : 0; parts[over] += `M${num(X(x1))} ${num(Y(y1))}L${num(X(x2))} ${num(Y(y2))}`; }
      parts.forEach((d, i) => { if (d) pen.path(d, `fl-line is-${i}${many > 64 ? ' is-fine' : ''}`, {'data-mark': `line-${i}`}); });
      if (s.asked) { pen.text(X(0.3), Y(0.72), '?', 'm-strong', {size: 32}); }
      const [nx, ny, pitch] = m.notes, list = [['layers', s.asked ? 0 : s.n, ''], ['units', each * s.n, ''], ['pieces', pieces(s.n), 'm-pred'], [wide ? 'units in one wide layer' : 'one wide layer', s.wide ? pieces(s.n) - 1 : null, 'm-param']];
      list.forEach(([name, value, cls], i) => { if (value === null) return; const x = wide ? nx : nx + [0, 62, 118, 194][i], y = ny + i * pitch; pen.text(x, y, name, 'm-note', {anchor: 'start', size: wide ? 16 : 13.5}); pen.text(x, y + (wide ? 29 : 26), wide || i < 3 ? String(value) : `${value} units`, `${cls} m-strong`, {anchor: 'start', size: m.big, value: ['layers', 'units', 'pieces', 'shallow'][i]}); });
    }
  };
});
