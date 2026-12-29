// Momentum: gradients that flip cancel, and gradients that agree add up to longer steps.
//
// One narrow valley seen from above and two runs from the same start. The tracked object is
// the momentum ball with an arrow for its next step, the running sum of its gradients. The
// across direction is drawn stretched. All values are computed from the panel's data-*.
window.BookScene('momentum-memory-excerpt', ({numbers, clamp01}) => {
  const curve = numbers('curvature'), start = numbers('start'), [eta] = numbers('rate'), [beta] = numbers('beta'), [count] = numbers('steps');
  const run = memory => { const path = [start]; let sum = [0, 0]; for (let t = 0; t < count; t++) { const at = path[t]; sum = sum.map((v, i) => memory * v + curve[i] * at[i]); path.push(at.map((x, i) => x - eta * sum[i])); } return path; };
  const plain = run(0), heavy = run(beta), left = (path, k) => Math.abs(path[k][1]), show = v => v.toFixed(1);
  const steps = [
    {name: 'Predict', caption: 'Two runs go down one narrow valley. Does remembering past gradients help?'},
    {name: 'Plain descent', caption: 'Plain descent bounces from wall to wall and creeps along the valley.'},
    {name: 'Memory', caption: 'Momentum follows a running sum of its gradients. The arrow is its next step.'},
    {name: 'Growing steps', caption: 'Across the valley the gradients cancel. Along it they agree, so the steps grow.'},
    {name: 'Finish', caption: 'After the same eight steps, momentum is at the bottom. Plain descent is not.'},
    {name: 'Takeaway', caption: 'Directions that agree build speed. Directions that keep flipping cancel.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 366], font: 16, map: {x: 16, w: 681, mid: 134, half: 112}, bars: [16, 292, 44, 150, 380], r: 5},
      narrow: {viewBox: [330, 390], font: 13.5, map: {x: 6, w: 318, mid: 120, half: 100}, bars: [6, 268, 62, 0, 240], r: 4}
    },
    lit: {'mm-summing': [2, 3], 'mm-moving': [4]},
    state(step, f) {
      const go = (from, to) => from + (to - from) * clamp01((f - 0.05) / 0.8);
      // While the arrow is shown, each step first waits so that the arrow can be read, then moves along it.
      const raw = step < 2 ? 0 : step === 2 ? go(0, 2) : step === 3 ? go(2, 5) : step === 4 ? go(5, count) : count, arrow = step === 2 || step === 3, next = Math.floor(raw + 1e-9);
      return {plain: step === 0 ? 0 : step === 1 ? go(0, count) : count, heavy: arrow ? next + clamp01((raw - next - 0.45) / 0.55) : raw, next: arrow ? next : -1, goal: step === 0 ? 0 : 1};
    },
    publish: s => ({plain: s.plain, heavy: s.heavy}),
    label: s => 'A narrow valley seen from above.' + (s.plain === count ? ` Plain descent has zigzagged and has ${show(left(plain, count))} of 10 left.` : '') + (s.heavy === count ? ` Momentum has ${show(left(heavy, count))} left.` : s.heavy ? ` Momentum has taken ${Math.floor(s.heavy + 1e-9)} steps.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, map = m.map, far = 10.8, near = -1.7, edge = 0.36, X = v => map.x + (v - near) / (far - near) * map.w, Y = v => map.mid - v / edge * map.half;
      pen.rect(map.x, map.mid - map.half, map.w, map.half * 2, 'mm-land', {rx: 6});
      // Nested level curves of the valley, cut off where the drawing ends.
      [50, 32, 18, 8, 2].forEach(level => { let d = '', on = false; for (let i = 0; i <= 120; i++) { const turn = Math.PI * i / 60, a = Math.sqrt(2 * level / curve[0]) * Math.sin(turn), x = Math.sqrt(2 * level / curve[1]) * Math.cos(turn), inside = Math.abs(a) <= edge && x > near && x < far; if (inside) d += `${on ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(a).toFixed(1)}`; on = inside; } pen.path(d, 'mm-level'); });
      pen.path(`M${X(0) - 8} ${map.mid - 8}l16 16m0 -16l-16 16`, 'mm-floor'); pen.text(X(0), map.mid + 30, 'bottom', 'm-strong mm-halo');
      const place = (path, k) => { const n = Math.min(count - 1, Math.floor(k + 1e-9)), r = k - n; return path[n].map((v, i) => v + (path[n + 1][i] - v) * r); };
      const trace = (path, upto, cls) => {
        if (upto <= 0) return; const whole = Math.floor(upto + 1e-9), tip = place(path, upto);
        pen.path('M' + [...path.slice(0, whole + 1), tip].map(([a, x]) => `${X(x).toFixed(1)} ${Y(a).toFixed(1)}`).join('L'), `mm-path ${cls}`);
        path.slice(0, whole + 1).forEach(([a, x], i) => pen.circle(X(x), Y(a), m.r, `mm-dot ${cls}`, {'data-mark': `${cls}-${i}`}));
      };
      trace(plain, s.plain, 'is-plain'); trace(heavy, s.heavy, 'is-heavy');
      const k = s.next;
      if (k >= 0 && k < count) pen.arrow(X(heavy[k][1]), Y(heavy[k][0]), X(heavy[k + 1][1]), Y(heavy[k + 1][0]), 'mm-next', {head: wide ? 15 : 12, 'data-mark': 'next'});
      const [ha, hx] = place(heavy, s.heavy); if (step >= 2) pen.circle(X(hx), Y(ha), m.r + 4, 'mm-ball', {'data-mark': 'ball'});
      pen.circle(X(start[1]), Y(start[0]), m.r + 1, 'mm-start'); pen.text(X(start[1]) + (wide ? 0 : 4), Y(start[0]) - 14, 'start', 'm-strong mm-halo', {anchor: wide ? 'middle' : 'end'});
      if (!s.goal) return;
      const [bx, by, gap, indent, full] = m.bars; pen.text(bx, by - 18, 'distance left along the valley', 'm-strong', {anchor: 'start'});
      [['plain descent', plain, s.plain, 'is-plain'], ...(step >= 2 ? [['momentum', heavy, s.heavy, 'is-heavy']] : [])].forEach(([name, path, taken, cls], i) => {
        const y = by + i * gap, x = bx + indent, value = Math.abs(place(path, taken)[1]), done = Math.floor(taken + 1e-9), after = `after ${done} step${done === 1 ? '' : 's'}`; pen.text(bx, wide ? y + 17 : y + 12, wide ? name : `${name}, ${after}`, `mm-text ${cls} m-strong`, {anchor: 'start'}); const top = wide ? y : y + 18;
        pen.rect(x, top, full, 24, 'mm-track', {rx: 3}); pen.rect(x, top, full * value / start[1], 24, `mm-bar ${cls}`, {rx: 3, 'data-mark': `left-${cls}`}); pen.text(x + full + 12, top + 18, show(value), 'm-strong', {anchor: 'start', size: wide ? 19 : 16, value: `left-${i}`}); if (wide) pen.text(x + full + 50, top + 18, after, 'm-note', {anchor: 'start'});
      });
    }
  };
});
