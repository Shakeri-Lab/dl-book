// Early stopping: the training loss always falls, the validation loss turns.
//
// A model with eighteen bumps learns fourteen noisy points by gradient descent. The tracked object is
// one moment of this run: on the left the curve that the model draws, on the right both losses. The
// points come from a fixed seed; every step of the run is computed when the panel opens.
window.BookScene('right-moment-excerpt', ({numbers, span, num}) => {
  const [bend, tilt, noise] = numbers('truth'), [count, held] = numbers('points'), [bumps, reach, wide0] = numbers('bumps'), [rate] = numbers('rate'), [rounds] = numbers('steps'), [seed] = numbers('seed'), truth = x => Math.sin(bend * x) + tilt * x;
  const sets = []; { let s = seed; const next = () => (s = s * 48271 % 2147483647) / 2147483647; for (const n of [count, held]) sets.push(Array.from({length: n}, (_, i) => { const x = -2 + 4 * (i + next()) / n, a = next(), b = next(); return [x, truth(x) + noise * Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b)]; })); }
  const [train, valid] = sets, centers = Array.from({length: bumps}, (_, i) => -reach + 2 * reach * i / (bumps - 1)), rise = x => centers.map(c => Math.exp(-(((x - c) / wide0) ** 2) / 2)), rows = sets.map(set => set.map(p => rise(p[0]))), dot = (a, b) => { let s = 0; for (let i = 0; i < bumps; i++) s += a[i] * b[i]; return s; }, path = [Array(bumps).fill(0)], losses = [[], []];
  for (let t = 0; t <= rounds; t++) { const w = path[t], miss = rows.map((set, k) => set.map((r, i) => dot(w, r) - sets[k][i][1])); miss.forEach((m, k) => losses[k].push(m.reduce((s, v) => s + v * v, 0) / m.length)); if (t < rounds) path.push(w.map((v, j) => v - rate * 2 * miss[0].reduce((s, e, i) => s + e * rows[0][i][j], 0) / count)); }
  const best = losses[1].indexOf(Math.min(...losses[1])), top = Math.log10(rounds + 1), at = e => Math.min(rounds, Math.round(10 ** e - 1)), spot = k => Math.log10(k + 1), two = v => v.toFixed(2), big = n => n.toLocaleString('en-US'), [early] = numbers('early');
  const steps = [
    {name: 'Predict', caption: 'With every step the training loss falls. Is the last model the best one?'},
    {name: 'Early', caption: `After ${early} steps the curve is still too flat. Both losses are high.`},
    {name: 'Best', caption: `After ${best} steps it follows the data. The validation loss is at its lowest.`},
    {name: 'Too long', caption: 'Then it starts to chase the noise. The training loss falls on, the validation loss climbs.'},
    {name: 'Go back', caption: 'So a copy of the best model is kept, and training returns to it.'},
    {name: 'Takeaway', caption: 'The training loss never says stop. Held-out data choose the moment.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, fit: [10, 344, 24, 312], plot: [408, 700, 44, 264], r: 5.5},
      narrow: {viewBox: [330, 412], font: 13.5, fit: [4, 326, 20, 206], plot: [40, 322, 244, 372], r: 4.6}
    },
    lit: {'rm-stop': [2, 4]},
    state: (step, f) => ({e: step === 0 ? 0 : step === 1 ? spot(early) * span(f, 0.1, 0.7) : step === 2 ? spot(early) + (spot(best) - spot(early)) * span(f, 0.08, 0.65) : step === 3 ? spot(best) + (top - spot(best)) * span(f, 0.05, 0.75) : spot(best), seen: step === 0 ? 0 : step < 3 ? -1 : step === 3 ? -1 : top, flag: step < 2 ? 0 : step === 2 ? (f > 0.7 ? 1 : 0) : 1, asked: step === 0}),
    dial: {value: s => s.e, set: (s, e) => ({e, seen: top, flag: 1, asked: false}), text: e => `${big(at(e))} ${at(e) === 1 ? 'step' : 'steps'}`},
    publish: s => { const k = at(s.e); return {exponent: num(s.e), steps: k, train: losses[0][k].toFixed(6), valid: losses[1][k].toFixed(6), best}; },
    label: s => { const k = at(s.e); return s.asked ? `${count} noisy points for training.` : `After ${big(k)} steps the training loss is ${two(losses[0][k])} and the validation loss ${two(losses[1][k])}.`; },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, k = at(s.e), [x0, x1, y0, y1] = m.fit, low = -2.3, high = 2.3, X = x => x0 + (x + 2.05) / 4.1 * (x1 - x0), Y = y => y1 - (Math.max(low, Math.min(high, y)) - low) / (high - low) * (y1 - y0), curve = w => 'M' + Array.from({length: 101}, (_, i) => -2 + i / 25).map(x => `${num(X(x))} ${num(Y(dot(w, rise(x))))}`).join('L');
      pen.rect(x0, y0, x1 - x0, y1 - y0, 'rm-frame', {rx: 3}); if (!s.asked) valid.forEach(([x, y]) => pen.circle(X(x), Y(y), m.r * 0.62, 'rm-held')); if (s.flag && k !== best) pen.path(curve(path[best]), 'rm-kept', {'data-mark': 'kept'}); if (!s.asked) pen.path(curve(path[k]), 'rm-curve', {'data-mark': 'curve'}); train.forEach(([x, y], i) => pen.circle(X(x), Y(y), m.r, 'rm-point', {'data-mark': `point-${i}`}));
      pen.text(x0 + 2, y0 - 7, s.asked ? 'the training points' : `after ${big(k)} ${k === 1 ? 'step' : 'steps'}`, 'm-strong', {anchor: 'start', size: m.font, value: s.asked ? undefined : 'steps'}); if (!s.asked) pen.text(x1 - 2, y0 - 7, 'held-out points', 'm-param', {anchor: 'end', size: m.font}); if (s.asked) { pen.text((m.plot[0] + m.plot[1]) / 2, (m.plot[2] + m.plot[3]) / 2 + 10, '?', 'm-strong', {size: 34}); return; }
      const [p0, p1, q0, q1] = m.plot, full = 0.85, E = e => p0 + e / top * (p1 - p0), L = v => q1 - v / full * (q1 - q0), until = Math.max(s.e, s.seen), line = (set, cls, id) => { const last = at(until), marks = [...new Set(Array.from({length: 121}, (_, i) => at(top * i / 120)))].filter(n => n < last).concat(last); pen.path('M' + marks.map(n => `${num(E(spot(n)))} ${num(L(set[n]))}`).join('L'), `rm-loss ${cls}`, {'data-mark': id}); };
      pen.line(p0, q1, p1, q1, 'm-axis'); pen.line(p0, q0 - 6, p0, q1, 'm-axis'); for (const v of [0, 0.4, 0.8]) pen.text(p0 - 7, L(v) + 5, String(v), 'm-note', {anchor: 'end', size: m.font}); for (const n of [0, 10, 100, 1000]) pen.text(E(spot(n)), q1 + (wide ? 22 : 19), big(n), 'm-note', {size: m.font}); pen.text(p1, q1 + (wide ? 44 : 37), 'steps', 'm-note', {anchor: 'end', size: m.font});
      if (s.flag) { pen.line(E(spot(best)), q0, E(spot(best)), q1, 'rm-flag', {'data-mark': 'flag'}); } line(losses[0], 'is-train', 'train'); line(losses[1], 'is-valid', 'valid'); const now = E(spot(k)); pen.circle(now, L(losses[0][k]), wide ? 6 : 5, 'rm-dot is-train'); pen.circle(now, L(losses[1][k]), wide ? 6.5 : 5.5, 'rm-dot is-valid', {'data-mark': 'now'});
      const ty = q0 - (wide ? 20 : 10); pen.text(p0 + 4, ty, `validation ${two(losses[1][k])}`, 'm-param m-strong', {anchor: 'start', size: wide ? 17 : 14.5, value: 'valid'}); pen.text(p1, ty, `training ${two(losses[0][k])}`, 'm-target m-strong', {anchor: 'end', size: wide ? 17 : 14.5, value: 'train'});
    }
  };
});
