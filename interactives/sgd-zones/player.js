// Five small batches: they agree far from the minimum and point everywhere near it.
//
// Left, a map with the current point. Right, the five batch gradients at that point, drawn
// large from one centre on one fixed scale. The disc is the size of the batch noise; it never
// changes, while the full gradient shrinks into it. The panel's data-* attributes hold the
// twenty declared examples, the walk and its learning rate; all else is computed here.
window.BookScene('sgd-zones-excerpt', ({root, numbers, clamp01}) => {
  const xs = numbers('xs'), flat = numbers('residuals'), [slope, offset] = numbers('line'), start = numbers('start'), [rate] = numbers('rate'), [count] = numbers('steps'), order = numbers('order'), [w0, w1, b0, b1] = numbers('window'), [size] = numbers('batch');
  const batches = Array.from({length: flat.length / size}, (_, k) => xs.map((x, i) => [x, slope * x + offset + flat[k * size + i]]));
  const gradient = ([w, b], list) => list.reduce((g, [x, y]) => { const e = 2 * (w * x + b - y) / list.length; return [g[0] + e * x, g[1] + e]; }, [0, 0]);
  const all = batches.flat(), path = [start];
  for (let k = 0; k < count; k++) { const g = gradient(path[k], batches[order[k]]); path.push([path[k][0] - rate * g[0], path[k][1] - rate * g[1]]); }
  const best = [slope, offset], noise = batches.map(list => gradient(best, list)), floor = Math.sqrt(noise.reduce((sum, [p, q]) => sum + p * p + q * q, 0) / noise.length);
  const [arrive] = numbers('arrive');
  const steps = [
    {name: 'Predict', caption: 'Five batches of four examples each give a gradient. When will they agree?'},
    {name: 'Far', caption: 'Far from the minimum, all five arrows point about the same way.'},
    {name: 'Walk', caption: 'Walk toward the minimum, one batch per step.'},
    {name: 'Near', caption: 'Near the minimum, the same five batches point in every direction.'},
    {name: 'Wander', caption: 'The noise never got smaller. The true gradient did, so the walk just wanders.'},
    {name: 'Takeaway', caption: 'Near the minimum the noise wins, so the learning rate has to shrink.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 15, map: [40, 34, 270, 250], hub: [628, 232], unit: 84, title: [510, 18]},
      narrow: {viewBox: [330, 500], font: 13.5, map: [30, 26, 292, 150], hub: [258, 408], unit: 76, title: [165, 206]}
    },
    lit: {'sz-true': [1, 4], 'sz-extra': [3, 4, 5]},
    state: (step, f) => ({at: step < 2 ? 0 : step === 2 ? arrive * clamp01((f - 0.05) / 0.85) : step === 3 ? arrive : step === 4 ? arrive + (count - arrive) * clamp01((f - 0.05) / 0.85) : count, fan: step === 0 ? 0 : step === 1 ? clamp01((f - 0.05) / 0.5) : 1}),
    publish: s => ({at: s.at, signal: Math.hypot(...gradient(point(s.at), all)), noise: floor}),
    label: s => `At step ${Math.floor(s.at + 1e-9)} the full gradient has length ${Math.hypot(...gradient(point(s.at), all)).toFixed(1)} and the batch noise ${floor.toFixed(1)}.` + (s.fan === 1 ? (s.at < 3 ? ' The five batch gradients point about the same way.' : s.at >= arrive ? ' The five batch gradients point in very different directions.' : '') : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [mx, my, mw, mh] = m.map, X = w => mx + (w - w0) / (w1 - w0) * mw, Y = b => my + (b1 - b) / (b1 - b0) * mh;
      const now = point(s.at), last = Math.floor(s.at + 1e-9);
      pen.rect(mx, my, mw, mh, 'sz-map');
      // The declared x values have mean zero, so every contour is an upright ellipse.
      const spread = xs.reduce((sum, x) => sum + x * x, 0) / xs.length;
      [0.2, 0.42, 0.66, 0.92, 1.2, 1.5].forEach(r => {
        let d = '', on = false;
        for (let i = 0; i <= 90; i++) { const t = i / 45 * Math.PI, w = best[0] + r / Math.sqrt(spread) * Math.cos(t), b = best[1] + r * Math.sin(t), inside = w >= w0 && w <= w1 && b >= b0 && b <= b1; if (inside) d += `${on ? 'L' : 'M'}${X(w).toFixed(1)} ${Y(b).toFixed(1)}`; on = inside; }
        if (d) pen.path(d, 'sz-contour');
      });
      pen.text(mx + mw / 2, my - 11, 'where we are', 'm-strong');
      pen.path(`M${X(best[0]) - 7} ${Y(best[1])}h14M${X(best[0])} ${Y(best[1]) - 7}v14`, 'sz-best');
      pen.text(X(best[0]) - (wide ? 0 : 0), Y(best[1]) - (wide ? 38 : 24), 'minimum', 'm-strong sz-halo');
      pen.path('M' + [...path.slice(0, last + 1), now].map(p => `${X(p[0]).toFixed(2)} ${Y(p[1]).toFixed(2)}`).join('L'), 'sz-path');
      pen.circle(X(now[0]), Y(now[1]), 6.5, 'sz-point', {'data-mark': 'point'});
      // The five gradients at this point, all on one scale.
      const [hx, hy] = m.hub, u = m.unit, down = list => gradient(now, list).map(v => -v), full = down(all);
      pen.text(m.title[0], m.title[1], 'the five batch gradients there', 'm-strong');
      if (s.fan > 0) {
        const tx = hx + full[0] * u * s.fan, ty = hy - full[1] * u * s.fan;
        if (step >= 3) {
          // The same disc where the walk began, for comparison: only its place has changed.
          const far = gradient(start, all).map(v => -v * u), quiet = {opacity: 0.4};
          pen.circle(hx + far[0], hy - far[1], floor * u, 'sz-noise', {...quiet, 'data-mark': 'noise-start'});
          batches.forEach(list => { const g = gradient(start, list); pen.line(hx, hy, hx - g[0] * u, hy + g[1] * u, 'sz-batch', {opacity: 0.22}); });
          pen.text(hx + far[0] + (wide ? floor * u + 8 : 0), hy - far[1] + (wide ? -floor * u + 6 : floor * u + 20), 'at the start', 'm-note', {anchor: wide ? 'start' : 'middle'});
          pen.circle(tx, ty, floor * u, 'sz-noise', {'data-mark': 'noise'});
        }
        pen.arrow(hx, hy, tx, ty, 'sz-full', {'data-mark': 'full', head: 12});
        batches.forEach((list, k) => { const g = down(list); pen.arrow(hx, hy, hx + g[0] * u * s.fan, hy - g[1] * u * s.fan, 'sz-batch', {'data-mark': `batch-${k}`, head: 8}); });
      }
      pen.circle(hx, hy, 6.5, 'sz-point');
      const [lx, ly] = wide ? [370, 306] : [30, 490];
      pen.line(lx, ly - 5, lx + 26, ly - 5, 'sz-batch'); pen.text(lx + 34, ly, 'one batch', 'm-note', {anchor: 'start'});
      pen.line(lx + (wide ? 118 : 108), ly - 5, lx + (wide ? 144 : 134), ly - 5, 'sz-full'); pen.text(lx + (wide ? 152 : 141), ly, 'all examples', 'm-note', {anchor: 'start'});
      if (step >= 3) pen.text(hx - floor * u - 20, hy + 26, 'same noise now', 'm-note', {anchor: 'end', value: 'noise'});
    }
  };
  function point(at) { const k = Math.min(count - 1, Math.floor(at + 1e-9)), rest = at - k; return path[k].map((v, i) => v + (path[k + 1][i] - v) * rest); }
});
