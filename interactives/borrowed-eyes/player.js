// Transfer: a borrowed trunk leaves few weights to learn, and it passes on only what it knows.
//
// Two ways to one classifier, and its accuracy for every number of labeled pictures. The tracked
// objects are the points on the curves. It is a toy: two classes as normal distributions, all sixty
// numbers of a picture against six borrowed features. The accuracies are averages over drawn samples.
window.BookScene('borrowed-eyes-excerpt', ({numbers, span, clamp01, num}) => {
  const [all, kept] = numbers('weights'), [full, fits, misses] = numbers('distance'), [usual] = numbers('labels'), [most] = numbers('most'), [repeats] = numbers('repeats'), [seed] = numbers('seed');
  const noise = []; { let s = seed; const next = () => (s = s * 48271 % 2147483647) / 2147483647; for (let k = 0; k < repeats; k++) { const z = []; while (z.length < all) { const a = next(), b = next(), r = Math.sqrt(-2 * Math.log(a)); z.push(r * Math.cos(2 * Math.PI * b), r * Math.sin(2 * Math.PI * b)); } noise.push(z); } }
  // The share of a normal distribution below z, and from it the accuracy of a line between two estimated class means.
  const below = z => { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), e = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z / 2); return z < 0 ? (1 - e) / 2 : (1 + e) / 2; }, score = (gap, size, n) => noise.reduce((sum, z) => { let norm = 0, lead = 0; for (let j = 0; j < size; j++) { const w = z[j] / Math.sqrt(2 * n) + (j === 0 ? gap : 0); if (j === 0) lead = w; norm += w * w; } return sum + below(gap * lead / Math.sqrt(norm)); }, 0) / repeats, ways = {scratch: n => score(full, all, n), fits: n => score(fits, kept, n), misses: n => score(misses, kept, n)}, pc = v => `${Math.round(100 * v)}%`, count = e => Math.round(10 ** e), few = Math.log10(usual), top = Math.log10(most);
  const steps = [
    {name: 'Predict', caption: 'Ten labeled pictures per class. Learn everything anew, or borrow from a trained model?'},
    {name: 'Anew', caption: `Learning anew has to find all ${all} weights. With ten pictures it reaches ${pc(ways.scratch(usual))}.`},
    {name: 'Borrow', caption: `A borrowed trunk stays frozen, and only ${kept} weights are left to find: ${pc(ways.fits(usual))}.`},
    {name: 'More labels', caption: 'With more labels the gap closes. From about 30 per class on, learning anew wins.'},
    {name: 'Misfit', caption: 'A trunk trained on other things misses what matters here. More labels hardly help.'},
    {name: 'Takeaway', caption: 'Borrow when labels are few and the trunk fits the task. Compare both to be sure.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 326], font: 16, rows: [44, 144, 244], left: 8, dot: 7, plot: [410, 700, 30, 262]},
      narrow: {viewBox: [330, 420], font: 13.5, rows: [24, 84, 144], left: 4, dot: 6, plot: [46, 322, 216, 370]}
    },
    lit: {'be-few': [2, 3]},
    state: (step, f) => ({e: step < 3 ? few : step === 3 ? few + (top - few) * span(f, 0.1, 0.75) : step === 4 ? top * clamp01((f - 0.15) / 0.65) : few, a: step === 0 ? 0 : 1, b: step < 2 ? 0 : 1, c: step < 4 ? 0 : 1, line: step < 3 ? 0 : 1, asked: step === 0}),
    dial: {value: s => s.e, set: (s, e) => ({e, a: 1, b: 1, c: 1, line: 1, asked: false}), text: e => `${count(e)} ${count(e) === 1 ? 'picture' : 'pictures'}`},
    publish: s => { const n = 10 ** s.e; return {exponent: num(s.e), labels: n, scratch: ways.scratch(n).toFixed(5), fits: ways.fits(n).toFixed(5), misses: ways.misses(n).toFixed(5)}; },
    label: s => { const n = 10 ** s.e; return `With ${count(s.e)} labeled pictures per class`+ (s.a ? ` learning anew reaches ${pc(ways.scratch(n))}` : ' two ways are open') + (s.b ? `, a fitting trunk ${pc(ways.fits(n))}` : '') + (s.c ? ` and a misfit ${pc(ways.misses(n))}` : '') + '.'; },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, n = 10 ** s.e, x = m.left, d = m.dot, tall = wide ? 52 : 34;
      // The weights that have to be learned, one dot each; a frozen trunk is a closed box.
      const way = (i, name, tone, frozen, learn, value, id) => { const y = m.rows[i], boxW = wide ? 150 : 128; pen.text(x, y - 8, name, `${tone} m-strong`, {anchor: 'start', size: m.font}); pen.rect(x, y, boxW, tall, frozen ? 'be-frozen' : 'be-open', {rx: 5, 'data-mark': `trunk-${i}`}); if (frozen) { const lx = x + boxW / 2, ly = y + tall / 2; pen.rect(lx - 8, ly - 3, 16, 12, 'be-lock', {rx: 2}); pen.path(`M${num(lx - 5)} ${num(ly - 3)}v-4a5 5 0 0 1 10 0v4`, 'be-shackle'); } const dots = learn, per = 15, gx = frozen ? x + boxW + 14 : x + (boxW - 14 * d * (wide ? 1.35 : 1.28) - d) / 2, gy = y + (frozen ? tall / 2 - d * 1.35 : tall / 2 - 1.5 * d * (wide ? 1.35 : 1.28)); for (let k = 0; k < dots; k++) pen.circle(gx + (frozen ? k % 3 : k % per) * d * (wide ? 1.35 : 1.28) + d / 2, gy + Math.floor(k / (frozen ? 3 : per)) * d * (wide ? 1.35 : 1.28) * (frozen ? 1.2 : 1), d / 2 * 0.9, 'be-weight', {'data-mark': `weight-${i}-${k}`}); pen.text(x + (wide ? 196 : 176), y + tall / 2 + 5, `${learn} to learn`, 'm-param', {anchor: 'start', size: m.font}); if (value !== null) pen.text(wide ? x + 346 : 326, y + tall / 2 + (wide ? 8 : 6), pc(value), 'm-strong', {anchor: 'end', size: wide ? 23 : 19, value: id}); };
      way(0, 'learn anew', 'm-pred', false, all, s.a ? ways.scratch(n) : null, 'scratch'); way(1, 'borrowed trunk', 'm-input', true, kept, s.b ? ways.fits(n) : null, 'fits'); if (s.c) way(2, 'trunk for other things', 'm-loss', true, kept, ways.misses(n), 'misses');
      const [p0, p1, q0, q1] = m.plot; if (s.asked) { pen.text((p0 + p1) / 2, (q0 + q1) / 2 + 10, '?', 'm-strong', {size: 34}); return; }
      const X = e => p0 + e / top * (p1 - p0), Y = v => q1 - (v - 0.5) / 0.5 * (q1 - q0); for (const v of [0.5, 0.75, 1]) { pen.line(p0, Y(v), p1, Y(v), v === 0.5 ? 'm-axis' : 'be-grid'); pen.text(p0 - 6, Y(v) + 5, pc(v), 'm-note', {anchor: 'end', size: m.font}); } for (const e of [0, 1, 2]) pen.text(X(e), q1 + (wide ? 23 : 20), String(10 ** e), 'm-note', {size: m.font}); pen.text(p1, q1 + (wide ? 46 : 40), 'labeled pictures per class', 'm-target m-strong', {anchor: 'end', size: m.font}); pen.text(p0 - (wide ? 38 : 38), q0 - (wide ? 14 : 12), 'accuracy', 'm-strong', {anchor: 'start', size: m.font});
      const grid = Array.from({length: 49}, (_, i) => top * i / 48), curve = (id, cls, until) => { const pts = grid.filter(e => e < until).concat(until); if (pts.length > 1) pen.path('M' + pts.map(e => `${num(X(e))} ${num(Y(ways[id](10 ** e)))}`).join('L'), `be-curve ${cls}`, {'data-mark': `curve-${id}`}); }; pen.line(X(s.e), q1, X(s.e), q0, 'be-now'); if (s.line) { curve('scratch', 'is-scratch', s.c ? top : Math.max(s.e, few)); curve('fits', 'is-fits', s.c ? top : Math.max(s.e, few)); if (s.c) curve('misses', 'is-misses', top); }
      const point = (id, cls) => pen.circle(X(s.e), Y(ways[id](n)), wide ? 7 : 6, `be-point ${cls}`, {'data-mark': id}); if (s.c) point('misses', 'is-misses'); if (s.b) point('fits', 'is-fits'); point('scratch', 'is-scratch');
    }
  };
});
