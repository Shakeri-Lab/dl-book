// Gradients add up: a weight that never clears its gradient swings for ever.
//
// Two runs on one bowl, from the same start and with the same rate. The tracked object is the stored
// gradient. One run clears it before every step, the other one keeps adding. The bowl, the start and
// the rate are made up; the two update rules are those of the chapter.
window.BookScene('old-gradient-excerpt', ({numbers, span, clamp01, num}) => {
  const [start] = numbers('start'), [rate] = numbers('rate'), [rounds] = numbers('steps'), [low, over] = numbers('marks'), good = [[start, 0]], bad = [[start, 0]];
  for (let t = 0; t < rounds; t++) { const w = good[t][0]; good.push([w - rate * w, w]); const [v, store] = bad[t], sum = store + v; bad.push([v - rate * sum, sum]); }
  const at = (run, t) => { const k = Math.min(rounds, Math.floor(t + 1e-9)), f = Math.max(0, t - k); return f > 0 ? run[k].map((v, j) => v + (run[k + 1][j] - v) * f) : run[k]; }, show = v => { const t = v.toFixed(2); return (Number(t) === 0 ? '0.00' : t).replace('-', '−'); };
  const steps = [
    {name: 'Predict', caption: 'Training clears the old gradient before every step. What happens if one forgets it?'},
    {name: 'Cleared', caption: 'With clearing, every step uses only the newest gradient. The weight rolls to the bottom.'},
    {name: 'Added', caption: 'Without clearing, each new gradient is added to the old ones. The steps grow.'},
    {name: 'Past it', caption: 'At the bottom the new gradient is zero, but the store is full: it shoots past.'},
    {name: 'Swing', caption: 'So it swings from side to side and never comes to rest.'},
    {name: 'Takeaway', caption: 'The backward pass adds to what is stored. Clear the gradient before every step.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 326], font: 16, bowl: [10, 330, 24, 186], store: [10, 236, 320, 46], plot: [404, 700, 30, 276], r: 9},
      narrow: {viewBox: [330, 410], font: 13.5, bowl: [6, 324, 14, 130], store: [6, 168, 318, 38], plot: [40, 322, 268, 372], r: 8}
    },
    lit: {'og-add': [2, 3]},
    state: (step, f) => ({good: step === 0 ? 0 : step === 1 ? rounds * span(f, 0.05, 0.85) : rounds, bad: step < 2 ? 0 : step === 2 ? low * clamp01((f - 0.06) / 0.72) : step === 3 ? low + (over - low) * clamp01((f - 0.12) / 0.66) : step === 4 ? over + (rounds - over) * clamp01((f - 0.02) / 0.86) : rounds, both: step >= 2 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.both ? s.bad : s.good, set: (s, t) => ({good: Math.round(t), bad: Math.round(t), both: 1, asked: false}), text: t => `${Math.round(t)} ${Math.round(t) === 1 ? 'step' : 'steps'}`},
    publish: s => ({steps: num(s.both ? s.bad : s.good), cleared: at(good, s.good).map(v => v.toFixed(6)).join(' '), added: at(bad, s.bad).map(v => v.toFixed(6)).join(' ')}),
    label: s => s.both ? `After ${Math.round(s.bad)} steps without clearing the weight stands at ${show(at(bad, s.bad)[0])} and ${show(at(bad, s.bad)[1])} is stored.` : `After ${Math.round(s.good)} steps with clearing the weight stands at ${show(at(good, s.good)[0])}.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [x0, x1, y0, y1] = m.bowl, reach = 2.7, X = w => (x0 + x1) / 2 + w / reach * (x1 - x0) / 2, Y = w => y1 - w * w / (reach * reach) * (y1 - y0), a = at(good, s.good), b = at(bad, s.bad);
      pen.path('M' + Array.from({length: 41}, (_, i) => -reach + i * reach / 20).map(w => `${num(X(w))} ${num(Y(w))}`).join('L'), 'og-bowl'); pen.text(wide ? X(0) : X(0), y0 + (wide ? 8 : 6), 'loss of one weight', 'm-note', {size: m.font}); const ball = (w, cls, id) => pen.circle(X(w), Y(w) - m.r, m.r, `og-ball ${cls}`, {'data-mark': id}); ball(a[0], 'is-good', 'good'); if (s.both) ball(b[0], 'is-bad', 'bad');
      if (s.asked) { pen.text((m.plot[0] + m.plot[1]) / 2, (m.plot[2] + m.plot[3]) / 2 + 10, '?', 'm-strong', {size: 34}); return; }
      // What is stored when the step is taken, drawn from the middle to its side.
      const [sx, sy, long, pitch] = m.store, unit = long / 2 / 6.2, line = (i, word, v, cls, tone, id) => { const y = sy + i * pitch, mid = sx + long / 2; pen.text(sx, y - 7, word, `${tone} m-strong`, {anchor: 'start', size: m.font}); pen.text(sx + long, y - 7, show(v), 'm-strong', {anchor: 'end', size: wide ? 18 : 15.5, value: id}); pen.rect(sx, y, long, wide ? 16 : 13, 'og-track', {rx: 3}); pen.rect(v > 0 ? mid : mid + v * unit, y, Math.abs(v) * unit, wide ? 16 : 13, `og-bar ${cls}`, {'data-mark': id}); pen.line(mid, y - 2, mid, y + (wide ? 18 : 15), 'og-zero'); }; line(0, 'stored, cleared each time', a[1], 'is-good', 'm-pred', 'stored-good'); if (s.both) line(1, 'stored, never cleared', b[1], 'is-bad', 'm-loss', 'stored-bad');
      const [p0, p1, q0, q1] = m.plot, T = t => p0 + t / rounds * (p1 - p0), W = w => (q0 + q1) / 2 - w / 2.3 * (q1 - q0) / 2; pen.line(p0, W(0), p1, W(0), 'og-rest'); pen.line(p0, q0 - 4, p0, q1, 'm-axis'); pen.text(p0 - (wide ? 30 : 34), q0 - (wide ? 14 : 12), 'weight', 'm-param m-strong', {anchor: 'start', size: m.font}); for (const w of [-2, 0, 2]) pen.text(p0 - 7, W(w) + 5, String(w).replace('-', '−'), 'm-note', {anchor: 'end', size: m.font}); pen.text(p1, q1 + (wide ? 26 : 22), `${rounds} steps`, 'm-note', {anchor: 'end', size: m.font});
      const trace = (run, t, cls, id) => { const k = Math.floor(t + 1e-9), pts = run.slice(0, k + 1).map(([w], i) => [T(i), W(w)]); if (t > k) pts.push([T(t), W(at(run, t)[0])]); if (pts.length > 1) pen.path('M' + pts.map(p => p.map(num).join(' ')).join('L'), `og-trace ${cls}`, {'data-mark': id}); pen.circle(...pts[pts.length - 1], wide ? 6 : 5, `og-ball ${cls}`); }; trace(good, s.good, 'is-good', 'trace-good'); if (s.both) trace(bad, s.bad, 'is-bad', 'trace-bad');
    }
  };
});
