// Gradient descent on a bowl: one fixed learning rate, and steps that shrink by themselves.
//
// The tracked object is the current point. The map shows the loss as contour lines; the bars
// record how long each step was. The panel's data-* attributes hold the eight declared
// examples, the start, the learning rate and the window; everything else is computed here.
window.BookScene('downhill-bowl-excerpt', ({root, numbers, span, clamp01}) => {
  const xs = numbers('xs'), noise = numbers('residuals'), [trueW, trueB] = numbers('generating'), start = numbers('start'), [rate] = numbers('rate'), [count] = numbers('steps'), [w0, w1, b0, b1] = numbers('grid'), [levels] = numbers('levels');
  const ys = xs.map((x, i) => trueW * x + trueB + noise[i]), n = xs.length, mean = list => list.reduce((a, b) => a + b, 0) / n;
  const gradient = ([w, b]) => { const e = xs.map((x, i) => w * x + b - ys[i]); return [2 * mean(e.map((v, i) => v * xs[i])), 2 * mean(e)]; };
  const path = [start], slopes = [];
  for (let k = 0; k < count; k++) { const g = gradient(path[k]); slopes.push(Math.hypot(...g)); path.push([path[k][0] - rate * g[0], path[k][1] - rate * g[1]]); }
  const lengths = slopes.map(v => rate * v), first = gradient(start);
  // Lowest point and curvature give every contour as an ellipse.
  const a = mean(xs.map(x => x * x)), c = mean(xs), xy = mean(xs.map((x, i) => x * ys[i])), y = mean(ys), det = a - c * c;
  const low = [(xy - c * y) / det, (a * y - c * xy) / det];
  const rise = ([w, b]) => { const p = w - low[0], q = b - low[1]; return a * p * p + 2 * c * p * q + q * q; };
  const top = rise([w0, b1]), show = v => String(Number(v.toPrecision(2)));
  const steps = [
    {name: 'Predict', caption: `${count} steps downhill, one fixed learning rate. Will every step be equally long?`},
    {name: 'Slope', caption: 'Close lines mean a steep slope. The arrow shows how steep, pointing downhill.'},
    {name: 'Step', caption: `One step covers a quarter of that arrow: the learning rate is ${rate}.`},
    {name: 'Repeat', caption: 'Repeat the same rule. Each bar is the length of one step.'},
    {name: 'Takeaway', caption: 'The steps shrink because the slope flattens. The learning rate never changed.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 350], font: 15, map: [48, 14, 300, 300], bars: [440, 40, 190, 13.6]},
      narrow: {viewBox: [330, 480], font: 13.5, map: [36, 10, 284, 264], bars: [66, 336, 190, 6.6]}
    },
    lit: {'db-slope': [1, 4], 'db-rate': [2, 4]},
    state: (step, f) => ({
      arrow: step === 1 ? span(f, 0.05, 0.4) : step === 2 ? 1 : 0,
      at: step < 2 ? 0 : step === 2 ? span(f, 0.35, 0.7) : step === 3 ? 1 + (count - 1) * clamp01((f - 0.05) / 0.85) : count
    }),
    publish: s => ({steps: Math.floor(s.at + 1e-9), length: s.at >= 1 ? lengths[Math.floor(s.at + 1e-9) - 1] : 'none'}),
    label: s => { const k = Math.floor(s.at + 1e-9); return `Contour lines of the loss over weight and bias.` + (s.arrow === 1 && k === 0 ? ` At the start the gradient has length ${show(slopes[0])}.` : '') + (k ? ` ${k} ${k === 1 ? 'step' : 'steps'} taken. The first was ${show(lengths[0])} long` + (k > 1 ? ` and the latest ${show(lengths[k - 1])}.` : '.') : ''); },
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [mx, my, mw, mh] = m.map, X = w => mx + (w - w0) / (w1 - w0) * mw, Y = b => my + (b1 - b) / (b1 - b0) * mh;
      pen.rect(mx, my, mw, mh, 'db-map');
      const root2 = Math.sqrt(1 - c * c / a);
      for (let level = 1; level <= levels * 2; level += 3) {
        // Equal steps of loss from one line to the next.
        const r = Math.sqrt(level * top / levels); let d = '', pen0 = false;
        for (let i = 0; i <= 400; i++) {
          const t = i / 400 * 2 * Math.PI, q = r * Math.sin(t) / root2, p = (r * Math.cos(t) - c * q / Math.sqrt(a)) / Math.sqrt(a), w = low[0] + p, b = low[1] + q;
          const inside = w >= w0 && w <= w1 && b >= b0 && b <= b1;
          if (inside) d += `${pen0 ? 'L' : 'M'}${X(w).toFixed(1)} ${Y(b).toFixed(1)}`;
          pen0 = inside;
        }
        if (d) pen.path(d, 'db-contour');
      }
      pen.text(mx + mw / 2, my + mh + 22, 'weight', 'm-param'); pen.text(mx - 12, my + mh / 2, 'bias', 'm-param', {transform: `rotate(-90 ${mx - 12} ${my + mh / 2})`});
      pen.path(`M${X(low[0]) - 6} ${Y(low[1])}h12M${X(low[0])} ${Y(low[1]) - 6}v12`, 'db-low');
      pen.text(X(low[0]) + (wide ? 12 : 10), Y(low[1]) + 22, 'lowest loss', 'm-strong db-halo', {anchor: 'start'});
      const k = Math.floor(s.at + 1e-9), rest = s.at - k, now = k < count ? path[k].map((v, i) => v + (path[k + 1][i] - v) * rest) : path[count];
      if (s.arrow > 0) {
        const [sx, sy] = start, tx = sx - first[0] * s.arrow, ty = sy - first[1] * s.arrow;
        pen.arrow(X(sx), Y(sy), X(tx), Y(ty), 'db-gradient', {head: 10, opacity: step === 2 ? 0.45 : 1});
        if (step === 1 && s.arrow === 1) pen.text(X(tx) + 10, Y(ty) + 18, `slope ${show(slopes[0])}`, 'm-loss m-strong db-halo', {anchor: wide ? 'middle' : 'middle', value: 'gradient'});
      }
      pen.path('M' + [...path.slice(0, k + 1), now].map(p => `${X(p[0]).toFixed(2)} ${Y(p[1]).toFixed(2)}`).join('L'), 'db-path');
      path.slice(0, k + 1).forEach(p => pen.circle(X(p[0]), Y(p[1]), 2.6, 'db-visited'));
      pen.circle(X(now[0]), Y(now[1]), 6.5, 'db-point', {'data-mark': 'point'});
      if (k === 0 && step < 2) pen.text(X(start[0]) + 13, Y(start[1]) - 8, 'start', 'm-param m-strong db-halo', {anchor: 'start'});
      const [bx, by, longest, pitch] = m.bars;
      pen.text(bx, by - 14, 'length of each step', 'm-strong', {anchor: 'start'});
      pen.line(bx, by - 4, bx, by + pitch * count + 2, 'm-axis');
      for (let i = 0; i < k; i++) pen.rect(bx, by + i * pitch, Math.max(0.8, longest * lengths[i] / lengths[0]), pitch * 0.7, 'db-bar', {'data-mark': `step-${i + 1}`});
      if (k >= 1) { pen.text(bx - 8, by + 11, '1', 'm-note', {anchor: 'end', size: 13}); pen.text(bx + longest + 8, by + 11, show(lengths[0]), 'm-strong', {anchor: 'start', value: 'first'}); }
      if (k === count) { const yy = by + (count - 1) * pitch + 10; pen.text(bx - 8, yy, String(count), 'm-note', {anchor: 'end', size: 13}); pen.text(bx + 12, yy, show(lengths[count - 1]), 'm-strong', {anchor: 'start', value: 'last'}); }
      if (k === 0) pen.text(bx + 14, by + pitch * count / 2, 'no steps yet', 'm-note', {anchor: 'start'});
    }
  };
});
