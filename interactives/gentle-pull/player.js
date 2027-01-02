// Weight decay: both weights are pulled toward zero, and only the needed one is held by the data.
//
// A map of the loss over two weights, steep along the first and nearly flat along the second. The
// tracked object is the point where training comes to rest. The path is computed with the chapter's
// update, and the resting point in closed form.
window.BookScene('gentle-pull-excerpt', ({numbers, span, num}) => {
  const best = numbers('best'), curve = numbers('curve'), [usual, most] = numbers('decay'), [rate] = numbers('rate'), [rounds] = numbers('steps'), [test] = numbers('probe'), rest = lam => best.map((b, i) => b * curve[i] / (curve[i] + lam)), rise = i => curve[i] * test ** 2 / 2;
  const path = [best]; for (let t = 0; t < rounds; t++) path.push(path[t].map((w, i) => (1 - rate * usual) * w - rate * curve[i] * (w - best[i]))); const walk = t => { const k = Math.min(rounds - 1, Math.floor(t)), f = t - k; return path[k].map((w, i) => w + (path[k + 1][i] - w) * f); }, pc = v => `${Math.round(100 * v)}%`, two = v => v.toFixed(2), kept = (lam, i) => pc(rest(lam)[i] / best[i]);
  const steps = [
    {name: 'Predict', caption: 'Weight decay makes every weight a little smaller in each step. Do useful weights suffer, too?'},
    {name: 'Map', caption: 'The loss is steep along weight 1 and almost flat along weight 2.'},
    {name: 'Decay', caption: 'Decay pulls both weights toward zero. At the best point nothing pulls back yet.'},
    {name: 'Balance', caption: `They rest where both pulls cancel: ${kept(usual, 0)} of weight 1 stays, ${kept(usual, 1)} of weight 2.`},
    {name: 'More', caption: `With stronger decay weight 1 still keeps ${kept(most, 0)}. Weight 2 is almost gone.`},
    {name: 'Takeaway', caption: 'Weight decay shrinks most what the data need least.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, map: [34, 24, 272], bars: [384, 690], rows: [96, 206], alone: [200, 0]},
      narrow: {viewBox: [330, 406], font: 13.5, map: [58, 20, 222], bars: [8, 322], rows: [292, 354], alone: [0, 60]}
    },
    lit: {'gp-decay': [2, 4], 'gp-data': [3]},
    state: (step, f) => ({lam: step < 2 ? 0 : step === 2 ? usual * span(f, 0.1, 0.5) : step === 3 ? usual : step === 4 ? usual + (most - usual) * span(f, 0.1, 0.7) : usual, t: step < 3 ? 0 : step === 3 ? rounds * span(f, 0.08, 0.8) : -1, lines: step === 0 ? 0 : step === 1 ? span(f, 0.02, 0.3) : 1, probe: step === 1 ? 1 : 0, slide: step === 0 ? 0 : step === 1 ? span(f, 0, 0.12) : 1, asked: step === 0}),
    dial: {value: s => s.lam, set: (s, lam) => ({lam, t: -1, lines: 1, probe: 0, slide: 1, asked: false}), text: lam => `λ = ${Number(lam).toFixed(2)}`},
    publish: s => { const w = s.t < 0 ? rest(s.lam) : walk(s.t); return {decay: num(s.lam), one: w[0].toFixed(5), other: w[1].toFixed(5)}; },
    label: s => { const w = s.t < 0 ? rest(s.lam) : walk(s.t); return s.asked ? 'Both weights start at their best value.' : `Weight 1 has ${pc(w[0] / best[0])} of its best value and weight 2 has ${pc(w[1] / best[1])}.`; },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [mx, my, side] = m.map, x0 = mx + m.alone[0] * (1 - s.slide), y0 = my + m.alone[1] * (1 - s.slide), low = -0.3, high = 2.45, u = side / (high - low), X = a => x0 + (a - low) * u, Y = b => y0 + side - (b - low) * u, w = s.t < 0 ? rest(s.lam) : walk(s.t), inside = (a, b) => a > low && a < high && b > low && b < high;
      pen.rect(x0, y0, side, side, 'gp-frame', {rx: 3}); pen.line(X(0), y0, X(0), y0 + side, 'gp-zero'); pen.line(x0, Y(0), x0 + side, Y(0), 'gp-zero'); pen.text(x0 + side / 2, y0 + side + (wide ? 20 : 17), 'weight 1', 'm-note', {size: m.font}); pen.text(x0 - (wide ? 12 : 10), y0 + side / 2, 'weight 2', 'm-note', {size: m.font, transform: `rotate(-90 ${num(x0 - (wide ? 12 : 10))} ${num(y0 + side / 2)})`});
      // Lines of equal loss, cut off at the frame.
      if (s.lines > 0) for (const level of [0.02, 0.1, 0.3, 0.7, 1.4]) { const d = []; let on = false; for (let k = 0; k <= 180; k++) { const g = 2 * Math.PI * k / 180, a = best[0] + Math.sqrt(2 * level / curve[0]) * Math.cos(g), b = best[1] + Math.sqrt(2 * level / curve[1]) * Math.sin(g); if (inside(a, b)) { d.push(`${on ? 'L' : 'M'}${num(X(a))} ${num(Y(b))}`); on = true; } else on = false; } if (d.length) pen.path(d.join(''), 'gp-level', {opacity: s.lines}); }
      pen.circle(X(0), Y(0), wide ? 4 : 3.4, 'gp-origin'); pen.text(X(0) + 8, Y(0) + (wide ? 18 : 15), '0', 'm-note', {anchor: 'start', size: m.font}); const [px, py] = [X(w[0]), Y(w[1])], r = wide ? 8 : 6.5;
      if (s.probe && s.lines === 1) { pen.arrow(X(best[0]) + r, Y(best[1]), X(best[0] + test), Y(best[1]), 'gp-probe', {head: 9}); pen.arrow(X(best[0]), Y(best[1]) - r, X(best[0]), Y(best[1] + test), 'gp-probe', {head: 9}); }
      if (s.t < 0) { const d = Array.from({length: 61}, (_, i) => rest(i / 60 * most)).map(q => `${num(X(q[0]))} ${num(Y(q[1]))}`); pen.path('M' + d.join('L'), 'gp-trail', {'data-mark': 'trail'}); } else if (s.t > 0) { const d = path.slice(0, Math.floor(s.t) + 1).concat([w]).map(q => `${num(X(q[0]))} ${num(Y(q[1]))}`); pen.path('M' + d.join('L'), 'gp-trail', {'data-mark': 'trail'}); }
      if (!s.asked) pen.circle(X(best[0]), Y(best[1]), r, 'gp-best', {'data-mark': 'best'});
      // The two pulls on the point, drawn on one scale.
      const long = 0.7, pull = (vx, vy, cls, id) => { const q = Math.hypot(vx, vy) * long * u; if (q > 9) { const e = [vx, vy].map(v => v / Math.hypot(vx, vy)); pen.arrow(px + e[0] * r, py - e[1] * r, px + e[0] * (r + q), py - e[1] * (r + q), cls, {head: 9, 'data-mark': id}); return [px + e[0] * (r + q), py - e[1] * (r + q)]; } return null; };
      const back = pull(-s.lam * w[0], -s.lam * w[1], 'gp-decay-pull', 'decay-pull'), hold = pull(curve[0] * (best[0] - w[0]), curve[1] * (best[1] - w[1]), 'gp-data-pull', 'data-pull'); pen.circle(px, py, r, 'gp-point', {'data-mark': 'point'}); if (back) { const aside = back[0] - X(0) > (wide ? 64 : 54); pen.text(back[0] - (aside ? 5 : 0), back[1] + (aside ? 6 : -10), 'decay', 'm-param m-strong gp-halo', {size: m.font, anchor: aside ? 'end' : 'middle'}); } if (hold) pen.text(hold[0], hold[1] - 9, 'data', 'm-pred m-strong gp-halo', {anchor: 'start', size: m.font});
      if (s.asked) { pen.text(X(0.72), Y(0.72) + 12, '?', 'm-strong', {size: 34}); return; } if (s.slide < 1) return;
      const [b0, b1] = m.bars, thick = wide ? 24 : 16; [0, 1].forEach(i => { const y = m.rows[i], part = w[i] / best[i]; if (s.probe) { pen.text(b0, y, `a step of ${test} in weight ${i + 1}`, 'm-note', {anchor: 'start', size: m.font}); pen.text(wide ? b0 : b1, y + (wide ? 32 : 2), `${wide ? 'adds ' : '+'}${two(rise(i))}${wide ? ' to the loss' : ' loss'}`, 'm-loss m-strong', {anchor: wide ? 'start' : 'end', size: wide ? 23 : 17, value: `rise-${i + 1}`}); return; } pen.text(b0, y - 8, `weight ${i + 1}, ${i ? 'hardly needed' : 'needed'}`, 'm-strong', {anchor: 'start', size: m.font}); pen.text(b1, y - 8, pc(part), 'm-strong', {anchor: 'end', size: wide ? 22 : 18, value: `kept-${i + 1}`}); pen.rect(b0, y, b1 - b0, thick, 'gp-track', {rx: 3}); pen.rect(b0, y, part * (b1 - b0), thick, i ? 'gp-bar is-idle' : 'gp-bar', {rx: 3, 'data-mark': `bar-${i + 1}`}); });
    }
  };
});
