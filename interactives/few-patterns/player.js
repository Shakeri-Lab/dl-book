// Truncated SVD: a picture as a sum of simple patterns, the strongest ones first.
//
// The picture is a handbag from the book's data, stored as 784 gray levels in data-image. The
// tracked object is the rebuilt picture. The patterns are computed here with Jacobi rotations; the
// share of the picture is counted in squares, as in the chapter's error formula.
window.BookScene('few-patterns-excerpt', ({root, numbers, span, clamp01, num}) => {
  const [side] = numbers('side'), marks = numbers('kept'), pixels = [...root.dataset.image].map(c => parseInt(c, 16) / 15), column = c => Array.from({length: side}, (_, r) => pixels[r * side + c]);
  // One-sided Jacobi: turn the columns until all are orthogonal. Their lengths are the strengths.
  const turned = Array.from({length: side}, (_, c) => column(c)), turns = Array.from({length: side}, (_, c) => Array.from({length: side}, (_, r) => Number(r === c))), dot = (a, b) => { let sum = 0; for (let i = 0; i < side; i++) sum += a[i] * b[i]; return sum; };
  for (let sweep = 0; sweep < 30; sweep++) { let off = 0; for (let p = 0; p < side - 1; p++) for (let q = p + 1; q < side; q++) { const a = dot(turned[p], turned[p]), b = dot(turned[q], turned[q]), c = dot(turned[p], turned[q]); if (Math.abs(c) <= 1e-13 * Math.sqrt(a * b) || c === 0) continue; off++; const z = (b - a) / (2 * c), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), cos = 1 / Math.sqrt(1 + t * t), sin = cos * t; for (const [u, v] of [[turned[p], turned[q]], [turns[p], turns[q]]]) for (let i = 0; i < side; i++) { const x = u[i]; u[i] = cos * x - sin * v[i]; v[i] = sin * x + cos * v[i]; } } if (!off) break; }
  const order = turned.map((v, i) => [Math.sqrt(dot(v, v)), i]).sort((a, b) => b[0] - a[0]), strength = order.map(o => o[0]), all = strength.reduce((s, v) => s + v * v, 0), share = k => strength.slice(0, k).reduce((s, v) => s + v * v, 0) / all;
  const sums = [Array(side * side).fill(0)]; order.forEach(([, i], k) => { const next = [...sums[k]]; for (let r = 0; r < side; r++) for (let c = 0; c < side; c++) next[r * side + c] += turned[i][r] * turns[i][c]; sums.push(next); });
  const [one, some, many] = marks, need = k => 2 * side * k, percent = k => { const p = 100 * share(k); return p > 99.5 && k < side ? 'over 99%' : `${Math.round(p)}%`; };
  const steps = [
    {name: 'Predict', caption: `A picture is a table of ${side * side} numbers. Can a few simple patterns replace it?`},
    {name: 'First', caption: 'A pattern is one column times one row. The strongest gives the bag its body.'},
    {name: 'More', caption: 'The next ones add the handles and bend them into shape.'},
    {name: 'Enough', caption: `With ${many} patterns the bag is almost complete. They hold ${percent(many)} of the picture.`},
    {name: 'Strengths', caption: `The strengths fall quickly. The other ${side - many} patterns share the last ${100 - Math.round(100 * share(many))}%.`},
    {name: 'Takeaway', caption: 'The SVD sorts patterns by strength. The first few carry most of the picture.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 312], font: 16, size: 210, left: [8, 40], right: [238, 40], bars: [478, 700, 250, 196], note: [238, 278]},
      narrow: {viewBox: [330, 382], font: 13.5, size: 154, left: [3, 32], right: [173, 32], bars: [6, 324, 352, 92], note: [173, 206]}
    },
    lit: {'fp-building': [1, 2, 3], 'fp-sorting': [4]},
    state: (step, f) => ({kept: step === 0 ? 0 : step === 1 ? (f < 0.12 ? 0 : one) : step === 2 ? one + Math.min(some - one, Math.floor((some - one + 1) * clamp01((f - 0.05) / 0.75))) : step === 3 ? Math.round(some + (many - some) * span(f, 0.05, 0.6)) : many, bars: step === 4 ? 1 : step === 5 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.kept, set: (s, kept) => ({kept: Math.round(kept), bars: 1, asked: false}), text: k => `${Math.round(k)} ${Math.round(k) === 1 ? 'pattern' : 'patterns'}`},
    publish: s => ({kept: s.kept, share: share(s.kept)}),
    label: s => s.asked ? 'A picture of a handbag beside an empty frame.' : `A handbag and its copy from ${s.kept} ${s.kept === 1 ? 'pattern' : 'patterns'}, which hold ${percent(s.kept)} of the picture.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, dot2 = m.size / side, gray = (values, [x0, y0], id) => { const layers = Array.from({length: 16}, () => ''); values.forEach((v, i) => { const level = Math.round(15 * Math.min(1, Math.max(0, v))); if (level) layers[level] += `M${num(x0 + (i % side) * dot2)} ${num(y0 + Math.floor(i / side) * dot2)}h${num(dot2 + 0.15)}v${num(dot2 + 0.15)}h${num(-dot2 - 0.15)}z`; }); pen.rect(x0, y0, m.size, m.size, 'fp-paper'); layers.forEach((d, level) => { if (d) pen.path(d, 'fp-ink', {opacity: level / 15, 'data-mark': `${id}-${level}`}); }); };
      gray(pixels, m.left, 'old'); pen.text(m.left[0], m.left[1] - 12, 'the picture', 'm-strong', {anchor: 'start', size: m.font});
      if (s.kept) gray(sums[s.kept], m.right, 'new'); else pen.rect(m.right[0], m.right[1], m.size, m.size, 'fp-empty', {rx: 4}); pen.text(m.right[0], m.right[1] - 12, s.kept ? `${s.kept} ${s.kept === 1 ? 'pattern' : 'patterns'}` : 'from patterns', 'm-param m-strong', {anchor: 'start', size: m.font, value: 'kept'}); if (s.asked) pen.text(m.right[0] + m.size / 2, m.right[1] + m.size / 2 + 12, '?', 'm-strong', {size: 36});
      if (s.kept) { pen.text(m.note[0], m.note[1], `${percent(s.kept)} of the picture`, 'm-pred m-strong', {anchor: 'start', size: wide ? 18 : 14.5, value: 'share'}); if (wide) pen.text(m.left[0], m.note[1], `${side * side} numbers`, 'm-note', {anchor: 'start', size: 15}); pen.text(m.note[0], m.note[1] + (wide ? 23 : 19), `${String(need(s.kept)).replace(/\B(?=(\d{3})+$)/g, ',')} numbers`, 'm-note', {anchor: 'start', size: wide ? 15 : 13, value: 'need'}); if (!wide) pen.text(m.left[0], m.note[1], `${side * side} numbers`, 'm-note', {anchor: 'start', size: 13}); }
      if (!s.bars) return; const [x0, x1, base, tall] = m.bars, w = (x1 - x0) / side; pen.text(x0, base - tall - (wide ? 12 : 6), 'strength of each pattern', 'm-strong', {anchor: 'start', size: m.font}); strength.forEach((v, k) => { const h = Math.max(0.8, v / strength[0] * tall); pen.rect(num(x0 + k * w + 0.8), num(base - h), num(w - 1.6), num(h), `fp-bar${k < s.kept ? ' is-kept' : ''}`, {'data-mark': `bar-${k}`}); }); pen.line(x0, base, x1, base, 'm-axis'); pen.text(x0, base + 20, '1', 'm-note', {anchor: 'start', size: wide ? 15 : 13}); pen.text(x1, base + 20, String(side), 'm-note', {anchor: 'end', size: wide ? 15 : 13});
    }
  };
});
