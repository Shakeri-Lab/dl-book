// The error p − y: surprising points go on teaching the line, known ones let go.
//
// The tracked object is the error of every point, drawn as a halo around it and as a bar beside the
// plane. The line of a logistic model is trained by gradient descent; between the two dashed lines the
// model is unsure. The points are made up, and every step follows the chapter's gradient.
window.BookScene('let-go-excerpt', ({numbers, span, clamp01, num}) => {
  const flat = numbers('points'), P = Array.from({length: flat.length / 3}, (_, i) => flat.slice(3 * i, 3 * i + 3)), [rate] = numbers('rate'), [rounds] = numbers('steps'), [quiet] = numbers('quiet'), size = P.length, sigmoid = z => 1 / (1 + Math.exp(-z));
  const path = [[0, 0, 0]]; for (let k = 0; k < rounds; k++) { const [a, b, c] = path[k], g = [0, 0, 0]; for (const [x, y, label] of P) { const e = sigmoid(a * x + b * y + c) - label; g[0] += e * x; g[1] += e * y; g[2] += e; } path.push([a - rate * g[0] / size, b - rate * g[1] / size, c - rate * g[2] / size]); }
  const at = k => { const i = Math.min(rounds, Math.floor(k)), t = k - i; return t > 0 ? path[i].map((v, j) => v + (path[i + 1][j] - v) * t) : path[i]; }, errors = m => P.map(([x, y, label]) => sigmoid(m[0] * x + m[1] * y + m[2]) - label), loud = e => e.filter(v => Math.abs(v) > quiet).length, edge = Math.log((1 - quiet) / quiet), last = errors(path[rounds]);
  const steps = [
    {name: 'Predict', caption: 'Before training every point pulls equally on the line. Which ones will go on pulling?'},
    {name: 'Error', caption: 'Every point pulls with its error, p − y. At first all are one half.'},
    {name: 'Train', caption: 'Training turns the line, and the errors of most points melt away.'},
    {name: 'Quiet', caption: 'Far from the line the model is sure and right. These points have let go.'},
    {name: 'Loud', caption: 'The points near the line still pull. They decide where it goes from here.'},
    {name: 'Takeaway', caption: 'The error p − y shares out the work: surprising points teach, known ones rest.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 322], font: 16, origin: [206, 162], unit: 74, box: [6, 6, 400, 310], r: 6.5, bars: [440, 690, 152], reach: 108, text: [440, 296]},
      narrow: {viewBox: [330, 404], font: 13.5, origin: [165, 120], unit: 60, box: [2, 2, 326, 236], r: 5.5, bars: [6, 324, 310], reach: 46, text: [6, 396]}
    },
    lit: {'lg-error': [1, 3, 4]},
    state: (step, f) => ({k: step < 2 ? 0 : step === 2 ? rounds * clamp01((f - 0.04) / 0.8) ** 2 : rounds, show: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : 1, mark: step === 3 ? -1 : step === 4 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.k, set: (s, k) => ({k: Math.round(k), show: 1, mark: 0, asked: false}), text: k => `${Math.round(k)} ${Math.round(k) === 1 ? 'step' : 'steps'}`},
    publish: s => { const m = at(s.k), e = errors(m); return {steps: num(s.k), model: m.map(v => v.toFixed(6)).join(' '), errors: e.map(v => v.toFixed(5)).join(' '), loud: loud(e)}; },
    label: s => { const e = errors(at(s.k)); return `After ${Math.round(s.k)} steps ${loud(e)} of ${size} points have an error of more than ${quiet}.`; },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [ox, oy] = m.origin, u = m.unit, [bx, by, bw, bh] = m.box, X = x => ox + x * u, Y = y => oy - y * u, model = at(s.k), [a, b, c] = model, e = errors(model), steep = Math.hypot(a, b), tone = label => label ? 'is-one' : 'is-zero';
      pen.rect(bx, by, bw, bh, 'lg-plane', {rx: 4});
      // The part of the plane where the score lies between two values, cut out of its four corners.
      const corners = [[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]].map(([x, y]) => [(x - ox) / u, (oy - y) / u]), score = ([x, y]) => a * x + b * y + c, cut = (poly, limit, sign) => poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length], d = sign * (score(p) - limit), g = sign * (score(q) - limit), cross = d * g < 0 ? [[p[0] + (q[0] - p[0]) * d / (d - g), p[1] + (q[1] - p[1]) * d / (d - g)]] : []; return d >= 0 ? [p, ...cross] : cross; }), part = (from, to) => cut(cut(corners, from, 1), to, -1), draw = (poly, cls, id) => { if (poly.length > 2) pen.path('M' + poly.map(([x, y]) => `${num(X(x))} ${num(Y(y))}`).join('L') + 'Z', cls, {'data-mark': id}); };
      if (steep > 1e-6) { draw(part(-1e9, 0), 'lg-side is-zero', 'side-0'); draw(part(0, 1e9), 'lg-side is-one', 'side-1'); const rim = (limit, cls, id) => { const on = []; corners.forEach((p, i) => { const q = corners[(i + 1) % 4], d = score(p) - limit, g = score(q) - limit; if (d * g < 0) on.push([p[0] + (q[0] - p[0]) * d / (d - g), p[1] + (q[1] - p[1]) * d / (d - g)]); }); if (on.length === 2) pen.line(X(on[0][0]), Y(on[0][1]), X(on[1][0]), Y(on[1][1]), cls, {'data-mark': id}); }; rim(-edge, 'lg-rim', 'rim-0'); rim(edge, 'lg-rim', 'rim-1'); rim(0, 'lg-line', 'line'); }
      const calm = i => Math.abs(last[i]) <= quiet, fade = i => s.mark === 0 || (s.mark < 0 ? calm(i) : !calm(i)) ? undefined : 0.25;
      P.forEach(([x, y, label], i) => { if (s.show > 0) pen.circle(X(x), Y(y), m.r + Math.abs(e[i]) * s.show * (wide ? 34 : 27), `lg-halo ${tone(label)}`, {'data-mark': `halo-${i}`, opacity: fade(i)}); });
      P.forEach(([x, y, label], i) => { if (label) pen.rect(X(x) - m.r, Y(y) - m.r, 2 * m.r, 2 * m.r, 'lg-point is-one', {'data-mark': `point-${i}`, opacity: fade(i)}); else pen.circle(X(x), Y(y), m.r, 'lg-point is-zero', {'data-mark': `point-${i}`, opacity: fade(i)}); });
      if (s.asked) { pen.text((m.bars[0] + m.bars[1]) / 2, m.bars[2] + 10, '?', 'm-strong', {size: 34}); return; }
      const [x0, x1, mid] = m.bars, pitch = (x1 - x0) / size; pen.text(x0, mid - m.reach * 0.68 - (wide ? 12 : 10), 'error p − y of every point', 'm-loss m-strong', {anchor: 'start', size: m.font}); e.forEach((v, i) => { const h = Math.abs(v) * s.show * m.reach; pen.rect(x0 + (i + 0.12) * pitch, v > 0 ? mid - h : mid, pitch * 0.76, h, `lg-bar ${tone(P[i][2])}`, {'data-mark': `bar-${i}`, opacity: fade(i)}); }); pen.line(x0, mid, x1, mid, 'm-axis');
      if (s.show === 1) { pen.text(m.text[0], m.text[1], wide ? `error above ${quiet}` : `points with an error above ${quiet}`, 'm-note', {anchor: 'start', size: m.font}); pen.text(x1, m.text[1], `${loud(e)} of ${size}`, 'm-strong', {anchor: 'end', size: wide ? 20 : 17, value: 'loud'}); }
    }
  };
});
