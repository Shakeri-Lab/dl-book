// Count the places where a window fits: padding adds places, a stride skips them.
//
// The tracked object is the window; every stop writes one green output below it. The panel's
// data-* attributes hold the chapter's row length, window and three settings.
window.BookScene('out-size-excerpt', ({numbers, clamp01}) => {
  const [n] = numbers('n'), [k] = numbers('k'), flat = numbers('regimes'), cases = [0, 1, 2].map(i => ({p: flat[2 * i], s: flat[2 * i + 1]})).map(c => ({...c, out: Math.floor((n + 2 * c.p - k) / c.s) + 1}));
  const words = c => `${c.p ? `padding ${c.p}` : 'no padding'}, stride ${c.s}`;
  const steps = [
    {name: 'Predict', caption: `A window of ${k} cells slides along ${n} cells. How many outputs does it write?`},
    {name: 'Slide', caption: `It fits in ${cases[0].out} places and writes one output at each: ${cases[0].out} outputs.`},
    {name: 'Padding', caption: `Add a zero at each end. It fits in ${cases[1].out} places, so the size stays ${n}.`},
    {name: 'Stride', caption: `Move ${cases[2].s} cells at a time instead of 1. Only ${cases[2].out} places are left.`},
    {name: 'Takeaway', caption: 'Padding adds places for the window. A stride of 2 cuts them in half.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 344], font: 16, x: 206, cell: 36, rows: [22, 138, 254], name: 'side'},
      narrow: {viewBox: [330, 392], font: 13.5, x: 10, cell: 26, rows: [32, 164, 296], name: 'above'}
    },
    lit: {'os-pad': [2], 'os-stride': [3]},
    // Each row runs in its own step; `stop` counts the places reached so far.
    state: (step, f) => ({rows: cases.map((c, i) => { const mine = i + 1; return step < mine ? (step === 0 && i === 0 ? 0 : -1) : step > mine ? c.out : Math.min(c.out, 1 + Math.floor(clamp01((f - 0.1) / 0.75) * (c.out - 1) + 1e-6)); })}),
    publish: s => ({stops: s.rows.map(v => Math.max(0, v)).join(' ')}),
    label: s => cases.filter((_, i) => s.rows[i] >= 0).map((c, i) => `${words(c)}: ${s.rows[i]} outputs`).join('. ') + '.',
    picture(s, m, pen, step) {
      const {x, cell} = m, side = m.name === 'side';
      cases.forEach((c, i) => {
        const stop = s.rows[i]; if (stop < 0) return;
        const y = m.rows[i], now = step === i + 1 || step === 0, X = j => x + (j + 1) * cell; // cell 0 leaves room for one padded zero
        if (side) { pen.text(0, y + cell / 2 - 3, c.p ? `padding ${c.p}` : 'no padding', now ? 'm-strong' : 'm-note', {anchor: 'start'}); pen.text(0, y + cell / 2 + 17, `stride ${c.s}`, now ? 'm-strong' : 'm-note', {anchor: 'start'}); } else pen.text(0, y - 12, words(c), now ? 'm-strong' : 'm-note', {anchor: 'start'});
        for (let j = -c.p; j < n + c.p; j++) { const zero = j < 0 || j >= n; pen.rect(X(j) + 1.5, y, cell - 3, cell - 3, zero ? 'os-zero' : 'os-cell', {rx: 3}); if (zero) pen.text(X(j) + cell / 2, y + cell / 2 + 4, '0', 'm-note', {size: side ? 16 : 14}); }
        const start = -c.p + Math.max(0, stop - 1) * c.s; pen.rect(X(start) - 1, y - 4, k * cell + 2, cell + 5, now ? 'os-window is-now' : 'os-window', {rx: 5, 'data-mark': `window-${i}`});
        for (let o = 0; o < stop; o++) { const center = X(-c.p + o * c.s) + k * cell / 2, size = cell * 0.62; pen.line(center, y + cell + 3, center, y + cell + (side ? 20 : 16), 'os-lead'); pen.rect(center - size / 2, y + cell + (side ? 20 : 16), size, size, 'os-out', {rx: 3, 'data-mark': `out-${i}-${o}`}); }
        const tx = side ? x + (n + 2.4) * cell : 326; if (stop) pen.text(tx, y + cell * 0.8, String(stop), 'm-pred m-strong', {size: side ? 30 : 24, anchor: side ? 'start' : 'end', value: `count-${i}`}); if (stop) pen.text(tx + (side ? (stop > 9 ? 40 : 24) : 0), side ? y + cell * 0.8 : y + cell * 0.8 + 18, 'outputs', now ? 'm-pred m-strong' : 'm-note', {anchor: side ? 'start' : 'end', size: side ? 16 : 13});
      });
    }
  };
});
