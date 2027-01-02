// Attention alone averages the tokens until they are all alike; a shortcut keeps their differences.
//
// Five tokens as points in a plane, twice: on the left each layer replaces a token by its average, on
// the right the average is added to it. The tracked object is the spread of the five points. Both
// views follow the middle of the tokens, and the right one zooms out as they grow.
window.BookScene('melting-tokens-excerpt', ({root, numbers, span, clamp01, num}) => {
  const words = root.dataset.words.split(' '), flat = numbers('tokens'), start = words.map((_, i) => flat.slice(2 * i, 2 * i + 2)), [sharp] = numbers('sharp'), [usual, most] = numbers('layers'), size = words.length;
  const layer = (X, keep) => { const r = X.reduce((s, x) => s + x[0] ** 2 + x[1] ** 2, 0) / size, weights = X.map(x => { const z = X.map(y => sharp * (x[0] * y[0] + x[1] * y[1]) / r), top = Math.max(...z), e = z.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); }); return X.map((x, i) => x.map((v, j) => (keep ? v : 0) + weights[i].reduce((s, w, k) => s + w * X[k][j], 0))); }, run = keep => { const all = [start]; for (let k = 0; k < most; k++) all.push(layer(all[k], keep)); return all; }, runs = [run(false), run(true)];
  const middle = X => [0, 1].map(j => X.reduce((s, x) => s + x[j], 0) / size), spread = X => { const c = middle(X); return Math.sqrt(X.reduce((s, x) => s + (x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2, 0) / size); }, unit = spread(start), at = (all, t) => { const k = Math.min(most, Math.floor(t + 1e-9)), f = t - k; return f > 1e-9 && k < most ? all[k].map((x, i) => x.map((v, j) => v + (all[k + 1][i][j] - v) * f)) : all[k]; }, two = v => v.toFixed(2);
  const steps = [
    {name: 'Predict', caption: 'Each attention output is an average of tokens. What is left after six layers of averaging?'},
    {name: 'One layer', caption: 'Every token moves to an average, so it ends up inside the shape that they span.'},
    {name: 'Six layers', caption: 'Average the averages again and again, and all five tokens melt into one point.'},
    {name: 'Shortcut', caption: 'Now add the average to the token in place of replacing it. The differences survive.'},
    {name: 'Takeaway', caption: 'Attention mixes the tokens. The shortcut around it keeps them apart.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, left: [8, 30, 336, 250], right: [369, 30, 336, 250], alone: [180, 0], r: 8, room: [58, 24]},
      narrow: {viewBox: [330, 428], font: 13.5, left: [4, 24, 322, 164], right: [4, 236, 322, 164], alone: [0, 92], r: 6.5, room: [50, 18]}
    },
    lit: {'mt-only': [1, 2], 'mt-keep': [3]},
    state: (step, f) => { const t = step === 0 ? 0 : step === 1 ? span(f, 0.15, 0.75) : step === 2 ? 1 + (usual - 1) * clamp01((f - 0.05) / 0.8) : step === 3 ? usual * clamp01((f - 0.16) / 0.68) : usual; return {t, a: step < 3 ? t : usual, hull: step === 1 ? 1 : 0, slide: step < 3 ? 0 : step === 3 ? span(f, 0, 0.12) : 1, asked: step === 0}; },
    dial: {value: s => s.t, set: (s, t) => ({t: Math.round(t), a: Math.round(t), hull: 0, slide: 1, asked: false}), text: t => `${Math.round(t)} ${Math.round(t) === 1 ? 'layer' : 'layers'}`},
    publish: s => ({layers: num(s.t), alone: (spread(at(runs[0], s.a)) / unit).toFixed(6), kept: (spread(at(runs[1], s.t)) / unit).toFixed(6)}),
    label: s => s.asked ? 'Five tokens as points in a plane.' : `After ${Math.round(s.a)} ${Math.round(s.a) === 1 ? 'layer' : 'layers'} of attention alone the tokens have ${two(spread(at(runs[0], s.a)) / unit)} of their spread` + (s.slide === 1 ? `; after ${Math.round(s.t)} layers with a shortcut, ${two(spread(at(runs[1], s.t)) / unit)} times as much as at the start.` : '.'),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, colors = ['is-0', 'is-1', 'is-2', 'is-3', 'is-4'], draw = (box, k, title, tone, t, id) => {
        const [x0, y0, w, h] = box, X = at(runs[k], t), c = middle(X), reach = Y => { const o = middle(Y); return Math.max(...Y.map(x => Math.max(Math.abs(x[0] - o[0]) / (w / 2 - m.room[0]), Math.abs(x[1] - o[1]) / (h / 2 - m.room[1])))); }, u = 1 / Math.max(reach(start), reach(X)), px = x => x0 + w / 2 + (x[0] - c[0]) * u, py = x => y0 + h / 2 - (x[1] - c[1]) * u;
        pen.text(x0, y0 - 9, title, `${tone} m-strong`, {anchor: 'start', size: m.font}); pen.rect(x0, y0, w, h, 'mt-frame', {rx: 4}); pen.circle(x0 + w / 2, y0 + h / 2, unit * u, 'mt-start', {'data-mark': `ring-${id}`});
        if (s.hull) pen.path('M' + start.map(x => `${num(px(x))} ${num(py(x))}`).join('L') + 'Z', 'mt-hull', {'data-mark': 'hull'}); if (s.hull) start.forEach((x, i) => pen.line(px(x), py(x), px(X[i]), py(X[i]), `mt-way ${colors[i]}`));
        X.forEach((x, i) => { pen.circle(px(x), py(x), m.r, `mt-token ${colors[i]}`, {'data-mark': `token-${id}-${i}`}); }); if (spread(X) / unit > 0.45) X.forEach((x, i) => { const side = x[0] >= c[0] ? 1 : -1; pen.text(px(x) + side * (m.r + 5), py(x) + 5, words[i], 'm-strong mt-halo', {anchor: side > 0 ? 'start' : 'end', size: m.font}); }); else pen.text(x0 + w / 2, y0 + h / 2 - m.r - 10, spread(X) / unit < 0.03 ? 'all five tokens' : '', 'm-strong mt-halo', {size: m.font});
        if (!s.asked) { pen.text(x0, y0 + h + (wide ? 27 : 20), 'spread, 1 at the start', 'm-note', {anchor: 'start', size: m.font}); pen.text(x0 + w, y0 + h + (wide ? 29 : 21), two(spread(X) / unit), `${tone} m-strong`, {anchor: 'end', size: wide ? 22 : 18, value: id}); }
      };
      const [lx, ly, lw, lh] = m.left.map((v, i) => v + (i < 2 ? m.alone[i] * (1 - s.slide) : 0)); draw([lx, ly, lw, lh], 0, 'attention alone', 'm-loss', s.a, 'alone'); if (s.slide === 1) draw(m.right, 1, 'with a shortcut', 'm-pred', s.t, 'kept'); if (s.asked) pen.text(lx + lw / 2, ly + lh / 2 + 12, '?', 'm-strong', {size: 34});
    }
  };
});
