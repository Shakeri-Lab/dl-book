// Three ways to compare distributions: two equal piles slide apart, and only one measure notices.
//
// Above, the piles P and Q on one axis. Below, the three measures over the same axis: the marked
// points stand right under the left edge of the sliding pile. The piles are made up, two blocks of
// width 1, so that all three measures can be worked out by hand; the definitions are the appendix's.
window.BookScene('moving-mass-excerpt', ({numbers, span, clamp01, num}) => {
  const [usual] = numbers('distance'), [far] = numbers('far'), log2 = Math.log(2), js = d => Math.min(1, d) * log2, show = v => v.toFixed(2), kl = d => d > 0 ? '∞' : '0';
  const steps = [
    {name: 'Predict', caption: 'Two equal piles stand apart. Which number says how far apart they are?'},
    {name: 'KL', caption: 'KL compares heights. Where one pile is missing, the ratio, and so KL, is infinite.'},
    {name: 'JS', caption: `JS compares both with their mixture. Once they no longer overlap, it stays at ${show(log2)}.`},
    {name: 'Wasserstein', caption: 'Wasserstein asks how far the pile must be carried. It grows with every step.'},
    {name: 'Farther', caption: 'Move the pile farther away. KL and JS stay as they are, Wasserstein grows.'},
    {name: 'Takeaway', caption: 'KL and JS compare heights place by place. Wasserstein also knows how far places are apart.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, from: 50, unit: 128, floor: 104, tall: 62, zero: 300, up: 31, top: 150, name: 54},
      narrow: {viewBox: [330, 372], font: 13.5, from: 26, unit: 58, floor: 98, tall: 56, zero: 330, up: 36, top: 158, name: 28}
    },
    lit: {'mm-kl': [1], 'mm-js': [2], 'mm-w': [3, 4]},
    state: (step, f) => ({d: step === 0 ? usual : step === 1 ? usual * span(f, 0.12, 0.6) : step === 2 ? 2.4 * clamp01((f - 0.05) / 0.75) : step === 3 ? usual + (2.4 - usual) * span(f, 0.05, 0.6) : step === 4 ? 2.4 + (far - 2.4) * span(f, 0.08, 0.6) : far, kl: step >= 1 ? 1 : 0, js: step >= 2 ? 1 : 0, w: step >= 3 ? 1 : 0, carry: step >= 3 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.d, set: (s, d) => ({d, kl: 1, js: 1, w: 1, carry: 1, asked: false}), text: d => `distance ${d.toFixed(1)}`},
    publish: s => ({distance: s.d, js: js(s.d), w: s.d}),
    label: s => `Two piles of width 1 at a distance of ${s.d.toFixed(2)}.` + (s.kl ? ` KL is ${s.d > 0 ? 'infinite' : '0'}.` : '') + (s.js ? ` JS is ${show(js(s.d))}.` : '') + (s.w ? ` Wasserstein is ${show(s.d)}.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, u = m.unit, X = d => m.from + d * u, {floor, tall, zero, top} = m, end = X(5), V = v => zero - v * m.up, d = s.d;
      pen.line(m.from - 8, floor, end + 8, floor, 'm-axis'); pen.rect(X(0), floor - tall, u, tall, 'mm-p', {'data-mark': 'p'}); pen.rect(X(d), floor - tall, u, tall, 'mm-q', {'data-mark': 'q'}); pen.text(X(0) + 8, floor - tall - 9, 'P', 'm-input m-strong', {anchor: 'start', size: wide ? 19 : 16}); pen.text(X(d) + u - 8, floor - tall - 9, 'Q', 'm-target m-strong', {anchor: 'end', size: wide ? 19 : 16});
      // Every grain is carried by the same distance.
      if (s.carry && d > 0.25) [0.2, 0.5, 0.8].forEach((p, i) => pen.arrow(X(p), floor - tall * (0.78 - 0.28 * i), X(p + d), floor - tall * (0.78 - 0.28 * i), 'mm-carry', {head: wide ? 10 : 8, 'data-mark': `carry-${i}`}));
      pen.line(X(d), floor, X(d), zero, 'mm-drop'); pen.line(m.from, zero, end, zero, 'm-axis'); pen.line(m.from, top - 6, m.from, zero, 'm-axis'); for (let k = 0; k <= 4; k++) pen.text(X(k), zero + (wide ? 20 : 18), String(k), 'm-note', {size: wide ? 15 : 13.5}); pen.text(end, zero + (wide ? 20 : 35), 'distance', 'm-note', {anchor: 'end', size: m.font});
      if (s.asked) { pen.text(X(d) + 30, (top + zero) / 2 + 10, '?', 'm-strong', {size: 34}); return; }
      const trace = (fn, cls, mark) => { const pts = d <= 0 ? [[0, 0]] : [0, ...(d > 1 ? [1] : []), d].map(t => [t, fn(t)]); if (pts.length > 1) pen.path('M' + pts.map(([a, b]) => `${num(X(a))} ${num(V(b))}`).join('L'), `mm-trace ${cls}`, {'data-mark': `trace-${mark}`}); pen.circle(X(d), V(fn(d)), wide ? 7 : 6, `mm-point ${cls}`, {'data-mark': mark}); };
      // The names stand one above the other when the points lie close together.
      const turn = wide ? 3.1 : 2.45, gap = wide ? 19 : 17, name = (y, text, cls, id) => pen.text(d > turn ? X(d) - (wide ? 14 : 11) : X(d) + (wide ? 14 : 11), y, text, `${cls} m-strong mm-halo`, {anchor: d > turn ? 'end' : 'start', size: wide ? 17 : 14.5, value: id});
      if (s.kl) { if (d > 0) { pen.line(X(0) + 2, top, X(d), top, 'mm-trace is-kl'); pen.path(`M${X(0)} ${zero}V${top}`, 'mm-jump'); } pen.circle(X(d), d > 0 ? top : zero, wide ? 7 : 6, 'mm-point is-kl', {'data-mark': 'kl'}); name(d > turn ? top - 9 : d > 0 ? top + 6 : zero - 6 - gap * (s.js + s.w), `KL ${kl(d)}`, 'm-loss', 'kl'); }
      if (s.js) { trace(js, 'is-js', 'js'); name(zero - 4, `JS ${show(js(d))}`, 'm-pred', 'js'); }
      if (s.w) { trace(t => t, 'is-w', 'w'); name(Math.min(V(d) - (wide ? 9 : 8), zero - 5 - gap), `Wasserstein ${show(d)}`, 'm-param', 'w'); }
    }
  };
});
