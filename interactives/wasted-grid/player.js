// Grid or random search: when one setting matters, a grid repeats its few values again and again.
//
// The same number of trials, laid out as a grid and thrown at random. The tracked objects are the
// shadows of the trials on the axis of the setting that matters. The score curve is made up; the
// random places come from a fixed seed, and both chances below are computed.
window.BookScene('wasted-grid-excerpt', ({numbers, span, clamp01, num}) => {
  const [usual] = numbers('side'), [peak, width] = numbers('good'), [floor, height, soft] = numbers('score'), [seed] = numbers('seed'), most = 36, random = []; { let s = seed; const next = () => (s = s * 48271 % 2147483647) / 2147483647; for (let i = 0; i < most; i++) random.push([next(), next()]); }
  const grid = k => Array.from({length: k * k}, (_, i) => [(i % k + 0.5) / k, (Math.floor(i / k) + 0.5) / k]), score = x => floor + height * Math.exp(-(((x - peak) / soft) ** 2)), best = P => Math.max(...P.map(p => score(p[0]))), hits = P => P.filter(p => Math.abs(p[0] - peak) < width / 2).length;
  // The chance to hit a good range of this width that may begin anywhere on the axis.
  const gridChance = k => { const marks = Array.from({length: k}, (_, i) => (i + 0.5) / k), spans = marks.map(v => [Math.max(0, v - width), Math.min(1 - width, v)]).sort((a, b) => a[0] - b[0]); let sum = 0, end = 0; for (const [a, b] of spans) { sum += Math.max(0, b - Math.max(a, end)); end = Math.max(end, b); } return sum / (1 - width); }, randomChance = k => 1 - (1 - width) ** (k * k), pc = v => `${Math.round(100 * v)}%`, mine = random.slice(0, usual * usual);
  const steps = [
    {name: 'Predict', caption: 'Nine trials for two settings. Lay them out as a grid, or throw them at random?'},
    {name: 'Grid', caption: `The grid tries every pair of ${usual} × ${usual} values.`},
    {name: 'Shadow', caption: `But only the learning rate matters here. Nine trials test just ${usual} values of it.`},
    {name: 'Random', caption: 'Nine random trials test nine different values. One of them lands on the peak.'},
    {name: 'In general', caption: `A good tenth anywhere: the grid hits it in ${pc(gridChance(usual))} of cases, random in ${pc(randomChance(usual))}.`},
    {name: 'Takeaway', caption: 'When few settings matter, random trials test more values of each of them.'}
  ];
  return {
    steps, shown: 4,
    modes: {
      wide: {viewBox: [713, 334], font: 16, left: [30, 192], right: [292, 192], top: 20, hill: 70, notes: [540, 60], r: 6.5},
      narrow: {viewBox: [330, 392], font: 13.5, left: [18, 138], right: [182, 138], top: 20, hill: 62, notes: null, r: 5}
    },
    lit: {'wg-chance': [4]},
    state: (step, f) => ({k: usual, a: step === 0 ? 0 : step === 1 ? clamp01((f - 0.05) / 0.7) : 1, fall: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.6) : 1, hill: step < 2 ? 0 : 1, b: step < 3 ? 0 : step === 3 ? clamp01((f - 0.04) / 0.6) : 1, drop: step < 3 ? 0 : step === 3 ? span(f, 0.68, 0.9) : 1, chance: step >= 4 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.k, set: (s, k) => ({k: Math.round(k), a: 1, fall: 1, hill: 1, b: 1, drop: 1, chance: 1, asked: false}), text: k => `${Math.round(k) ** 2} trials`},
    publish: s => ({side: s.k, trials: s.k * s.k, grid: best(grid(s.k)).toFixed(4), random: best(random.slice(0, s.k * s.k)).toFixed(4), chances: `${gridChance(s.k).toFixed(6)} ${randomChance(s.k).toFixed(6)}`}),
    label: s => s.asked ? 'Two empty squares for nine trials each.' : `The grid tests ${s.k} values of the learning rate and reaches ${best(grid(s.k)).toFixed(1)}%.` + (s.b === 1 ? ` The random search tests ${s.k * s.k} values and reaches ${best(random.slice(0, s.k * s.k)).toFixed(1)}%.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, small = Math.min(1, 4.2 / s.k), side = (at, P, shown, fall, title, tone, id) => {
        const [x0, size] = at, X = v => x0 + v * size, sy = m.top + m.hill + (wide ? 16 : 14), Y = v => sy + (1 - v) * size, H = v => m.top + m.hill - (v - floor + 2) / (height + 4) * m.hill, count = Math.round(shown * P.length); pen.text(x0, m.top - 5, title, `${tone} m-strong`, {anchor: 'start', size: m.font}); pen.rect(x0, sy, size, size, 'wg-square');
        if (s.hill) { pen.rect(X(peak - width / 2), m.top, width * size, sy + size - m.top, 'wg-good'); pen.path('M' + Array.from({length: 61}, (_, i) => i / 60).map(v => `${num(X(v))} ${num(H(score(v)))}`).join('L'), 'wg-hill', {'data-mark': `hill-${id}`}); }
        // Every trial casts a shadow on the axis of the learning rate and up to the score it reaches.
        P.slice(0, count).forEach(([x, y], i) => { if (fall > 0) { pen.line(X(x), Y(y), X(x), Y(y) + (sy + size - Y(y)) * fall, 'wg-fall'); } }); if (fall === 1) { const seen = [...new Set(P.slice(0, count).map(p => p[0].toFixed(6)))]; seen.forEach((v, i) => { pen.rect(X(Number(v)) - (wide ? 2.6 : 2), sy + size - 1, wide ? 5.2 : 4, wide ? 11 : 9, `wg-shadow is-${id}`, {'data-mark': `shadow-${id}-${i}`}); if (s.hill) pen.circle(X(Number(v)), H(score(Number(v))), (wide ? 5 : 4) * Math.max(0.75, small), `wg-trial is-${id}`, {'data-mark': `score-${id}-${i}`}); }); pen.text(x0 + size / 2, sy + size + (wide ? 29 : 25), `${seen.length} learning rates`, 'm-strong', {size: wide ? 17 : 14.5, value: `values-${id}`}); }
        else pen.text(x0 + size / 2, sy + size + (wide ? 24 : 21), 'learning rate', 'm-note', {size: m.font}); if (!s.hill) pen.text(x0 + 6, sy + (wide ? 18 : 15), '↑ other setting', 'm-note', {anchor: 'start', size: m.font});
        P.slice(0, count).forEach(([x, y], i) => pen.circle(X(x), Y(y), m.r * small, `wg-trial is-${id}`, {'data-mark': `trial-${id}-${i}`})); return [x0, size, sy];
      };
      const [gx, size, sy] = side(m.left, grid(s.k), s.a, s.fall, 'grid', 'm-input', 'grid'); side(m.right, random.slice(0, s.k * s.k), s.b, s.drop, 'random', 'm-target', 'random'); if (s.asked) { for (const [x] of [m.left, m.right]) pen.text(x + size / 2, sy + size / 2 + 12, '?', 'm-strong', {size: 34}); return; }
      const put = (i, word, cls) => { if (wide) pen.text(m.notes[0], m.notes[1] + i * 96, word, cls, {anchor: 'start', size: m.font}); else pen.text(6, 322 + i * 25, word, cls, {anchor: 'start', size: m.font}); }, pair = (i, a, b, id) => { const cell = (k, v, tone) => { if (v === null) return; if (wide) pen.text(m.notes[0] + k * 84, m.notes[1] + i * 96 + 30, v, `${tone} m-strong`, {anchor: 'start', size: 22, value: `${id}-${k ? 'random' : 'grid'}`}); else pen.text(k ? 324 : 250, 322 + i * 25, v, `${tone} m-strong`, {anchor: 'end', size: 17, value: `${id}-${k ? 'random' : 'grid'}`}); }; cell(0, a, 'm-input'); cell(1, b, 'm-target'); };
      if (s.fall === 1) { put(0, 'best score', 'm-note'); pair(0, `${best(grid(s.k)).toFixed(0)}%`, s.drop === 1 ? `${best(random.slice(0, s.k * s.k)).toFixed(0)}%` : null, 'best'); } if (s.chance) { put(1, 'hits a good tenth', 'm-note'); pair(1, pc(gridChance(s.k)), pc(randomChance(s.k)), 'chance'); }
    }
  };
});
