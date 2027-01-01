// Squared error finds the mean, absolute error the median.
//
// The same five values on two number lines. The tracked object is the guess, which rests where the
// pulls to both sides are equal: with squared error a value pulls as hard as it is far away, with
// absolute error every value pulls equally hard. The values are made up; the two laws are the appendix's.
window.BookScene('late-parcel-excerpt', ({numbers, span, num}) => {
  const fixed = numbers('days'), [early, late] = numbers('last'), [start] = numbers('start'), top = 21, mean = v => v.reduce((a, b) => a + b, 0) / v.length, middle = v => [...v].sort((a, b) => a - b)[(v.length - 1) / 2], show = v => String(Number(v.toFixed(1)));
  const steps = [
    {name: 'Predict', caption: 'Five parcels took 1, 2, 3, 4 and 10 days. Which number should a model predict?'},
    {name: 'Squares', caption: 'With squared error, far values pull harder. The guess rests at the mean, 4.'},
    {name: 'Distances', caption: 'With absolute error all values pull equally hard. The guess rests in the middle, at 3.'},
    {name: 'Later', caption: `Let the last parcel take ${late} days. The mean moves to 6, the median stays.`},
    {name: 'Takeaway', caption: 'Squared error learns the mean, absolute error the median. The loss decides what is predicted.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, from: 22, to: 692, rows: [74, 236], alone: 72, r: 8, pull: 11, block: 30},
      narrow: {viewBox: [330, 356], font: 13.5, from: 12, to: 318, rows: [76, 250], alone: 76, r: 6, pull: 5, block: 13}
    },
    lit: {'lp-square': [1], 'lp-plain': [2]},
    state: (step, f) => { const last = step < 3 ? early : step === 3 ? early + (late - early) * span(f, 0.08, 0.7) : late, v = [...fixed, last]; return {last, slide: step === 0 ? 0 : step === 1 ? span(f, 0, 0.14) : 1, a: step === 0 ? start : step === 1 ? start + (mean(v) - start) * span(f, 0.22, 0.75) : mean(v), b: step < 2 ? start : step === 2 ? start + (middle(v) - start) * span(f, 0.15, 0.75) : middle(v), rows: step === 0 ? 0 : step === 1 ? 1 : 2, asked: step === 0}; },
    dial: {value: s => s.last, set: (s, last) => { const v = [...fixed, last]; return {last, slide: 1, a: mean(v), b: middle(v), rows: 2, asked: false}; }, text: d => `${show(d)} days`},
    publish: s => ({last: num(s.last), mean: s.a.toFixed(6), median: s.b.toFixed(6)}),
    label: s => s.asked ? `Five values on a line: ${[...fixed, s.last].map(show).join(', ')}.` : `With squared error the guess stands at ${show(s.a)}` + (s.rows > 1 ? `, with absolute error at ${show(s.b)}.` : '.'),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, unit = (m.to - m.from) / top, X = d => m.from + d * unit, values = [...fixed, s.last];
      const row = (y, guess, kind) => {
        pen.line(X(0), y, X(top), y, 'm-axis'); for (let d = 0; d <= 20; d += wide ? 2 : 5) { pen.line(X(d), y - 4, X(d), y + 4, 'm-axis'); pen.text(X(d), y + (wide ? 24 : 21), String(d), 'm-note', {size: wide ? 14.5 : 13.5}); }
        if (guess !== null) {
          // The pulls to the left and to the right, one block for every value.
          const sides = [-1, 1].map(sign => values.map(v => v - guess).filter(d => d * sign > 1e-6).map(d => kind === 'square' ? Math.abs(d) : 1)), size = kind === 'square' ? m.pull : m.block, by = y + (wide ? 36 : 32), bh = wide ? 20 : 16; sides.forEach((list, i) => { let at = X(guess) + (i ? 2 : -2); const sign = i ? 1 : -1; list.sort((p, q) => p - q).forEach((d, k) => { const w = d * size; pen.rect(i ? at : at - w, by, Math.max(0, w - 1.5), bh, `lp-pull ${kind === 'square' ? 'is-square' : 'is-plain'}`, {'data-mark': `${kind}-${i ? 'right' : 'left'}-${k}`}); at += sign * w; }); const total = list.reduce((p, q) => p + q, 0); pen.text(at + sign * 8, by + bh - 4, show(total), 'm-strong', {anchor: i ? 'start' : 'end', size: wide ? 17 : 15, value: `${kind}-${i ? 'right' : 'left'}`}); });
          pen.line(X(guess), y - (wide ? 30 : 27), X(guess), y + 6, 'lp-guess', {'data-mark': `guess-${kind}`}); pen.line(X(guess), by - 4, X(guess), by + bh + 4, 'lp-guess'); pen.text(X(guess), y - (wide ? 37 : 33), show(guess), 'm-pred m-strong lp-halo', {size: wide ? 21 : 18, value: `guess-${kind}`}); pen.text(m.to, y - (wide ? 37 : 33), kind === 'square' ? 'squared error' : 'absolute error', `${kind === 'square' ? 'm-param' : 'm-input'} m-strong`, {anchor: 'end', size: wide ? 17 : 14.5});
        }
        values.forEach((v, i) => pen.circle(X(v), y, m.r, 'lp-value', {'data-mark': `value-${i}`}));
      };
      const shift = m.alone * (1 - s.slide); row(m.rows[0] + shift, s.asked ? null : s.a, 'square'); if (s.rows > 1) row(m.rows[1], s.b, 'plain'); if (s.asked) { pen.text(X(6), m.rows[0] + shift - 28, '?', 'm-strong', {size: 34}); pen.text(X(top), m.rows[0] + shift + (wide ? 52 : 44), 'days', 'm-note', {anchor: 'end', size: m.font}); }
    }
  };
});
