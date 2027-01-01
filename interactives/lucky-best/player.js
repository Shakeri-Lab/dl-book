// Validation overtuning: the best of many scores is partly luck.
//
// Every dot is the score of one setting, and all settings are equally good. The tracked object is
// the best score so far, a staircase that can only climb. At the end the winner is tested again on
// new images. The coins behind the scores come from a fixed seed.
window.BookScene('lucky-best-excerpt', ({numbers, span, clamp01, num}) => {
  const [truth] = numbers('truth'), [few, many] = numbers('images'), [tries, single] = numbers('tries'), [seed] = numbers('seed');
  const small = [], large = [], fresh = []; { let s = seed; const next = () => (s = s * 48271 % 2147483647) / 2147483647 < truth ? 1 : 0; for (let k = 0; k < tries; k++) { let c = 0; for (let i = 0; i < many; i++) { c += next(); if (i === few - 1) small.push(100 * c / few); } large.push(100 * c / many); let d = 0; for (let i = 0; i < many; i++) d += next(); fresh.push(100 * d / many); } }
  const score = (k, e) => small[k] + (large[k] - small[k]) * e, best = (n, e) => { let top = 0; for (let k = 1; k < n; k++) if (score(k, e) > score(top, e)) top = k; return top; }, pc = v => `${v.toFixed(1)}%`, images = n => n.toLocaleString('en-US');
  const steps = [
    {name: 'Predict', caption: `${tries} settings were tried, and the best scored ${pc(small[best(tries, 0)])}. Will new images confirm it?`},
    {name: 'One score', caption: `Suppose every setting is right on ${100 * truth}% of all images. Scores on ${few} images still scatter.`},
    {name: 'Many tries', caption: 'With every try, luck gets another chance. The best score so far climbs.'},
    {name: 'New images', caption: 'Test the winner on new images, and its luck is gone.'},
    {name: 'More images', caption: `With ${images(many)} validation images the scores scatter less, and the best promises less.`},
    {name: 'Takeaway', caption: 'The best of many scores is partly luck. Test the winner on untouched data.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, plot: [58, 500, 18, 284], note: [548, 0], r: 4.5},
      narrow: {viewBox: [330, 404], font: 13.5, plot: [42, 290, 14, 270], note: [0, 330], r: 3.2}
    },
    lit: {'lb-spread': [1, 4]},
    state: (step, f) => ({n: step === 0 ? tries : step === 1 ? 1 + Math.min(single - 1, Math.floor(single * clamp01((f - 0.02) / 0.85))) : step === 2 ? Math.round(single + (tries - single) * clamp01((f - 0.05) / 0.8) ** 1.6) : tries, more: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.7) : 1, dots: step === 0 ? 0 : 1, record: step === 1 ? 0 : 1, again: step < 3 ? 0 : step === 3 ? span(f, 0.15, 0.6) : step === 4 ? (f < 0.1 ? 1 : f > 0.75 ? 1 : 0) : 1, asked: step === 0}),
    dial: {value: s => s.n, set: (s, n) => ({n: Math.round(n), more: 0, dots: 1, record: 1, again: 1, asked: false}), text: n => `${Math.round(n)} ${Math.round(n) === 1 ? 'setting' : 'settings'}`},
    publish: s => ({count: s.n, more: num(s.more), best: score(best(s.n, s.more), s.more).toFixed(4), fresh: fresh[best(s.n, s.more)].toFixed(4)}),
    label: s => { const w = best(s.n, s.more); return `The best of ${s.n} scores is ${pc(score(w, s.more))}.` + (s.again === 1 ? ` On new images the same setting reaches ${pc(fresh[w])}.` : ''); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [x0, x1, y0, y1] = m.plot, low = 74, high = 87, X = k => x0 + (k + 0.5) / tries * (x1 - x0), Y = v => y1 - (v - low) / (high - low) * (y1 - y0), w = best(s.n, s.more), top = score(w, s.more), r = m.r * Math.max(1, 1.7 - s.n / 20);
      for (const v of [75, 80, 85]) { pen.line(x0, Y(v), x1, Y(v), 'lb-grid'); pen.text(x0 - 7, Y(v) + 5, `${v}%`, 'm-note', {anchor: 'end', size: m.font}); } pen.line(x0, y1, x1, y1, 'm-axis'); pen.text((x0 + x1) / 2, y1 + (wide ? 24 : 21), 'settings, in the order of trying', 'm-note', {size: m.font});
      if (s.dots) { pen.line(x0, Y(100 * truth), x1, Y(100 * truth), 'lb-truth', {'data-mark': 'truth'}); for (let k = 0; k < s.n; k++) pen.circle(X(k), Y(score(k, s.more)), r, s.record && k === w ? 'lb-dot is-best' : 'lb-dot', {'data-mark': `dot-${k}`}); }
      // The best score so far, one step for every new record.
      if (s.dots && s.record) { let d = '', record = -1; for (let k = 0; k < s.n; k++) { const v = score(k, s.more); if (v > record) { record = v; d += d ? `H${num(X(k))}V${num(Y(v))}` : `M${num(X(k))} ${num(Y(v))}`; } } pen.path(`${d}H${num(X(s.n - 1))}`, 'lb-best', {'data-mark': 'best'}); }
      else if (!s.dots) pen.circle(X(w), Y(top), m.r + 2, 'lb-dot is-best', {'data-mark': `dot-${w}`});
      const ax = x1 + (wide ? 18 : 16), [nx, ny] = m.note, put = (i, title, value, cls, id) => { const x = wide ? nx : 8 + i * 166, y = wide ? (i ? 214 : 84) : ny; pen.text(x, y, title, 'm-note', {anchor: 'start', size: m.font}); pen.text(x, y + (wide ? 28 : 26), value, `${cls} m-strong`, {anchor: 'start', size: wide ? 25 : 21, value: id}); };
      if (s.dots) pen.text(wide ? nx : 8, wide ? Y(100 * truth) + 5 : 394, wide ? `true value ${100 * truth}%` : `dashed: the true value, ${100 * truth}%`, 'm-strong', {anchor: 'start', size: m.font}); if (!s.record) return;
      pen.line(X(s.n - 1), Y(top), ax, Y(top), 'lb-level is-best'); put(0, wide ? 'best score' : 'best score so far', pc(top), 'm-param', 'best');
      if (s.asked) { pen.text(wide ? nx + 46 : 230, wide ? 222 : ny + 26, '?', 'm-strong', {size: 34}); return; }
      if (s.again > 0) { const now = top + (fresh[w] - top) * s.again; pen.arrow(ax, Y(top), ax, Y(now), 'lb-fall', {head: wide ? 11 : 9, 'data-mark': 'fall'}); if (s.again === 1) put(1, 'on new images', pc(fresh[w]), 'm-pred', 'fresh'); }
    }
  };
});
