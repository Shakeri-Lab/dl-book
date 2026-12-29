// Kernel weighting: a light over the query, and points that count by how brightly they are lit.
//
// One picture on one input axis. The tracked object is the query: the light around it, the size
// of each point and the prediction all follow from its position. The light's brightness is the
// Gaussian kernel. The panel's data-* attributes mirror the chapter's cell.
window.BookScene('kernel-weighting-excerpt', ({numbers, span, num, ease}) => {
  const keys = numbers('keys'), values = numbers('values'), [h] = numbers('bandwidth'), [home] = numbers('query'), first = keys[0], last = keys[keys.length - 1];
  const glow = (q, k) => Math.exp(-((q - k) ** 2) / (2 * h * h));
  const read = q => { const lit = keys.map(k => glow(q, k)), total = lit.reduce((a, b) => a + b, 0), weights = lit.map(a => a / total); return {weights, prediction: weights.reduce((sum, w, i) => sum + w * values[i], 0)}; };
  const percent = w => `${Math.round(100 * w)}%`, at = read(home), short = v => String(Number(v.toFixed(1)));
  const steps = [
    {name: 'Predict', caption: `Three measured points. What value would you predict at ${home}?`},
    {name: 'Light', caption: 'Put a light over the query. The closer a point, the brighter it is.'},
    {name: 'Weights', caption: `Brightness becomes weight. The points count ${at.weights.slice(0, -1).map(percent).join(', ')} and ${percent(at.weights[at.weights.length - 1])}.`},
    {name: 'Average', caption: `Average the three values with these weights. The prediction is ${at.prediction.toFixed(2)}.`},
    {name: 'Slide', caption: 'Move the query. The light moves with it, and so does the prediction.'},
    {name: 'Takeaway', caption: 'Near points decide the prediction. Far points hardly count.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 350], font: 16, left: 24, right: 689, top: 34, base: 296, small: 7, grow: 17, d: 11},
      narrow: {viewBox: [330, 330], font: 13.5, left: 6, right: 324, top: 34, base: 278, small: 6, grow: 12, d: 9}
    },
    lit: {'kw-near': [1], 'kw-share': [2], 'kw-mix': [3, 5]},
    state(step, f) {
      const q = step < 4 ? home : step === 4 ? (f < 0.4 ? home + (first - home) * ease(f / 0.4) : first + (last - first) * ease(Math.min(1, (f - 0.4) / 0.5))) : last + (home - last) * span(f, 0.05, 0.5);
      return {q, light: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.5) : 1, share: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.5) : 1, answer: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.5) : 1, from: step < 4 ? null : step === 4 && f < 0.4 ? q : first, to: step < 4 ? null : step === 4 ? Math.max(home, q) : last};
    },
    dial: {value: s => s.q, set: (s, q) => ({q, light: 1, share: 1, answer: 1, from: null, to: null}), text: q => `query ${short(q)}`},
    publish: s => ({q: s.q, weights: JSON.stringify(read(s.q).weights), prediction: read(s.q).prediction, revealed: s.answer > 0}),
    label: s => `Three points at ${keys.join(', ')} with values ${values.join(', ')}, and a query at ${short(s.q)}.` + (s.share === 1 ? ` Weights ${read(s.q).weights.map(percent).join(', ')}.` : '') + (s.answer === 1 ? ` Prediction ${read(s.q).prediction.toFixed(2)}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = k => m.left + k / 6 * (m.right - m.left), Y = v => m.base - (v - 1) / 2.1 * (m.base - m.top), {weights, prediction} = read(s.q), qx = X(s.q);
      pen.rect(m.left, m.top - 12, m.right - m.left, m.base - m.top + 12, 'kw-dark');
      // The light: narrow strips whose strength is the kernel at that place.
      if (s.light > 0) for (let i = 0, n = 72, w = (m.right - m.left) / n; i < n; i++) { const power = glow(s.q, 6 * (i + 0.5) / n); if (power > 0.01) pen.rect(m.left + i * w, m.top - 12, w, m.base - m.top + 12, 'kw-light', {opacity: num(power * s.light)}); }
      pen.line(m.left, m.base, m.right, m.base, 'm-axis'); for (const k of [1, 2, 3, 4, 5]) pen.text(X(k), m.base + 21, String(k), 'm-note');
      if (s.from !== null && s.to - s.from > 0.01) { const points = []; for (let q = s.from; q < s.to; q += 0.05) points.push(q); points.push(s.to); pen.path('M' + points.map(q => `${num(X(q))} ${num(Y(read(q).prediction))}`).join('L'), 'kw-trail'); }
      pen.line(qx, m.top - 12, qx, m.base, 'kw-query'); const tag = m.font * 2.6; pen.text(Math.min(m.right - tag, Math.max(m.left + tag, qx)), m.top - 19, `query ${short(s.q)}`, 'm-input m-strong');
      if (s.answer > 0) keys.forEach((k, i) => { if (weights[i] > 0.005) pen.line(X(k), Y(values[i]), X(k) + (qx - X(k)) * s.answer, Y(values[i]) + (Y(prediction) - Y(values[i])) * s.answer, 'kw-ray', {'stroke-width': num(1.5 + 8 * weights[i])}); });
      keys.forEach((k, i) => {
        const r = m.small + m.grow * Math.sqrt(weights[i]) * s.share; pen.circle(X(k), Y(values[i]), num(r), 'kw-dot', {'data-mark': `point-${i}`});
        pen.text(X(k), Y(values[i]) - r - 9, values[i].toFixed(1), 'm-target m-strong kw-halo', {size: m.font + 1, 'data-label': `y-${i}`}); if (s.share === 1) pen.text(X(k), Y(values[i]) + r + m.font + 4, percent(weights[i]), 'm-strong kw-halo', {size: m.font + 2, value: `weight-${i}`});
      });
      if (!s.light) pen.text(qx, Y(2.05), '?', 'm-strong kw-halo', {size: 34});
      if (s.answer === 1) {
        // The number stands on the side away from the nearest point, or above when the page ends there.
        const y = Y(prediction), near = keys.reduce((a, k, i) => Math.abs(k - s.q) < Math.abs(keys[a] - s.q) ? i : a, 0), away = Math.abs(X(keys[near]) - qx), r = m.small + m.grow * Math.sqrt(weights[near]), wideText = (m.font + 5) * 2.1;
        const side = s.q >= keys[near] ? 1 : -1, clear = way => Math.max(m.d + 8, r - way * side * away + 7), room = side > 0 ? m.right - qx : qx - m.left, beside = clear(side) + wideText < room ? side : away < r ? -side : 0;
        pen.path(`M${num(qx)} ${num(y - m.d)}l${m.d} ${m.d} -${m.d} ${m.d} -${m.d} -${m.d}z`, 'kw-answer', {'data-mark': 'prediction'});
        pen.text(beside ? qx + beside * clear(beside) : Math.min(m.right - wideText / 2, Math.max(m.left + wideText / 2, qx)), beside ? y + 6 : Math.min(y, Y(values[near])) - r - m.font - 18, prediction.toFixed(2), 'm-pred m-strong kw-halo', {anchor: beside > 0 ? 'start' : beside < 0 ? 'end' : 'middle', size: m.font + 5, value: 'prediction'});
      }
    }
  };
});
