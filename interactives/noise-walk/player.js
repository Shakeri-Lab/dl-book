// Diffusion: noise is added step by step until the data is gone, and a learned walk leads back.
//
// Time runs from left to right, the value of a point from bottom to top. The tracked objects are
// twelve points. Going right they follow the chapter's noise schedule. Going left, twelve new
// points follow the chapter's reverse mean with the exact noise guess, which this two-cluster
// example has in closed form. The random numbers come from the declared seed.
window.BookScene('noise-walk-excerpt', ({numbers, span, clamp01, num}) => {
  const [center] = numbers('center'), [spread] = numbers('spread'), [first, last] = numbers('beta'), [T] = numbers('steps'), [seed] = numbers('seed'), [many] = numbers('points');
  const beta = Array.from({length: T}, (_, i) => first + (last - first) * i / (T - 1)), left = [1]; beta.forEach((b, i) => left.push(left[i] * (1 - b)));
  let word = seed; const uniform = () => { word = word + 0x6D2B79F5 | 0; let t = Math.imul(word ^ word >>> 15, 1 | word); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, normal = () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
  const start = Array.from({length: many}, (_, i) => (i < many / 2 ? -center : center) + spread * normal());
  const out = start.map(x => { const p = [x]; for (let t = 0; t < T; t++) p.push(Math.sqrt(1 - beta[t]) * p[t] + Math.sqrt(beta[t]) * normal()); return p; });
  const law = t => ({mu: center * Math.sqrt(left[t]), v: spread * spread * left[t] + 1 - left[t]}), bump = (x, m, v) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v), density = (x, t) => { const {mu, v} = law(t); return (bump(x, -mu, v) + bump(x, mu, v)) / 2; };
  // The best possible guess of the noise in x at step t, from the slope of the log density.
  const guess = (x, t) => { const {mu, v} = law(t), a = bump(x, -mu, v), b = bump(x, mu, v); return Math.sqrt(1 - left[t]) * (x - mu * (b - a) / (a + b)) / v; };
  const home = Array.from({length: many}, () => { const p = Array(T + 1); p[T] = normal(); for (let t = T; t > 0; t--) { const b = beta[t - 1]; p[t - 1] = (p[t] - b / Math.sqrt(1 - left[t]) * guess(p[t], t)) / Math.sqrt(1 - b) + Math.sqrt(b * (1 - left[t - 1]) / (1 - left[t])) * normal(); } return p; });
  const signal = Math.sqrt(left[T]), percent = `${Number((100 * signal).toFixed(1))}%`;
  const steps = [
    {name: 'Predict', caption: `The data has two clusters. Add a little noise ${T} times. What is left of them?`},
    {name: 'Add noise', caption: 'Every step shrinks the points a little and adds some noise.'},
    {name: 'Noise', caption: `After ${T} steps only ${percent} of the signal is left. The clusters are gone.`},
    {name: 'Go back', caption: 'Now start from new noise. A model guesses the noise, and each step removes a little.'},
    {name: 'New data', caption: 'The new points end up in the same two clusters. They are new data.'},
    {name: 'Takeaway', caption: 'Adding noise needs no learning. The way back is what the model learns.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 338], font: 16, from: 96, to: 617, mid: 166, unit: 33, side: 170, r: 4.6},
      narrow: {viewBox: [330, 330], font: 13.5, from: 48, to: 282, mid: 162, unit: 33, side: 86, r: 3.8}
    },
    lit: {'nw-adding': [1, 2], 'nw-guessing': [3, 4]},
    state: (step, f) => ({out: step === 0 ? 0 : step === 1 ? T * clamp01((f - 0.05) / 0.8) : T, back: step < 3 ? T : step === 3 ? T * (1 - clamp01((f - 0.08) / 0.8)) : 0, way: step < 3 ? 'out' : 'back', end: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.4) : 1}),
    publish: s => ({way: s.way, at: s.way === 'out' ? s.out : s.back, ends: JSON.stringify((s.way === 'out' ? out : home).map(p => p[s.way === 'out' ? T : 0]))}),
    label: s => s.way === 'out' ? (s.out === 0 ? 'Twelve points in two clusters, at step 0.' : s.out === T ? 'Twelve paths from two clusters on the left to one cloud of noise on the right.' : `Twelve points after ${Math.round(s.out)} steps of noise.`) : s.back === 0 ? 'Twelve paths from noise on the right back to two clusters on the left.' : `Twelve new points on their way back, at step ${Math.round(s.back)}.`,
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = t => m.from + t / T * (m.to - m.from), Y = x => m.mid - x * m.unit, reach = 4.3;
      pen.rect(m.from, Y(reach), m.to - m.from, 2 * reach * m.unit, 'nw-field', {rx: 4});
      // The share of points at each height, drawn sideways at both ends.
      const hill = (t, x, way, cls, opacity) => { const pts = []; for (let v = -reach; v <= reach + 1e-9; v += 0.1) pts.push(`${num(x + way * density(v, t) * m.side * 0.55)} ${num(Y(v))}`); pen.path(`M${x} ${num(Y(-reach))}L${pts.join('L')}L${x} ${num(Y(reach))}Z`, cls, {opacity}); };
      hill(0, m.from, -1, 'nw-data', 1); if (s.end > 0) hill(T, m.to, 1, 'nw-noise-hill', s.end);
      const walk = (path, from, to, cls, id) => { const pts = [], low = Math.min(from, to), high = Math.max(from, to), at = t => { const n = Math.min(T - 1, Math.floor(t)), r = t - n; return path[n] + (path[n + 1] - path[n]) * r; }; pts.push([low, at(low)]); for (let t = Math.ceil(low + 1e-9); t < high; t++) pts.push([t, path[t]]); pts.push([high, at(high)]); if (high - low > 0.01) pen.path('M' + pts.map(([t, x]) => `${num(X(t))} ${num(Y(x))}`).join('L'), `nw-path ${cls}`, {'data-mark': `path-${id}`}); pen.circle(X(to), Y(at(to)), m.r, `nw-dot ${cls}`, {'data-mark': `dot-${id}`}); };
      if (s.way === 'out') out.forEach((p, i) => walk(p, 0, s.out, i < many / 2 ? 'is-low' : 'is-high', i)); else home.forEach((p, i) => walk(p, T, s.back, 'is-new', i));
      const foot = Y(-reach); pen.text(m.from, foot + 22, 'step 0', 'm-note'); pen.text(m.to, foot + 22, `step ${T}`, 'm-note'); pen.text(m.from - (wide ? 8 : 0), Y(reach) - 10, s.way === 'back' && s.back === 0 ? 'new data' : 'data', 'm-input m-strong'); if (s.end === 1) pen.text(m.to + (wide ? 8 : 0), Y(reach) - 10, 'noise', 'm-strong');
      const cx = (m.from + m.to) / 2, long = wide ? 74 : 40, y = foot + 17; if (step >= 1) { const back = s.way === 'back'; pen.arrow(back ? cx + long : cx - long, y, back ? cx - long : cx + long, y, back ? 'nw-way is-back' : 'nw-way', {head: 13}); pen.text(cx, Y(reach) - 10, back ? 'taking noise out' : 'adding noise', `m-strong ${back ? 'm-pred' : 'm-loss'}`); }
      if (step === 0) pen.text(m.to - 40, m.mid + 12, '?', 'm-strong', {size: 36}); if (step === 2 && s.end === 1) pen.text(m.to - 12, Y(reach) + 26, `signal left: ${percent}`, 'm-strong nw-halo', {anchor: 'end', value: 'signal'});
      if (step >= 4) pen.text(m.from + 12, m.mid + 5, `${home.filter(p => p[0] > 0).length} above, ${home.filter(p => p[0] < 0).length} below`, 'm-strong nw-halo', {anchor: 'start', value: 'ends'});
    }
  };
});
