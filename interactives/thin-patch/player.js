// LoRA: a frozen table and a correction built from two thin tables.
//
// The correction is drawn as a multiplication table: every cell is its row's number in B times
// its column's number in A. The tracked object is the correction. The sizes and the rank are the
// chapter's; the small drawn numbers are made up. Counts are computed from the data-* attributes.
window.BookScene('thin-patch-excerpt', ({numbers, span, clamp01}) => {
  const [size] = numbers('width'), [rank] = numbers('rank'), a = numbers('row'), b = numbers('column'), n = a.length, all = size * size, few = r => r * 2 * size, comma = v => v.toLocaleString('en-US'), million = `${(all / 1e6).toFixed(1)} million`, percent = r => `${Number((100 * few(r) / all).toFixed(few(r) / all < 0.0045 ? 2 : few(r) / all < 0.0995 ? 1 : 0))}%`;
  const loose = (i, j) => Math.sin(12.9898 * (i + 1) + 78.233 * (j + 1) + i * j), steps = [
    {name: 'Predict', caption: `This table has ${million} weights. Must fine-tuning learn a change for every one?`},
    {name: 'Full', caption: `Full fine-tuning does. Its correction has another ${million} numbers.`},
    {name: 'Thin', caption: `LoRA learns two thin tables instead, B and A, only ${rank} numbers thick.`},
    {name: 'Multiply', caption: 'Multiplied, they fill the whole correction. Each cell is its row’s B times its column’s A.'},
    {name: 'Count', caption: `Only ${comma(few(rank))} numbers are trained, ${percent(rank)} of the full table.`},
    {name: 'Takeaway', caption: 'The big table stays frozen. A thin correction beside it does the learning.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 326], font: 16, side: 184, big: [14, 74], patch: [292, 74], strip: 20, gap: 8, plus: [225, 172], bars: [522, 128, 178, 62]},
      narrow: {viewBox: [330, 404], font: 13.5, side: 124, big: [5, 58], patch: [201, 58], strip: 16, gap: 5, plus: [153, 127], bars: [4, 278, 322, 58]}
    },
    lit: {'tp-thinning': [2, 3], 'tp-counting': [4]},
    state: (step, f) => ({full: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.5) : step === 2 ? 1 - span(f, 0.05, 0.35) : 0, thin: step < 2 ? 0 : step === 2 ? span(f, 0.35, 0.75) : 1, fill: step < 3 ? 0 : step === 3 ? clamp01((f - 0.08) / 0.7) : 1, count: step < 4 ? 0 : step === 4 ? span(f, 0.05, 0.5) : 1, r: rank}),
    dial: {value: s => s.r, set: (s, r) => ({full: 0, thin: 1, fill: 1, count: 1, r}), text: r => `rank ${r}`},
    publish: s => ({rank: s.r, trained: few(s.r), all}),
    label: s => `A frozen table of ${million} weights.` + (s.full === 1 ? ' Beside it a correction of the same size.' : '') + (s.thin === 1 ? ` Beside it two thin tables, B and A, of rank ${s.r}.` : '') + (s.fill === 1 ? ' Their product fills a correction of the full size.' : '') + (s.count === 1 ? ` ${comma(few(s.r))} numbers are trained.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, u = m.side / n, cell = (x, y, w, h, v, cls, extra) => pen.rect(x + 0.7, y + 0.7, w - 1.4, h - 1.4, `${cls} ${v < 0 ? 'is-minus' : 'is-plus'}`, {opacity: (0.16 + 0.8 * Math.min(1, Math.abs(v))).toFixed(3), ...extra});
      const [x0, y0] = m.big; pen.rect(x0 - 3, y0 - 3, m.side + 6, m.side + 6, 'tp-frame is-frozen', {rx: 4}); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pen.rect(x0 + j * u + 0.7, y0 + i * u + 0.7, u - 1.4, u - 1.4, 'tp-frozen-cell', {opacity: (0.35 + 0.5 * Math.abs(loose(j + 3, i + 5))).toFixed(3)});
      pen.text(x0 + m.side / 2, y0 - 13, 'big table', 'm-strong', {size: m.font}); pen.text(x0 + m.side / 2, y0 + m.side + 24, 'frozen', 'm-note', {size: m.font}); if (step === 0 && !s.thin) pen.text(x0 + m.side / 2, y0 + m.side + 46, `${million} weights`, 'm-strong', {size: wide ? m.font : 12.5});
      if (step === 0 && !s.thin) return;
      const [px, py] = m.patch, t = m.strip, g = m.gap; pen.text(...m.plus, '+', 'm-strong', {size: wide ? 34 : 26});
      pen.rect(px - 3, py - 3, m.side + 6, m.side + 6, `tp-frame${s.full > 0.5 ? '' : ' is-open'}`, {rx: 4});
      if (s.full > 0) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) / (2 * n - 2) <= s.full) cell(px + j * u, py + i * u, u, u, loose(i, j), 'tp-free');
      if (s.fill > 0) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i * n + j) / (n * n) < s.fill) cell(px + j * u, py + i * u, u, u, b[i] * a[j], 'tp-made', {'data-mark': `cell-${i}-${j}`});
      if (s.thin > 0) {
        const long = Math.ceil(n * s.thin); for (let i = 0; i < long; i++) { cell(px - g - t, py + i * u, t, u, b[i], 'tp-thin', {'data-mark': `b-${i}`}); cell(px + i * u, py - g - t, u, t, a[i], 'tp-thin', {'data-mark': `a-${i}`}); }
        pen.text(px + m.side / 2, py - g - t - 9, `A, ${s.r} thick`, 'm-param m-strong', {size: m.font}); pen.text(px - g - t / 2, py + m.side + 24, 'B', 'm-param m-strong', {size: m.font});
      }
      const now = Math.min(n * n - 1, Math.floor(s.fill * n * n)); if (step === 3 && s.fill > 0 && s.fill < 1) { const i = Math.floor(now / n), j = now % n; pen.rect(px - g - t - 1, py + i * u - 1, t + 2, u + 2, 'tp-pick', {rx: 2}); pen.rect(px + j * u - 1, py - g - t - 1, u + 2, t + 2, 'tp-pick', {rx: 2}); pen.rect(px + j * u - 1, py + i * u - 1, u + 2, u + 2, 'tp-pick', {rx: 2}); }
      pen.text(px + m.side / 2 + (s.thin > 0 && !wide ? 8 : 0), py + m.side + 24, 'correction', 'm-strong', {size: m.font}); if (step === 1 && s.full === 1) pen.text(px + m.side / 2, py + m.side + 46, `${million} to learn`, 'm-strong m-loss', {size: m.font, value: 'full'});
      if (s.count > 0) {
        const [bx, by, long, gap] = m.bars; pen.text(bx, by - 34, 'numbers to learn', 'm-strong', {anchor: 'start', size: m.font});
        [['full', all, million, 'is-full'], ['LoRA', few(s.r), comma(few(s.r)), 'is-lora']].forEach(([name, value, words, cls], i) => { const y = by + i * gap; pen.text(bx, y - 6, `${name}: ${words}`, `m-strong ${i ? 'm-param' : 'm-note'}`, {anchor: 'start', size: m.font, value: i ? 'lora' : 'all'}); pen.rect(bx, y, long, 18, 'tp-track', {rx: 2}); pen.rect(bx, y, long * value / all * s.count, 18, `tp-bar ${cls}`, {'data-mark': `bar-${cls}`}); });
        if (s.count === 1) pen.text(bx, by + gap + 48, percent(s.r), 'm-param m-strong', {anchor: 'start', size: wide ? 26 : 21, value: 'share'});
      }
    }
  };
});
