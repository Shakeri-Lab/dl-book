// PCA's flat line leaves less error than any tilted one, and still misses the bend.
//
// The tracked object is the line through the center. The panel's data-* attributes hold the
// chapter's curve, sampled at 16 points; errors are computed for every angle.
window.BookScene('flat-line-excerpt', ({numbers, span}) => {
  const [bend] = numbers('height'), [n] = numbers('points'), [from, to] = numbers('sweep');
  const points = Array.from({length: n}, (_, j) => { const t = -1 + (2 * j + 1) / n; return [t, bend * (t * t - 1 / 3)]; }), center = [0, 1].map(k => points.reduce((sum, p) => sum + p[k], 0) / n);
  const foot = ([x, y], a) => { const c = Math.cos(a), s = Math.sin(a), along = (x - center[0]) * c + (y - center[1]) * s; return [center[0] + along * c, center[1] + along * s]; }, rad = d => d * Math.PI / 180;
  const error = d => points.reduce((sum, p) => { const q = foot(p, rad(d)); return sum + (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; }, 0) / (n * 2), show = v => v.toFixed(3), flat = error(from), upright = error((from + to) / 2);
  const steps = [
    {name: 'Predict', caption: 'PCA puts a flat line through this curve. Would a tilted line fit better?'},
    {name: 'Error', caption: `The red lines are the errors. For the flat line they average ${show(flat)}.`},
    {name: 'Tilt', caption: `Tilt the line and the error grows, up to ${show(upright)} when it stands upright.`},
    {name: 'Flat again', caption: `Turn on until it is flat again: ${show(flat)}, the smallest error of all.`},
    {name: 'Takeaway', caption: 'PCA finds the best straight line. Only a curve could follow the bend.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 15, plot: [190, 180, 150], chart: [452, 60, 236, 200]},
      narrow: {viewBox: [330, 460], font: 13.5, plot: [165, 146, 122], chart: [48, 292, 264, 118]}
    },
    lit: {'fl-error': [1, 2, 3]},
    state: (step, f) => ({tilt: step < 2 ? from : step === 2 ? Math.round((from + to) / 2 * span(f, 0.08, 0.7)) : step === 3 ? Math.round((from + to) / 2 * (1 + span(f, 0.08, 0.7))) : to, errors: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.6) : 1, chart: step >= 2 ? 1 : 0, mine: false}),
    dial: {value: s => s.tilt, set: (s, tilt) => ({tilt, errors: 1, chart: 1, mine: true}), text: tilt => `${tilt}°, error ${show(error(tilt))}`},
    publish: s => ({tilt: s.tilt, error: Number(error(s.tilt).toFixed(6))}),
    label: s => `Sixteen points on a curve and a line through their center, tilted by ${s.tilt} degrees.` + (s.errors === 1 ? ` The error is ${show(error(s.tilt))}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [cx, cy, unit] = m.plot, at = ([x, y]) => [cx + x * unit, cy - y * unit], a = rad(s.tilt), long = 1;
      pen.path('M' + Array.from({length: 61}, (_, i) => { const t = -1 + i / 30; return at([t, bend * (t * t - 1 / 3)]).map(v => v.toFixed(1)).join(' '); }).join('L'), 'fl-curve');
      if (s.errors) points.forEach((p, i) => { const q = foot(p, a), end = [p[0] + (q[0] - p[0]) * s.errors, p[1] + (q[1] - p[1]) * s.errors]; pen.line(...at(p), ...at(end), 'fl-miss', {'data-mark': `miss-${i}`}); });
      pen.line(...at([center[0] - long * Math.cos(a), center[1] - long * Math.sin(a)]), ...at([center[0] + long * Math.cos(a), center[1] + long * Math.sin(a)]), 'fl-line', {'data-mark': 'line'});
      points.forEach(p => pen.circle(...at(p), wide ? 5.5 : 5, 'fl-point'));
      if (s.errors === 1) pen.text(cx + (wide ? 104 : 84), wide ? 316 : 256, `error ${show(error(s.tilt))}`, 'm-loss m-strong', {size: wide ? 20 : 17, value: 'error'});
      if (!s.chart) return;
      const [x0, y0, w, h] = m.chart, X = d => x0 + (d - from) / (to - from) * w, Y = v => y0 + h - v / 0.2 * h;
      pen.text(x0, y0 - 16, 'error at every tilt', 'm-loss m-strong', {anchor: 'start'}); pen.line(x0, y0 + h, x0 + w, y0 + h, 'm-axis'); pen.line(x0, y0, x0, y0 + h, 'm-axis');
      [[from, 'flat'], [(from + to) / 2, 'upright'], [to, 'flat']].forEach(([d, name]) => { pen.line(X(d), y0 + h, X(d), y0 + h + 6, 'm-axis'); pen.text(X(d), y0 + h + 23, name, 'm-note', {anchor: d === to && !wide ? 'end' : 'middle', size: 13}); });
      const reached = s.mine ? to : s.tilt; pen.path('M' + Array.from({length: reached - from + 1}, (_, i) => `${X(from + i).toFixed(1)} ${Y(error(from + i)).toFixed(1)}`).join('L'), 'fl-trace', {'data-mark': 'trace'});
      pen.line(x0, Y(flat), x0 + w, Y(flat), 'fl-floor'); pen.text(X(90), Y(flat) + 18, `flat: ${show(flat)}`, 'm-pred m-strong', {value: 'flat'}); if (reached >= 90) pen.text(X(90), Y(upright) - 10, show(upright), 'm-loss m-strong', {value: 'upright'});
      pen.circle(X(s.tilt), Y(error(s.tilt)), 7, 'fl-here', {'data-mark': 'here'});
    }
  };
});
