// Five small batches: they agree far from the minimum and disagree near it.
//
// One map. At a point on it, five arrows show the direction each batch suggests, all on one
// scale. The dashed circle is the batch noise; it has the same size everywhere, while the
// true gradient shrinks. The panel's data-* attributes hold twenty made-up examples, the walk
// and its learning rate; everything else is computed here.
window.BookScene('sgd-zones-excerpt', ({numbers, clamp01, span}) => {
  const xs = numbers('xs'), flat = numbers('residuals'), best = numbers('line'), start = numbers('start'), [rate] = numbers('rate'), [count] = numbers('steps'), order = numbers('order'), [size] = numbers('batch'), [arrive] = numbers('arrive');
  const batches = Array.from({length: flat.length / size}, (_, k) => xs.map((x, i) => [x, best[0] * x + best[1] + flat[k * size + i]])), all = batches.flat();
  const down = ([w, b], list) => list.reduce((g, [x, y]) => { const e = -2 * (w * x + b - y) / list.length; return [g[0] + e * x, g[1] + e]; }, [0, 0]);
  const path = [start]; for (let k = 0; k < count; k++) { const g = down(path[k], batches[order[k]]); path.push([path[k][0] + rate * g[0], path[k][1] + rate * g[1]]); }
  const noise = Math.sqrt(batches.reduce((sum, list) => sum + Math.hypot(...down(best, list)) ** 2, 0) / batches.length), spread = xs.reduce((sum, x) => sum + x * x, 0) / xs.length;
  const point = at => { const k = Math.min(count - 1, Math.floor(at + 1e-9)), rest = at - k; return path[k].map((v, i) => v + (path[k + 1][i] - v) * rest); };
  const steps = [
    {name: 'Predict', caption: 'Five small batches each suggest a direction to walk. When do they agree?'},
    {name: 'Far', caption: 'Far from the minimum, all five arrows point almost the same way.'},
    {name: 'Walk', caption: 'Walk toward the minimum, one batch per step.'},
    {name: 'Near', caption: 'Near the minimum, the same five batches point in every direction.'},
    {name: 'Takeaway', caption: 'The noise stays the same, but the true gradient fades. That is why steps must shrink.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 352], font: 16, box: [14, 12, 685, 300], origin: [142, 92], unit: 326, arrow: 68},
      narrow: {viewBox: [330, 320], font: 13.5, box: [4, 10, 322, 262], origin: [62, 92], unit: 158, arrow: 40}
    },
    lit: {'sz-true': [1], 'sz-extra': [3, 4]},
    state: (step, f) => ({at: step < 2 ? 0 : step === 2 ? arrive * clamp01((f - 0.05) / 0.85) : arrive, far: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.6) : step === 4 ? 1 : 0, near: step === 3 ? span(f, 0.05, 0.6) : step === 4 ? 1 : 0, both: step === 4 ? 1 : 0}),
    publish: s => ({at: s.at, noise}),
    label: s => s.both ? 'Two groups of five arrows. Far from the minimum they agree, near it they point in every direction. The noise circle has the same size.' : s.near ? 'Near the minimum the five arrows point in every direction.' : s.far ? 'Far from the minimum the five arrows point almost the same way.' : 'A map with the minimum on the left and a starting point on the right.',
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [bx, by, bw, bh] = m.box, [ox, oy] = m.origin, P = m.unit, X = w => ox + (w - best[0]) * P, Y = b => oy - (b - best[1]) * P;
      pen.rect(bx, by, bw, bh, 'sz-map', {rx: 6});
      [0.22, 0.5, 0.82, 1.18, 1.58, 2.02].forEach(r => { let d = '', on = false; for (let i = 0; i <= 120; i++) { const t = i / 60 * Math.PI, x = X(best[0] + r / Math.sqrt(spread) * Math.cos(t)), y = Y(best[1] + r * Math.sin(t)), inside = x > bx && x < bx + bw && y > by && y < by + bh; if (inside) d += `${on ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; on = inside; } if (d) pen.path(d, 'sz-contour'); });
      const last = Math.floor(s.at + 1e-9); if (last || s.at) pen.path('M' + [...path.slice(0, last + 1), point(s.at)].map(p => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L'), 'sz-path', {opacity: step === 2 ? 1 : 0.28});
      if (!s.near) { pen.path(`M${ox - 9} ${oy}h18M${ox} ${oy - 9}v18`, 'sz-best'); pen.text(ox, oy - 18, 'minimum', 'm-strong sz-halo'); }
      // The five suggestions at one point, and the noise circle around the true gradient's tip.
      const fan = (at, grow, name) => {
        const [x, y] = [X(at[0]), Y(at[1])], full = down(at, all), tip = [x + full[0] * m.arrow * grow, y - full[1] * m.arrow * grow];
        pen.circle(...tip, noise * m.arrow, 'sz-noise', {opacity: grow === 1 ? 1 : 0, 'data-mark': `noise-${name}`});
        batches.forEach((list, k) => { const g = down(at, list); pen.arrow(x, y, x + g[0] * m.arrow * grow, y - g[1] * m.arrow * grow, 'sz-batch', {head: wide ? 12 : 9, 'data-mark': `${name}-${k}`}); }); pen.circle(x, y, wide ? 8 : 6.5, 'sz-point', {'data-mark': `point-${name}`}); return [x, y];
      };
      if (s.far) { const [x, y] = fan(start, s.far, 'far'); if (s.far === 1) pen.text(wide ? x + 6 : bx + bw - 6, y + (wide ? 34 : 30), 'far: they agree', 'm-strong sz-halo', {anchor: wide ? 'middle' : 'end', value: 'far'}); }
      if (s.near) { const [x, y] = fan(path[arrive], s.near, 'near'); if (s.near === 1) pen.text(wide ? x : bx + 6, wide ? y + noise * m.arrow + 34 : y - noise * m.arrow - 14, 'near: they disagree', 'm-strong sz-halo', {anchor: wide ? 'middle' : 'start', value: 'near'}); }
      if (!s.far && !s.near) { const [x, y] = point(s.at); pen.circle(X(x), Y(y), wide ? 8 : 6.5, 'sz-point', {'data-mark': 'point'}); if (step === 0) pen.text(X(x), Y(y) + 30, 'start', 'm-strong sz-halo'); }
      const ky = by + bh + (wide ? 27 : 24); if (step) { pen.arrow(bx, ky - 5, bx + 34, ky - 5, 'sz-batch', {head: 10}); pen.text(bx + 43, ky, 'one batch', 'm-note', {anchor: 'start'}); } if (s.far === 1 || s.near === 1) { const cx = bx + (wide ? 172 : 142); pen.circle(cx, ky - 5, 9, 'sz-noise'); pen.text(cx + 17, ky, wide ? 'batch noise, the same size everywhere' : 'noise, always the same', 'm-note', {anchor: 'start'}); }
    }
  };
});
