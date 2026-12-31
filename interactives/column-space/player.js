// The prediction can go anywhere in the plane of the columns, and nowhere else.
//
// The tracked object is the error line between target and prediction. The panel's data-*
// attributes hold two made-up columns, the target and the path of the weights; the best
// weights are solved from the normal equations here.
window.BookScene('column-space-excerpt', ({root, numbers, span}) => {
  const [c1, c2] = JSON.parse(root.dataset.columns), y = JSON.parse(root.dataset.target), stops = JSON.parse(root.dataset.weights), [level] = numbers('elevation');
  const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0), mix = (u, v) => c1.map((x, i) => u * x + v * c2[i]);
  const g11 = dot(c1, c1), g12 = dot(c1, c2), g22 = dot(c2, c2), b1 = dot(c1, y), b2 = dot(c2, y), det = g11 * g22 - g12 * g12, best = [(b1 * g22 - b2 * g12) / det, (b2 * g11 - b1 * g12) / det];
  const missing = w => { const p = mix(...w); return y.map((v, i) => v - p[i]); }, error = w => Math.hypot(...missing(w)), shortest = error(best), show = v => v.toFixed(1);
  const steps = [
    {name: 'Predict', caption: 'A prediction is built from two feature columns. Can it always reach the target?'},
    {name: 'Build', caption: 'Scale each column by its weight and add them. That is one prediction.'},
    {name: 'Move', caption: 'Other weights move the prediction, but it never leaves the plane of the columns.'},
    {name: 'Shortest', caption: `The error is shortest, ${show(shortest)}, where it meets the plane at a right angle.`},
    {name: 'Takeaway', caption: 'What is left points straight out of the plane. No weights can remove it.'}
  ];
  // Drawing frame: the plane is laid out from the columns' own lengths and angle, and height is the distance out of it.
  const l1 = Math.sqrt(g11), l2 = Math.sqrt(g22), between = Math.acos(g12 / (l1 * l2)), face = -Math.PI / 2, d1 = [Math.cos(face - between / 2), Math.sin(face - between / 2)], d2 = [Math.cos(face + between / 2), Math.sin(face + between / 2)];
  const flat = (u, v) => [u * l1 * d1[0] + v * l2 * d2[0], u * l1 * d1[1] + v * l2 * d2[1]];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, origin: [350, 104], unit: 62, tilt: level},
      narrow: {viewBox: [330, 300], font: 13.5, origin: [163, 96], unit: 33, tilt: 50}
    },
    lit: {'cs-build': [1, 2], 'cs-right': [3, 4]},
    state: (step, f) => {
      const go = (from, to, t) => from.map((v, i) => v + (to[i] - v) * t);
      const w = step < 2 ? stops[0] : step === 2 ? (f < 0.5 ? go(stops[0], stops[1], span(f, 0.05, 0.45)) : go(stops[1], stops[2], span(f, 0.5, 0.9))) : step === 3 ? go(stops[2], best, span(f, 0.05, 0.6)) : best;
      return {w, parts: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.35) + span(f, 0.4, 0.7) : 2};
    },
    publish: s => ({place: s.w.map(v => v.toFixed(6)).join(' '), error: error(s.w)}),
    label: s => `A plane spanned by two columns, a target above it, and a prediction in it. The error is ${show(error(s.w))} long.`,
    picture(s, m, pen, step) {
      const [ox, oy] = m.origin, a = m.tilt * Math.PI / 180, wide = m.viewBox[0] > 600, at = (u, v, h = 0) => { const [x, z] = flat(u, v); return [ox + x * m.unit, oy - z * m.unit * Math.sin(a) - h * m.unit * Math.cos(a)]; };
      const [u0, u1, v0, v1] = [-0.3, 2.3, -0.4, 3.4], quad = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
      pen.path('M' + quad.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', 'cs-plane');
      for (let u = 0; u <= 2; u++) pen.line(...at(u, v0), ...at(u, v1), 'cs-grid'); for (let v = 0; v <= 3; v++) pen.line(...at(u0, v), ...at(u1, v), 'cs-grid');
      const [w1, w2] = s.w, p = at(w1, w2), top = at(best[0], best[1], shortest), left = quad[1], right = quad[3];
      pen.text(left[0], left[1] - (wide ? 34 : 46), 'column 1', 'cs-one m-strong', {anchor: 'start'}); pen.text(right[0], right[1] - (wide ? 34 : 46), 'column 2', 'cs-two m-strong', {anchor: 'end'});
      if (s.parts > 0) {
        const one = Math.min(1, s.parts), two = Math.max(0, s.parts - 1), corner = at(w1, 0);
        pen.arrow(...at(0, 0), ...at(w1 * one, 0), 'cs-arrow is-one', {head: 13}); if (two > 0) pen.arrow(...corner, ...at(w1, w2 * two), 'cs-arrow is-two', {head: 13});
        const [mx, my] = at(w1 / 2, 0), [nx, ny] = at(w1, w2 / 2);
        if (one === 1) pen.text(mx - (wide ? 10 : 2), my - (wide ? 8 : 15), `× ${show(w1)}`, 'm-param m-strong cs-halo', {anchor: 'end', value: 'w1'}); if (two === 1) pen.text(nx - 8, ny + (wide ? 24 : 20), `× ${show(w2)}`, 'm-param m-strong cs-halo', {anchor: 'end', value: 'w2'});
      }
      pen.circle(...at(0, 0), 4, 'cs-origin'); pen.line(...top, ...p, 'cs-error', {'data-mark': 'error'});
      if (step >= 3 && Math.abs(error(s.w) - shortest) < 1e-9) { const k = 0.36, e = [p[0], p[1] - k * m.unit * Math.cos(a) * 1.0], side = at(w1 - k / l1, w2); pen.path(`M${side.map(v => v.toFixed(1)).join(' ')}L${(side[0] + e[0] - p[0]).toFixed(1)} ${(side[1] + e[1] - p[1]).toFixed(1)}L${e.map(v => v.toFixed(1)).join(' ')}`, 'cs-square', {'data-mark': 'right-angle'}); }
      pen.circle(...top, 8, 'cs-target'); pen.text(top[0] + 14, top[1] + 4, 'target', 'm-target m-strong cs-halo', {anchor: 'start'});
      pen.circle(...p, 8, 'cs-prediction', {'data-mark': 'prediction'}); pen.text(p[0] + 14, p[1] + (wide ? 16 : 14), 'prediction', 'm-pred m-strong cs-halo', {anchor: 'start'});
      const far = Math.abs(top[0] - p[0]) < 20 ? 14 : 12; pen.text((top[0] + p[0]) / 2 + (p[0] >= top[0] - 1 ? far : -far), (top[1] + p[1]) / 2 + (wide ? -4 : 0), `error ${show(error(s.w))}`, 'm-loss m-strong cs-halo', {anchor: p[0] >= top[0] - 1 ? 'start' : 'end', size: wide ? 18 : 15, value: 'error'});
    }
  };
});
