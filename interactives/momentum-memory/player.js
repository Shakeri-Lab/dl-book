// Momentum: a running sum of gradients cancels where they flip and grows where they agree.
//
// Above, one narrow valley seen from the top with two runs from the same start. Below, the
// gradient and the running sum (the velocity) at each step, once for each direction. The
// tracked object is the running sum. The across direction is drawn stretched, because the
// zigzag is far narrower than the valley is long. All values come from the panel's data-*.
window.BookScene('momentum-memory-excerpt', ({root, numbers, span, clamp01}) => {
  const [across, along] = numbers('curvature'), start = numbers('start'), curve = [across, along];
  const [eta] = numbers('rate'), [beta] = numbers('beta'), [count] = numbers('steps');
  const run = memory => {
    const path = [start], grads = [], sums = [];
    let v = [0, 0];
    for (let t = 0; t < count; t++) {
      const w = path[t], g = w.map((x, i) => curve[i] * x);
      v = v.map((x, i) => memory * x + g[i]);
      grads.push(g); sums.push(v); path.push(w.map((x, i) => x - eta * v[i]));
    }
    return {path, grads, sums};
  };
  const plain = run(0), heavy = run(beta), unit = plain.grads[0][1];
  const peak = Math.max(...heavy.sums.map(v => v[1])) / unit;
  const steps = [
    {name: 'Predict', caption: 'Momentum remembers past gradients. Does that speed up every direction?'},
    {name: 'Plain descent', caption: 'Without memory: a zigzag across the valley, and tiny steps along it.'},
    {name: 'Memory', caption: 'Momentum steps along a running sum. Older gradients fade by 0.9 each step.'},
    {name: 'Across', caption: 'Across the valley the gradient keeps changing sign, so the sum cancels.'},
    {name: 'Along', caption: `Along the valley the gradients agree, and the sum grows to ${peak.toFixed(1)} times the first.`},
    {name: 'Path', caption: 'So with momentum the path reaches the bottom in the same eight steps.'},
    {name: 'Takeaway', caption: 'Directions that agree build speed. Directions that keep flipping cancel.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 420], font: 15, map: {x: 20, w: 673, mid: 98, half: 78}, charts: [{x: 20, w: 320, mid: 322}, {x: 373, w: 320, mid: 392}], k: 2.9, title: 218, key: 408},
      narrow: {viewBox: [330, 560], font: 13.5, map: {x: 8, w: 314, mid: 90, half: 66}, charts: [{x: 8, w: 314, mid: 290}, {x: 8, w: 314, mid: 518}], k: 2.9, title: 0, key: 552}
    },
    lit: {'mm-fading': [2], 'mm-summing': [3, 4]},
    state(step, f) {
      return {
        plain: step === 0 ? 0 : step === 1 ? count * clamp01((f - 0.05) / 0.8) : count,
        columns: step < 2 ? [0, 0] : step === 2 ? [Math.ceil(2 * span(f, 0.1, 0.6)), Math.ceil(2 * span(f, 0.1, 0.6))]
          : step === 3 ? [Math.max(2, Math.ceil(count * clamp01((f - 0.05) / 0.75))), 2]
          : step === 4 ? [count, Math.max(2, Math.ceil(count * clamp01((f - 0.05) / 0.75)))] : [count, count],
        heavy: step < 5 ? 0 : step === 5 ? count * clamp01((f - 0.05) / 0.8) : count,
        focus: step === 3 ? 0 : step === 4 ? 1 : -1
      };
    },
    publish: s => ({plain: s.plain, heavy: s.heavy, columns: s.columns.join(' ')}),
    label: s => 'A narrow valley seen from above.' + (s.plain === count ? ' Plain descent zigzags and stays near its start.' : '')
      + (s.columns[1] === count ? ` The running sum stays small across the valley and reaches ${peak.toFixed(1)} first gradients along it.` : '')
      + (s.heavy === count ? ' The momentum path reaches the bottom.' : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, map = m.map, far = 10.6, near = -1.6, edge = 0.4;
      const X = v => map.x + (v - near) / (far - near) * map.w, Y = v => map.mid - v / edge * map.half;
      // The valley: nested level curves, cut off where the drawing ends.
      pen.rect(map.x, map.mid - map.half, map.w, map.half * 2, 'mm-land', {rx: 6});
      [50, 32, 18, 8, 2].forEach(level => {
        const cut = Math.min(edge, Math.sqrt(2 * level / across));
        let d = '', on = false;
        for (let i = 0; i <= 120; i++) {
          const turn = 2 * Math.PI * i / 120, a = Math.sqrt(2 * level / across) * Math.sin(turn), x = Math.sqrt(2 * level) * Math.cos(turn);
          const inside = Math.abs(a) <= cut + 1e-9 && x > near && x < far;
          if (inside) d += `${on ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(a).toFixed(1)}`;
          on = inside;
        }
        pen.path(d, 'mm-level');
      });
      pen.path(`M${X(0) - 6} ${map.mid - 6}l12 12m0 -12l-12 12`, 'mm-floor');
      pen.text(X(0), map.mid + 25, 'bottom', 'm-note mm-halo', {size: 13.5});
      pen.text(X(start[1]), Y(start[0]) - 13, 'start', 'm-note mm-halo', {size: 13.5});
      const trace = (path, upto, cls) => {
        const whole = Math.floor(upto), part = upto - whole, dots = path.slice(0, whole + 1).map(([a, x]) => [X(x), Y(a)]);
        const tip = part > 0 ? [[X(path[whole][1] + (path[whole + 1][1] - path[whole][1]) * part), Y(path[whole][0] + (path[whole + 1][0] - path[whole][0]) * part)]] : [];
        pen.path('M' + [...dots, ...tip].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L'), `mm-path ${cls}`);
        dots.forEach(([x, y], i) => pen.circle(x, y, 4, `mm-dot ${cls}`, {'data-mark': `${cls}-${i}`}));
      };
      if (s.plain > 0) trace(plain.path, s.plain, 'is-plain');
      if (s.heavy > 0) trace(heavy.path, s.heavy, 'is-heavy');
      pen.circle(X(start[1]), Y(start[0]), 5.5, 'mm-start');
      if (s.plain === count) pen.text(X(plain.path[count][1]) - 12, map.mid - map.half + 20, 'plain', 'm-strong mm-plain-text mm-halo', {anchor: 'end'});
      if (s.heavy === count) pen.text(X(heavy.path[4][1]), map.mid + map.half - 9, 'momentum', 'm-strong mm-heavy-text mm-halo');
      // The two directions, step by step: gradient beside running sum.
      if (s.columns[0] > 0) ['across the valley', 'along the valley'].forEach((name, i) => {
        const c = m.charts[i], slot = c.w / count, wide1 = slot * 0.34, dim = s.focus >= 0 && s.focus !== i ? 0.35 : 1;
        const top = wide ? m.title : i ? c.mid - peak * unit * m.k - 24 : c.mid - unit * m.k - 66;
        pen.text(c.x, top, name, 'm-strong', {anchor: 'start', opacity: dim});
        pen.line(c.x, c.mid, c.x + c.w, c.mid, 'm-axis', {opacity: dim});
        for (let t = 0; t < s.columns[i]; t++) {
          const x = c.x + (t + 0.5) * slot, bar = (v, left, cls, mark) => pen.rect(left, v > 0 ? c.mid - v * m.k : c.mid, wide1, Math.abs(v) * m.k, cls, {opacity: dim, 'data-mark': `${mark}-${i}-${t}`, 'data-amount': v});
          bar(heavy.grads[t][i], x - wide1 - 1, 'mm-gradient', 'g'); bar(heavy.sums[t][i], x + 1, 'mm-sum', 'v');
        }
        if (i === 1 && s.columns[1] === count) {
          const best = heavy.sums.map(v => v[1]).indexOf(peak * unit), x = c.x + (best + 0.5) * slot;
          pen.text(x + 6, c.mid - peak * unit * m.k - 7, `${peak.toFixed(1)}×`, 'm-strong m-loss', {value: 'peak', opacity: dim});
        }
      });
      if (s.columns[0] > 0) {
        const x = m.charts[0].x, y = wide ? 240 : 218;
        pen.rect(x, y - 11, 12, 12, 'mm-gradient'); pen.text(x + 18, y, 'gradient', 'm-note', {anchor: 'start', size: 13.5});
        pen.rect(x + 96, y - 11, 12, 12, 'mm-sum'); pen.text(x + 114, y, 'running sum', 'm-note', {anchor: 'start', size: 13.5});
      }
    }
  };
});
