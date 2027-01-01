// A power law: every factor of ten buys the same share of the loss.
//
// One curve, first on ordinary axes and then on axes on which every factor of ten is equally wide.
// The tracked object is the point on the curve for a model of a given size. The exponent is the
// published one that the chapter quotes for the number of weights.
window.BookScene('slow-slope-excerpt', ({numbers, span, clamp01, num}) => {
  const [power] = numbers('exponent'), [near, far] = numbers('reach'), share = r => r ** -power, half = 2 ** (1 / power), cut = 1 - share(10), pc = v => `${Math.round(100 * v)}%`, big = n => Math.round(n).toLocaleString('en-US'), two = n => Number(n.toPrecision(2)).toLocaleString('en-US');
  const steps = [
    {name: 'Predict', caption: `Ten times more weights cut the loss by ${pc(cut)}. What will the next ten times bring?`},
    {name: 'Curve', caption: `Again ${pc(cut)} of the rest. On ordinary axes the gain seems to dry up.`},
    {name: 'Stretch', caption: 'Make every factor of ten equally wide. The curve becomes a straight line.'},
    {name: 'Steps', caption: `A straight line means: every factor of ten removes the same share, ${pc(cut)}.`},
    {name: 'Half', caption: `Half of the loss is far away. It needs a model about ${two(half)} times larger.`},
    {name: 'Takeaway', caption: 'Every factor of ten buys the same share and costs ten times as much.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 322], font: 16, plot: [66, 694, 40, 262]},
      narrow: {viewBox: [330, 340], font: 13.5, plot: [46, 318, 40, 276]}
    },
    lit: {'ss-power': [2, 3]},
    state: (step, f) => ({e: step === 0 ? 1 : step === 1 ? 1 + 2 * span(f, 0.1, 0.8) : step === 2 ? 3 : step === 3 ? 3 * clamp01((f - 0.05) / 0.75) : step === 4 ? 3 + (Math.log10(half) - 3) * span(f, 0.35, 0.75) : Math.log10(half), log: step < 2 ? 0 : step === 2 ? span(f, 0.12, 0.75) : 1, reach: step < 4 ? near : step === 4 ? near * (far / near) ** span(f, 0.03, 0.3) : far, curve: step === 0 ? 0 : 1, stairs: step === 3 || step === 5 ? 1 : 0, half: step >= 4 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.e, set: (s, e) => ({e, log: 1, reach: far, curve: 1, stairs: 0, half: 1, asked: false}), text: e => `${two(10 ** e)} times larger`},
    publish: s => ({exponent: num(s.e), factor: 10 ** s.e, share: share(10 ** s.e).toFixed(6), log: num(s.log), reach: num(s.reach)}),
    label: s => `A model ${two(10 ** s.e)} times larger has ${pc(share(10 ** s.e))} of the loss.` + (s.log === 1 ? ' On axes with equal factors the curve is a straight line.' : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [x0, x1, y0, y1] = m.plot, low = 0.42, mix = (a, b) => a + (b - a) * s.log, X = r => x0 + mix((r - 1) / (s.reach - 1), Math.log(r) / Math.log(s.reach)) * (x1 - x0), Y = v => y1 - mix((v - low) / (1 - low), Math.log(v / low) / Math.log(1 / low)) * (y1 - y0), r = 10 ** s.e, v = share(r);
      pen.line(x0, y1, x1, y1, 'm-axis'); pen.line(x0, y0 - 6, x0, y1, 'm-axis'); pen.text(wide ? 8 : 0, y0 - (wide ? 20 : 20), 'loss', 'm-loss m-strong', {anchor: 'start', size: m.font}); pen.text(x1, y1 + (wide ? 48 : 48), 'times as many weights', 'm-param m-strong', {anchor: 'end', size: m.font});
      // Names of the factors, as far as they have room.
      let used = -Infinity; for (let t = 1; t <= s.reach * 1.0001; t *= 10) { const x = X(t), word = big(t), room = word.length * m.font * 0.29, at = Math.min(x, x1 - room + 8); pen.line(x, y1, x, y1 + 5, 'm-axis'); if (at - room - 8 > used) { pen.text(at, y1 + (wide ? 23 : 21), word, 'm-note', {size: m.font}); used = at + room; } }
      for (const t of s.half ? [1, 0.5] : [1]) pen.text(x0 - 7, Y(t) + 5, pc(t), 'm-note', {anchor: 'end', size: m.font}); if (s.half) pen.line(x0, Y(0.5), x1, Y(0.5), 'ss-half', {'data-mark': 'half'});
      if (s.curve) { const grid = Array.from({length: 141}, (_, i) => s.reach ** (i / 140)); pen.path('M' + grid.map(t => `${num(X(t))} ${num(Y(share(t)))}`).join('L'), 'ss-curve', {'data-mark': 'curve'}); }
      // One step for every factor of ten that has been passed.
      if (s.stairs) for (let k = 1; k <= 3; k++) { if (s.e < k - 1e-6) break; const a = 10 ** (k - 1), b = 10 ** k; pen.path(`M${num(X(a))} ${num(Y(share(a)))}H${num(X(b))}V${num(Y(share(b)))}`, 'ss-stair', {'data-mark': `stair-${k}`}); pen.text((X(a) + X(b)) / 2, Y(share(a)) - (wide ? 9 : 7), `−${pc(cut)}`, 'm-loss m-strong', {size: wide ? 17 : 14.5, value: `cut-${k}`}); }
      else if (!s.half) for (let t = 10; t < r * 1.0001 && t <= near; t *= 10) pen.circle(X(t), Y(share(t)), wide ? 5 : 4, 'ss-mark', {'data-mark': `mark-${t}`});
      const px = X(r), py = Y(v); if (!s.stairs || s.half) { pen.line(px, y1, px, py, 'ss-drop'); pen.line(x0, py, px, py, 'ss-drop'); } pen.circle(px, py, wide ? 8 : 7, 'ss-point', {'data-mark': 'point'});
      const left = px > x1 - (wide ? 120 : 90); pen.text(px + (left ? -4 : 12), py + (left ? (wide ? 27 : 23) : (wide ? -15 : -13)), pc(v), 'm-pred m-strong ss-halo', {anchor: left ? 'end' : 'start', size: wide ? 21 : 18, value: 'share'}); if (s.asked) pen.text((x0 + x1) / 2 + 30, (y0 + y1) / 2 + 24, '?', 'm-strong', {size: 34});
    }
  };
});
