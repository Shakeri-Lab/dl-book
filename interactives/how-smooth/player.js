// Bandwidth: look too near and the curve follows the noise, too far and it misses the shape.
//
// Sixty noisy points around a known curve, and the kernel average of them at one width. The
// tracked object is that curve. The points are the chapter's own sample; the five redraws use a
// declared seed. The two error parts are exact, from the weights, with no simulation.
window.BookScene('how-smooth-excerpt', ({numbers, span, num}) => {
  const keys = numbers('keys'), seen = numbers('values'), [noise] = numbers('noise'), [near, far, best] = numbers('widths'), [seed] = numbers('seed'), [redraws] = numbers('redraws');
  const truth = x => Math.sin(1.5 * x) + 0.3 * Math.cos(4 * x); let word = seed; const uniform = () => { word = word + 0x6D2B79F5 | 0; let t = Math.imul(word ^ word >>> 15, 1 | word); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, normal = () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
  const worlds = [seen, ...Array.from({length: redraws}, () => keys.map(k => truth(k) + noise * normal()))];
  const share = (q, h) => { const s = keys.map(k => -((q - k) ** 2) / (2 * h * h)), top = Math.max(...s), e = s.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); }, dot = (w, v) => w.reduce((sum, x, i) => sum + x * v[i], 0), base = keys.map(truth), grid = Array.from({length: 241}, (_, i) => -2.9 + 5.8 * i / 240), line = Array.from({length: 121}, (_, i) => -3 + 0.05 * i);
  const memo = new Map(), read = h => { const id = h.toFixed(4); if (!memo.has(id)) { if (memo.size > 400) memo.clear(); let miss = 0, jump = 0; for (const q of grid) { const w = share(q, h); miss += (dot(w, base) - truth(q)) ** 2; jump += noise * noise * dot(w, w); } const rows = line.map(q => share(q, h)); memo.set(id, {miss: miss / grid.length, jump: jump / grid.length, curves: worlds.map(v => rows.map(w => dot(w, v)))}); } return memo.get(id); };
  const small = v => v.toFixed(v < 0.0995 ? 3 : 2), wide2 = h => h.toFixed(2), at = read(best);
  const steps = [
    {name: 'Predict', caption: `${keys.length} noisy points around a smooth curve. How far should a prediction look for neighbors?`},
    {name: 'Near', caption: `Very near, with width ${wide2(near)}: the curve runs after every noisy point.`},
    {name: 'New noise', caption: 'Draw the noise again, five times. The curves jump around.'},
    {name: 'Far', caption: `Very far, with width ${wide2(far)}: the curves agree, and all of them miss the bends.`},
    {name: 'Between', caption: `At width ${wide2(best)} the two errors together are smallest: ${small(at.miss + at.jump)}.`},
    {name: 'Takeaway', caption: 'Look too near and you follow the noise. Look too far and you miss the shape.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 15.5, plot: [10, 458, 158, 66], bars: [488, 86, 214, 74], r: 3.4, foot: 318},
      narrow: {viewBox: [330, 420], font: 13.5, plot: [6, 324, 128, 52], bars: [6, 304, 318, 44], r: 2.6, foot: 256}
    },
    lit: {'hs-jumping': [1, 2], 'hs-missing': [3]},
    state(step, f) {
      const move = (a, b) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * span(f, 0.05, 0.6));
      return {h: step < 3 ? near : step === 3 ? move(near, far) : step === 4 ? move(far, best) : best, curve: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.6) : 1, redraws: step < 2 ? 0 : step === 2 ? Math.min(redraws, Math.floor(redraws * span(f, 0.05, 0.75) + 1e-9)) : redraws, bars: step === 0 ? 0 : 1};
    },
    dial: {value: s => s.h, set: (s, h) => ({h, curve: 1, redraws, bars: 1}), text: h => `width ${wide2(h)}`},
    publish: s => ({h: s.h, miss: read(s.h).miss, jump: read(s.h).jump, shown: s.redraws}),
    label: s => `${keys.length} noisy points around a smooth curve.` + (s.curve === 1 ? ` ${s.redraws ? s.redraws + 1 + ' curves' : 'One curve'} of width ${wide2(s.h)}. Error from the noise ${small(read(s.h).jump)}, error in the shape ${small(read(s.h).miss)}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [x0, x1, mid, unit] = m.plot, X = x => x0 + (x + 3) / 6 * (x1 - x0), Y = y => mid - y * unit, now = read(s.h), draw = (ys, upto = 1) => 'M' + ys.slice(0, Math.max(2, Math.ceil(ys.length * upto))).map((y, i) => `${num(X(line[i]))} ${num(Y(y))}`).join('L');
      pen.rect(x0, mid - 2.15 * unit, x1 - x0, 4.3 * unit, 'hs-field', {rx: 5}); pen.path(draw(line.map(truth)), 'hs-truth'); const dim = s.redraws ? 0.3 : 1; keys.forEach((k, i) => pen.circle(X(k), Y(seen[i]), m.r, 'hs-point', {opacity: dim, 'data-mark': `point-${i}`}));
      if (s.curve > 0) { for (let w = s.redraws; w >= 0; w--) pen.path(draw(now.curves[w], w ? 1 : s.curve), `hs-curve${w ? ' is-again' : ''}`, {'data-mark': `curve-${w}`}); }
      const key = (x, cls, name) => { pen.line(x, m.foot - 5, x + 26, m.foot - 5, cls); pen.text(x + 33, m.foot, name, 'm-note', {anchor: 'start', size: wide ? 15 : 13.8}); }; key(x0 + 4, 'hs-truth', 'true curve'); if (s.curve > 0) key(x0 + (wide ? 146 : 124), 'hs-curve', s.redraws ? 'predictions' : 'prediction');
      if (!s.bars) return; const [bx, by, long, gap] = m.bars;
      pen.text(bx, wide ? by - 48 : by - 24, `width ${wide2(s.h)}`, 'm-strong', {anchor: 'start', size: wide ? 21 : 17, value: 'width'});
      [['follows the noise', now.jump, 'is-jump'], ['misses the shape', now.miss, 'is-miss']].forEach(([name, v, cls], i) => { const y = by + i * gap; pen.text(bx, y, name, `m-strong hs-${cls.slice(3)}-text`, {anchor: 'start', size: m.font}); pen.rect(bx, y + 9, long, 16, 'hs-track', {rx: 2}); pen.rect(bx, y + 9, Math.min(long, long * v / 0.18), 16, `hs-bar ${cls}`, {rx: 2, 'data-mark': `bar-${cls}`}); pen.text(bx + long, y, small(v), 'm-strong', {anchor: 'end', size: m.font, value: cls.slice(3)}); });
      const y = by + 2 * gap + (wide ? 4 : 2); pen.line(bx, y - (wide ? 24 : 12), bx + long, y - (wide ? 24 : 12), 'm-axis'); pen.text(bx, y + (wide ? 0 : 6), 'error in all', 'm-strong', {anchor: 'start', size: m.font}); pen.text(bx + long, y + (wide ? 0 : 6), small(now.jump + now.miss), 'm-strong', {anchor: 'end', size: wide ? 21 : 17, value: 'all'});
    }
  };
});
