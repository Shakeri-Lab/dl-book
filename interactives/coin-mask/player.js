// Dropout: random units fall silent, and the others are stretched so that the average stays.
//
// Four units as bars, twice: on the left one training step, on the right the average over many. The
// tracked objects are the bars of the right side, which settle on the dashed outline of the full
// values. The values and the usual chance are the chapter's; the coins come from a fixed seed.
window.BookScene('coin-mask-excerpt', ({numbers, span, clamp01, num}) => {
  const values = numbers('values'), [chance] = numbers('chance'), [seed] = numbers('seed'), [many, few] = numbers('draws'), units = values.length, minus = t => t.replace('-', '−'), show = v => minus(String(Number(v.toFixed(2)))), whole = p => `${Math.round(100 * p)}%`, comma = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  // One number between 0 and 1 for every unit and step; a unit falls silent when it lies below the chance.
  const coins = []; { let s = seed; for (let n = 0; n < many; n++) coins.push(values.map(() => (s = s * 48271 % 2147483647) / 2147483647)); }
  const stays = (n, i, p) => coins[n][i] >= p, mean = (n, i, p) => { let kept = 0; for (let k = 0; k < n; k++) kept += stays(k, i, p); return values[i] * kept / n / (1 - p); }, first = values.map((_, i) => i).filter(i => !stays(0, i, chance)), factor = p => `${show(1 / (1 - p))}`;
  const steps = [
    {name: 'Predict', caption: `Training silences every unit with a chance of ${whole(chance)}. How can the layer keep its strength?`},
    {name: 'Coins', caption: `Flip a coin for each unit. In this step unit ${first.map(i => i + 1).join(' and ')} falls silent.`},
    {name: 'Stretch', caption: `The units that stay are stretched by 1 ÷ ${show(1 - chance)} to make up for it.`},
    {name: 'Average', caption: 'Every step flips again. Over many steps each average settles on the full value.'},
    {name: 'In use', caption: 'After training, no unit is silenced and none is stretched. The strength is the same.'},
    {name: 'Takeaway', caption: 'Random units fall silent, and stretching the others keeps the average where it was.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, panels: [[8, 0], [383, 0]], size: 322, base: 208, unit: 19, bar: 44},
      narrow: {viewBox: [330, 452], font: 13.5, panels: [[4, 0], [4, 230]], size: 322, base: 142, unit: 11, bar: 40}
    },
    lit: {'cm-coin': [1], 'cm-stretch': [2], 'cm-mean': [3]},
    // The first few steps are shown one by one; then only the average runs on, so nothing flickers.
    state: (step, f) => { const shown = Math.min(few, 1 + Math.floor(few * clamp01((f - 0.02) / 0.58) + 1e-9)), rest = clamp01((f - 0.64) / 0.24); return {p: chance, draw: step === 3 ? shown - 1 : step > 3 ? few - 1 : 0, coin: step === 0 ? 0 : step === 1 ? span(f, 0.15, 0.5) : 1, stretch: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.55) : 1, count: step < 3 ? 0 : step > 3 ? many : rest > 0 ? Math.round(few * (many / few) ** rest) : shown, use: step < 4 ? 0 : step === 4 ? span(f, 0.05, 0.4) : 1, asked: step === 0}; },
    dial: {value: s => s.p, set: (s, p) => ({p, draw: 0, coin: 1, stretch: 1, count: many, use: 0, asked: false}), text: whole},
    publish: s => ({chance: s.p, draw: s.draw, count: s.count}),
    label: s => s.use === 1 ? `In use the four units give ${values.map(show).join(', ')}, as large as their averages in training.` : `Four units with the values ${values.map(show).join(', ')}.` + (s.coin === 1 ? ` In this step ${values.map((v, i) => stays(s.draw, i, s.p) ? show(v * (1 + (1 / (1 - s.p) - 1) * s.stretch)) : 'silent').join(', ')}.` : '') + (s.count ? ` The averages over ${s.count} steps are ${values.map((_, i) => show(mean(s.count, i, s.p))).join(', ')}.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, pitch = m.size / units, X = (x0, i) => x0 + (i + 0.5) * pitch;
      const panel = ([x0, y0], title, height, silent, cls, id, note) => {
        const base = y0 + m.base; pen.text(x0, y0 + 20, title, 'm-strong', {anchor: 'start', size: wide ? 18 : 15.5, value: `title-${id}`});
        values.forEach((v, i) => {
          const x = X(x0, i), h = height(i), off = silent(i), side = v < 0 ? -1 : 1, W = m.bar; pen.text(x, y0 + (wide ? 47 : 43), `unit ${i + 1}`, off ? 'm-loss m-strong' : 'm-note', {size: m.font});
          pen.rect(x - W / 2, v > 0 ? base - v * m.unit : base, W, Math.abs(v) * m.unit, 'cm-full', {'data-mark': `full-${id}-${i}`}); if (Math.abs(h) > 1e-3) pen.rect(x - W / 2 + 5, h > 0 ? base - h * m.unit : base, W - 10, Math.abs(h) * m.unit, `cm-bar ${cls}`, {'data-mark': `${id}-${i}`});
          const end = side * Math.max(Math.abs(h), Math.abs(v)), y = end > 0 ? base - end * m.unit - 8 : base - end * m.unit + (wide ? 19 : 16); if (note) pen.text(x, y, off ? 'silent' : show(h), off ? 'm-loss m-strong' : 'm-strong', {size: wide ? 17 : 14.5, value: `${id}-${i}`});
        });
        pen.line(x0, base, x0 + m.size, base, 'm-axis');
      };
      const p = s.p, now = i => { const v = values[i], train = stays(s.draw, i, p) ? v * (1 + (1 / (1 - p) - 1) * s.stretch) : v * (1 - s.coin); return train + (v - train) * s.use; }, off = i => s.coin > 0.5 && s.use < 0.5 && !stays(s.draw, i, p);
      panel(m.panels[0], s.use >= 0.5 ? 'in use' : s.count > few && s.use === 0 ? 'one training step' : s.count > 1 && s.count <= few ? `training step ${s.draw + 1}` : s.asked ? 'the full layer' : 'one training step', now, off, s.use >= 0.5 ? 'is-use' : 'is-now', 'now', s.coin === 0 || s.coin === 1);
      if (s.count) panel(m.panels[1], `average of ${comma(s.count)} ${s.count === 1 ? 'step' : 'steps'}`, i => mean(s.count, i, p), () => false, 'is-mean', 'mean', true);
      else if (s.asked) { const [x0, y0] = m.panels[1]; pen.text(x0 + m.size / 2, y0 + m.base - (wide ? 30 : 20), '?', 'm-strong', {size: 34}); }
    }
  };
});
