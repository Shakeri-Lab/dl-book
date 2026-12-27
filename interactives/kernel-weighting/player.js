// Kernel weighting: a bell sits over the query, each key's bar rises to the bell, the bars'
// shares are the weights, and the prediction is the values averaged with those weights.
//
// One picture on one input axis. The upper half carries the three observed values and the
// prediction; the lower half carries the bell and the bars. The tracked object is the query:
// the bell, the bars, the rays and the prediction all follow from its position. The panel's
// data-* attributes mirror the chapter's cell and nothing below retypes one of its numbers.
window.BookScene('kernel-weighting-excerpt', ({numbers, span, num, ease}) => {
  const keys = numbers('keys'), values = numbers('values');
  const [h] = numbers('bandwidth'), [home] = numbers('query');
  const first = keys[0], last = keys[keys.length - 1];
  const bell = (q, k) => Math.exp(-((q - k) ** 2) / (2 * h * h));
  const read = q => {
    const heights = keys.map(k => bell(q, k)), total = heights.reduce((a, b) => a + b, 0);
    const weights = heights.map(a => a / total);
    return {heights, weights, prediction: weights.reduce((sum, w, i) => sum + w * values[i], 0)};
  };
  const percent = w => `${Math.round(100 * w)}%`;
  const steps = [
    {name: 'Predict', caption: `The query sits at ${home}. Which observation should count most?`},
    {name: 'Closeness', caption: 'Put a bell over the query. The closer a key, the taller its bar.'},
    {name: 'Weights', caption: 'Each bar’s share of the total is its weight.'},
    {name: 'Average', caption: 'Average the three values with those weights: that is the prediction.'},
    {name: 'Slide left', caption: 'Slide the query. The bell moves with it, and so do the weights.'},
    {name: 'Slide right', caption: 'Each key takes over as the query passes it.'},
    {name: 'Takeaway', caption: 'The nearest observations carry the prediction, and it never leaves their range.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 404], font: 15, left: 78, right: 690, top: 34, base: 196, floor: 372, tall: 116, bar: 46, r: 8, note: 14},
      narrow: {viewBox: [330, 404], font: 13.5, left: 40, right: 320, top: 34, base: 196, floor: 372, tall: 116, bar: 32, r: 7, note: 13}
    },
    lit: {'kw-near': [1], 'kw-share': [2], 'kw-mix': [3, 6]},
    state(step, f) {
      const s = {q: home, bell: 0, bars: 0, share: 0, rays: 0, answer: 0, from: null, to: null};
      if (step >= 1) { s.bell = step > 1 ? 1 : span(f, 0, 0.35); s.bars = step > 1 ? 1 : span(f, 0.3, 0.7); }
      if (step >= 2) s.share = step > 2 ? 1 : span(f, 0.05, 0.4);
      if (step >= 3) { s.rays = step > 3 ? 1 : span(f, 0, 0.35); s.answer = step > 3 ? 1 : span(f, 0.35, 0.65); }
      if (step === 4) s.q = home + (first - home) * span(f, 0.05, 0.85);
      if (step === 5) s.q = first + (last - first) * ease(Math.min(1, f / 0.9));
      if (step === 6) s.q = last + (home - last) * span(f, 0.05, 0.5);
      // The green trail: every query visited so far, each with its own prediction.
      if (step >= 4) { s.from = step === 4 ? s.q : first; s.to = step === 4 ? home : step === 5 ? Math.max(home, s.q) : last; }
      return s;
    },
    publish: s => ({q: s.q, weights: JSON.stringify(read(s.q).weights), prediction: read(s.q).prediction, revealed: s.answer > 0}),
    label: s => `Three observations at ${keys.join(', ')}, with a query at ${s.q.toFixed(2)}.`
      + (s.share > 0 ? ` Weights ${read(s.q).weights.map(percent).join(', ')}.` : '')
      + (s.answer > 0 ? ` Prediction ${read(s.q).prediction.toFixed(2)}.` : ''),
    picture(s, m, pen, step) {
      const x = k => m.left + (k - 0.3) / (last + 0.5 - 0.3) * (m.right - m.left);
      const y = v => m.base - (v - 1.2) / (3 - 1.2) * (m.base - m.top);
      const {heights, weights, prediction} = read(s.q);
      const qx = x(s.q);
      // Upper half: value against position.
      pen.line(m.left, m.base, m.right, m.base, 'm-axis');
      [1.5, 2, 2.5].forEach(v => pen.text(m.left - 10, y(v) + 5, v.toFixed(1), 'm-note', {anchor: 'end', size: m.note}));
      pen.text(m.left - 10, m.top - 14, 'value', 'm-note', {anchor: 'start', size: m.note});
      pen.line(qx, m.top - 8, qx, m.floor, 'kw-query');
      if (s.from !== null) {
        const points = [];
        for (let q = s.from; q < s.to; q += 0.05) points.push(q);
        points.push(s.to);
        pen.path('M' + points.map(q => `${num(x(q))} ${num(y(read(q).prediction))}`).join('L'), 'kw-trail');
      }
      if (s.rays > 0) keys.forEach((k, i) => pen.line(x(k), y(values[i]), qx, y(prediction), 'kw-ray',
        {'stroke-width': 1 + 9 * weights[i], opacity: s.rays * (0.12 + 0.5 * weights[i])}));
      keys.forEach((k, i) => {
        pen.circle(x(k), y(values[i]), m.r, 'kw-dot', {'data-mark': `value-${i}`});
        if (step === 0 || step === 3) pen.text(x(k), y(values[i]) - m.r - 8, values[i].toFixed(1), 'm-target m-strong', {size: m.font});
      });
      if (s.answer > 0) {
        const py = y(prediction), side = s.q > 4 ? -1 : 1;
        pen.path(`M${num(qx)} ${num(py - 10)}l10 10 -10 10 -10 -10z`, 'kw-answer', {opacity: s.answer, 'data-mark': 'prediction'});
        pen.text(qx + side * 18, py + 24, prediction.toFixed(2), 'm-pred m-strong kw-halo', {anchor: side > 0 ? 'start' : 'end', size: m.font + 3, value: 'prediction', opacity: s.answer});
      }
      // Lower half: the bell and what it hands each key.
      pen.line(m.left, m.floor, m.right, m.floor, 'm-axis');
      if (s.bell > 0) {
        const curve = [];
        for (let i = 0; i <= 90; i++) { const k = 0.3 + (last + 0.2) * i / 90; curve.push(`${num(x(k))} ${num(m.floor - m.tall * s.bell * bell(s.q, k))}`); }
        pen.path(`M${curve.join('L')}`, 'kw-bell');
      }
      keys.forEach((k, i) => {
        const tall = m.tall * s.bars * heights[i];
        if (s.bars > 0) pen.rect(x(k) - m.bar / 2, m.floor - tall, m.bar, tall, 'kw-bar', {'data-mark': `bar-${i}`});
        if (s.share > 0) pen.text(x(k), m.floor - tall - 9, percent(weights[i]), 'm-strong kw-halo', {size: m.font + 1, value: `weight-${i}`, opacity: s.share});
        pen.text(x(k), m.floor + 21, String(k), 'm-input', {size: m.font});
      });
      const tag = m.font * 0.62 * 11;
      pen.text(Math.min(m.right - tag / 2, Math.max(m.left + tag / 2, qx)), m.base + 19, `query ${s.q.toFixed(s.q === home ? 1 : 2)}`, 'm-input m-strong kw-halo', {size: m.font});
    }
  };
});
