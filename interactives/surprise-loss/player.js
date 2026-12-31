// The loss on one example labelled 1, as the model's belief in that label falls.
//
// The tracked object is the point on the curve. Two equal drops in belief cost very different
// amounts, and every halving of the belief costs the same. The panel's data-* attributes hold
// the schedule; every loss is computed here as minus the natural logarithm.
window.BookScene('surprise-loss-excerpt', ({root, numbers, span}) => {
  const [high, middle, low] = numbers('drops'), halved = numbers('halved'), [top] = numbers('lossTop'), [least, most] = numbers('beliefRange');
  const loss = p => -Math.log(p), stops = [high, middle, low, ...halved], show = v => v.toFixed(2), belief = p => String(Number(p.toFixed(p < 0.1 ? 3 : 2)));
  const times = (loss(low) - loss(middle)) / (loss(middle) - loss(high));
  const steps = [
    {name: 'Predict', caption: 'The true label is 1. How does the loss grow as belief in it falls?'},
    {name: 'First drop', caption: `Belief falls from ${high} to ${middle}. The loss rises by ${show(loss(middle) - loss(high))}.`},
    {name: 'Same drop', caption: `The same drop again, from ${middle} to ${low}, costs almost ${['', '', 'two', 'three'][Math.round(times)]} times as much.`},
    {name: 'Halve', caption: `Now halve the belief, three times. Every halving adds ${show(Math.log(2))}.`},
    {name: 'Takeaway', caption: 'Being sure and wrong is expensive: the loss grows without limit.'}
  ];
  return {
    steps, shown: 0,
    modes: {
      wide: {viewBox: [713, 330], font: 15, left: 62, right: 690, top: 22, base: 272},
      narrow: {viewBox: [330, 330], font: 13.5, left: 34, right: 318, top: 22, base: 272}
    },
    lit: {'sl-on': [1, 2, 3]},
    // `at` counts along the stops: 0 is the first belief, 2 the end of the second drop.
    state: (step, f) => ({at: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.55) : step === 2 ? 1 + span(f, 0.1, 0.55) : step === 3 ? 2 + [0, 1, 2].reduce((sum, i) => sum + span(f, 0.06 + 0.27 * i, 0.24 + 0.27 * i), 0) : stops.length - 1, mine: null}),
    dial: {value: s => read(s), set: (s, p) => ({...s, mine: p}), text: p => `belief ${belief(p)}, loss ${show(loss(p))}`},
    publish: s => ({belief: read(s), loss: loss(read(s))}),
    label: s => `The loss is ${show(loss(read(s)))} when the belief in the true label is ${belief(read(s))}.`
      + (s.mine === null && s.at >= 1 ? ` Falling from ${high} to ${middle} added ${show(loss(middle) - loss(high))}.` : '') + (s.mine === null && s.at >= 2 ? ` Falling from ${middle} to ${low} added ${show(loss(low) - loss(middle))}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = p => m.left + p * (m.right - m.left), Y = v => m.base - v / top * (m.base - m.top);
      pen.line(m.left, m.base, m.right, m.base, 'm-axis'); pen.line(m.left, m.top - 6, m.left, m.base, 'm-axis');
      [0, 1, 2, 3, 4, 5].filter(v => v <= top).forEach(v => pen.text(m.left - 9, Y(v) + 5, String(v), 'm-note', {anchor: 'end', size: 13}));
      [0, 0.5, 1].forEach(p => pen.text(X(p), m.base + 20, String(p), 'm-note', {size: 13}));
      pen.text((X(0.5) + X(1)) / 2, m.base + 42, 'belief in the true label', 'm-pred', {size: 14, anchor: 'middle'});
      pen.text(m.left + 10, m.top - 6, 'loss', 'm-loss m-strong', {anchor: 'start'});
      const d = []; for (let i = 0; i <= 240; i++) { const p = Math.exp(-top * (1 - i / 240)); d.push(`${X(p).toFixed(1)} ${Y(loss(p)).toFixed(1)}`); }
      pen.path('M' + d.join('L'), 'sl-curve');
      const now = read(s), px = X(now), py = Y(loss(now));
      if (s.mine === null) stops.slice(1).forEach((to, i) => {
        const done = Math.max(0, Math.min(1, s.at - i)); if (done === 0) return;
        const from = stops[i], end = from * (to / from) ** done, halving = i >= 2;
        // The drop runs along the level it started from; the rise stands at its end.
        if (!halving) pen.line(X(from), Y(loss(from)), X(end), Y(loss(from)), 'sl-drop');
        const x = halving ? X(low) + (wide ? 26 : 22) : X(end);
        if (halving) pen.line(X(end) + 6, Y(loss(end)), x, Y(loss(end)), 'sl-level');
        pen.line(x, Y(loss(from)) - (halving ? 1.5 : 0), x, Y(loss(end)), 'sl-rise', {'data-mark': `rise-${i}`});
        if (done === 1) pen.text(x + 9, (Y(loss(from)) + Y(loss(to))) / 2 + 5, `+${show(loss(to) - loss(from))}${i === 2 ? ' per halving' : ''}`, 'm-loss m-strong sl-halo', {anchor: 'start', value: `rise-${i}`});
      });
      if (step >= 3 && s.mine === null) pen.line(X(low), Y(loss(low)), X(low) + (wide ? 26 : 22), Y(loss(low)), 'sl-level');
      pen.line(px, m.base, px, py, 'sl-stem'); pen.circle(px, py, 7, 'sl-point', {'data-mark': 'point'});
      const note = `belief ${belief(now)}, loss ${show(loss(now))}`;
      if (s.mine !== null) pen.text(m.right, m.top + 6, note, 'm-strong', {anchor: 'end', value: 'reading'});
      else if (step === 0) pen.text(px + (wide ? 0 : 20), py - 18, note, 'm-strong', {anchor: wide ? 'middle' : 'end', value: 'reading'});
      else pen.text(m.right, m.top + 6, note, 'm-strong', {anchor: 'end', value: 'reading'});
    }
  };
  function read(s) {
    if (s.mine !== null) return s.mine;
    const i = Math.min(stops.length - 2, Math.floor(s.at));
    return stops[i] * (stops[i + 1] / stops[i]) ** (s.at - i);
  }
});
