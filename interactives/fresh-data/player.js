// Bias and variance: the same recipe, fitted to fresh data again and again.
//
// On the left the data and the fitted lines, on the right what 200 lines predict at one place; until
// there are predictions, the data stand alone in the middle. The
// tracked object is this pile of predictions: its width is the spread, and its distance from the
// true curve is the miss. The curve, the noise and the recipe are the chapter's; the draws come from
// a fixed seed.
window.BookScene('fresh-data-excerpt', ({numbers, span, clamp01, num}) => {
  const [c0, c1, c2] = numbers('curve'), [noise] = numbers('noise'), [usual, more] = numbers('points'), [repeats, lines, single] = numbers('repeats'), [place] = numbers('place'), [seed] = numbers('seed'), most = 60, curve = x => c0 + c1 * x + c2 * x * x;
  const worlds = []; { let s = seed; const next = () => (s = s * 48271 % 2147483647) / 2147483647; for (let r = 0; r < repeats; r++) { const set = []; for (let i = 0; i < most; i++) { const x = 2 * next() - 1, a = next(), b = next(); set.push([x, curve(x) + noise * Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b)]); } worlds.push(set); } }
  const fit = (set, n) => { let sx = 0, sy = 0; for (let i = 0; i < n; i++) { sx += set[i][0]; sy += set[i][1]; } sx /= n; sy /= n; let a = 0, b = 0; for (let i = 0; i < n; i++) { a += (set[i][0] - sx) * (set[i][1] - sy); b += (set[i][0] - sx) ** 2; } return [a / b, sy - a / b * sx]; }, memo = new Map(), fits = n => { if (!memo.has(n)) memo.set(n, worlds.map(set => fit(set, n))); return memo.get(n); };
  const at = (line, x) => line[0] * x + line[1], stats = n => { const v = fits(n).map(l => at(l, place)), mean = v.reduce((a, b) => a + b, 0) / v.length; return {mean, spread: Math.sqrt(v.reduce((s, u) => s + (u - mean) ** 2, 0) / (v.length - 1)), miss: Math.abs(mean - curve(place)), line: [0, 1].map(k => fits(n).reduce((s, l) => s + l[k], 0) / repeats)}; }, two = v => v.toFixed(2);
  const steps = [
    {name: 'Predict', caption: 'Twelve noisy points and a fitted line. Would fresh points give the same line?'},
    {name: 'Again', caption: 'Collect twelve new points, several times. Every time the line comes out differently.'},
    {name: 'Spread', caption: `After ${repeats} tries, look at one place. The predictions there are spread out: the variance.`},
    {name: 'Miss', caption: 'Their center lies above the true curve, because a line cannot bend: the bias.'},
    {name: 'More data', caption: `With ${more} points each, the spread shrinks. The center misses as before.`},
    {name: 'Takeaway', caption: 'More data calm the spread. Only a model that can bend removes the miss.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 326], font: 16, plot: [14, 452, 14, 300], pile: [492, 200], alone: 130, top: 2.05, low: -0.75, r: 5},
      narrow: {viewBox: [330, 372], font: 13.5, plot: [6, 212, 26, 300], pile: [226, 98], alone: 56, top: 2.05, low: -0.75, r: 4}
    },
    lit: {'fd-spread': [2, 4], 'fd-miss': [3, 4]},
    // The first few draws are shown one by one; after that the lines only add up.
    state: (step, f) => ({n: step < 4 ? usual : step === 4 ? Math.round(usual + (more - usual) * span(f, 0.08, 0.65)) : more, draw: step === 0 ? 0 : step === 1 ? Math.min(single, Math.floor((single + 1) * clamp01((f - 0.05) / 0.85))) : single, many: step < 2 ? 0 : step === 2 ? Math.round(single + 1 + (repeats - single - 1) * clamp01((f - 0.15) / 0.55) ** 2) : repeats, slide: step < 2 ? 0 : step === 2 ? span(f, 0, 0.12) : 1, truth: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.4) : 1, dots: step < 2 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.n, set: (s, n) => ({n: Math.round(n), draw: single, many: repeats, slide: 1, truth: 1, dots: 0, asked: false}), text: n => `${Math.round(n)} points`},
    publish: s => ({points: s.n, count: s.many, draw: s.draw}),
    label: s => s.many === repeats ? `${repeats} lines, each fitted to ${s.n} fresh points. At the marked place their predictions have a spread of ${two(stats(s.n).spread)}` + (s.truth === 1 ? ` and their center misses the true curve by ${two(stats(s.n).miss)}.` : '.') : `${usual} noisy points and the line fitted to them.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [left, right, y0, y1] = m.plot, x0 = left + m.alone * (1 - s.slide), x1 = right + m.alone * (1 - s.slide), X = x => x0 + (x + 1) / 2 * (x1 - x0), Y = y => y1 - (y - m.low) / (m.top - m.low) * (y1 - y0), cut = y => Math.max(m.low, Math.min(m.top, y)), all = fits(s.n), here = X(place);
      // A line that leaves the frame ends at its edge.
      const stroke = (l, cls, rest) => { const ends = [-1, 1].map(x => { const y = at(l, x); return y === cut(y) ? x : (cut(y) - l[1]) / l[0]; }); pen.line(X(ends[0]), Y(at(l, ends[0])), X(ends[1]), Y(at(l, ends[1])), cls, rest); };
      pen.rect(x0, y0, x1 - x0, y1 - y0, 'fd-frame', {rx: 3});
      if (s.many > 0) { for (let k = 0; k < Math.min(s.many, lines); k++) stroke(all[k], 'fd-line is-many', {'data-mark': `line-${k}`}); pen.line(here, y0, here, y1, 'fd-slice'); }
      else for (let k = 0; k <= s.draw; k++) stroke(all[k], `fd-line${k === s.draw ? ' is-now' : ' is-old'}`, {'data-mark': `line-${k}`});
      if (s.truth > 0) { const grid = Array.from({length: 41}, (_, i) => -1 + i / 20); stroke(stats(s.n).line, 'fd-mean', {opacity: s.truth}); pen.path('M' + grid.map(x => `${num(X(x))} ${num(Y(curve(x)))}`).join('L'), 'fd-truth', {opacity: s.truth, 'data-mark': 'truth'}); pen.text(X(-0.97), Y(curve(-0.97)) - 12, 'true curve', 'm-strong fd-halo', {anchor: 'start', size: m.font, opacity: s.truth}); }
      if (s.dots) worlds[s.draw].slice(0, s.n).forEach(([x, y], i) => pen.circle(X(x), Y(cut(y)), m.r, 'fd-dot', {'data-mark': `dot-${i}`}));
      pen.text(x0 + 8, y1 - 10, s.many > 0 ? `${s.many} fits` : s.asked ? `${usual} points` : `draw ${s.draw + 1}`, s.many > 0 ? 'm-pred m-strong fd-halo' : 'm-target m-strong fd-halo', {anchor: 'start', size: wide ? 18 : 15, value: 'count'});
      const [p0, long] = m.pile;
      if (s.many > 0 && s.slide === 1) {
        // The pile: how many of the lines so far pass the place at each height.
        const step = 0.05, bins = new Map(); for (let k = 0; k < s.many; k++) { const b = Math.floor(at(all[k], place) / step); bins.set(b, (bins.get(b) ?? 0) + 1); } for (const [b, c] of [...bins].sort((a, c) => a[0] - c[0])) pen.rect(p0, Y((b + 1) * step) + 0.6, long * 2.3 * c / s.many, Y(b * step) - Y((b + 1) * step) - 1.2, 'fd-pile', {'data-mark': `bin-${b}`, 'data-count': c}); pen.line(p0, y0, p0, y1, 'fd-slice'); pen.text(wide ? p0 + 12 : p0, wide ? y0 + 12 : 14, wide ? 'predictions at this place' : 'at this place', 'm-pred m-strong', {anchor: 'start', size: m.font});
        if (s.many === repeats) { const {mean, spread, miss} = stats(s.n), note = (i, name, value, cls, id) => { const x = wide ? p0 + 60 : 6 + i * 170, y = wide ? 226 + i * 46 : 334; pen.text(x, y, name, 'm-note', {anchor: 'start', size: m.font}); pen.text(x, y + (wide ? 22 : 24), value, `${cls} m-strong`, {anchor: 'start', size: wide ? 20 : 18, value: id}); }; note(0, 'spread', `± ${two(spread)}`, 'm-pred', 'spread'); if (s.truth === 1) { note(1, 'miss', two(miss), 'm-loss', 'miss'); pen.line(here, Y(mean), p0 + long * 0.9, Y(mean), 'fd-level is-mean'); pen.line(here, Y(curve(place)), p0 + long * 0.9, Y(curve(place)), 'fd-level'); const bx = (x1 + p0) / 2; pen.arrow(bx, Y(curve(place)), bx, Y(mean) + 1, 'fd-miss', {head: wide ? 9 : 7, 'data-mark': 'miss'}); } }
      } else if (s.asked) pen.text(x1 + (wide ? 56 : 30), Y(0.6) + 10, '?', 'm-strong', {size: 34});
    }
  };
});
