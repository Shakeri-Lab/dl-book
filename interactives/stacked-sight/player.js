// Two 3 × 3 kernels see as far as one 5 × 5 kernel, with fewer weights.
//
// The tracked object is one output, traced back to the input pixels it can see. The panel's
// data-* attributes hold the two kernel sizes and the crop shown; all counts are computed.
window.BookScene('stacked-sight-excerpt', ({numbers, clamp01}) => {
  const [small] = numbers('small'), [large] = numbers('large'), [crop] = numbers('crop'), mid = (crop - 1) / 2, half = (small - 1) / 2, reach = 2 * half, size = 2 * reach + 1, pair = 2 * small ** 2, single = large ** 2;
  const steps = [
    {name: 'Predict', caption: `Stack two ${small} × ${small} layers. How much of the input does one output see?`},
    {name: 'One layer back', caption: `The output reads ${small} × ${small} values of the middle map.`},
    {name: 'Two layers back', caption: `Each of those reads ${small} × ${small} pixels. Together they cover ${size} × ${size}.`},
    {name: 'Compare', caption: `One ${large} × ${large} kernel sees the same patch but needs ${single} weights instead of ${pair}.`},
    {name: 'Takeaway', caption: 'Two small kernels see as far as one large one, with fewer weights.'}
  ];
  return {
    steps, shown: 3,
    modes: {
      wide: {viewBox: [713, 344], font: 16, grids: [[16, 32], [272, 32], [528, 32]], cell: 24, bill: [16, 262, 13, 372]},
      narrow: {viewBox: [330, 470], font: 13.5, grids: [[6, 32], [122, 32], [238, 32]], cell: 12, bill: [6, 214, 14, 0]}
    },
    lit: {'sgt-count': [3, 4]},
    state: (step, f) => ({middle: step === 0 ? 0 : 1, window: step < 2 ? -1 : step === 2 ? Math.min(small ** 2, Math.floor(clamp01((f - 0.05) / 0.6) * (small ** 2 + 0.001))) : small ** 2, bill: step >= 3 ? 1 : 0}),
    publish: s => ({middle: s.middle ? small ** 2 : 0, seen: s.window < 0 ? 0 : s.window === small ** 2 ? size ** 2 : 'growing'}),
    label: s => 'Three maps: the input, the middle map and the output.' + (s.middle ? ` The output reads ${small ** 2} values of the middle map.` : '') + (s.window === small ** 2 ? ` They cover ${size} by ${size} pixels of the input.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, c = m.cell, side = crop * c, seen = new Set(), total = small ** 2;
      for (let k = 0; k < Math.min(total, s.window + (s.window < total ? 1 : 0)); k++) { if (s.window < 0) break; const r = mid - half + Math.floor(k / small), q = mid - half + k % small; for (let i = -half; i <= half; i++) for (let j = -half; j <= half; j++) seen.add(`${r + i} ${q + j}`); }
      const names = ['input', wide ? 'middle map' : 'middle', 'output'];
      m.grids.forEach(([gx, gy], g) => {
        pen.text(gx + side / 2, gy - 12, names[g], g ? 'm-pred m-strong' : 'm-input m-strong');
        for (let i = 0; i < crop; i++) for (let j = 0; j < crop; j++) { const on = g === 2 ? i === mid && j === mid : g === 1 ? s.middle && Math.abs(i - mid) <= half && Math.abs(j - mid) <= half : seen.has(`${i} ${j}`); pen.rect(gx + j * c, gy + i * c, c, c, `sgt-cell is-${g}${on ? ' is-on' : ''}`, {'data-mark': on ? `on-${g}` : undefined}); }
      });
      const cone = (a, ra, b, rb) => { const [ax, ay] = m.grids[a], [bx, by] = m.grids[b], right = ax + (mid + ra + 1) * c, left = bx + (mid - rb) * c; pen.path(`M${right} ${ay + (mid - ra) * c}L${left} ${by + (mid - rb) * c}V${by + (mid + rb + 1) * c}L${right} ${ay + (mid + ra + 1) * c}Z`, 'sgt-cone'); };
      if (s.middle) cone(1, half, 2, 0); if (s.window === total) cone(0, reach, 1, half);
      const sizes = [s.window === total ? `sees ${size} × ${size}` : '', s.middle ? `${small} × ${small}` : '', '1 value']; sizes.forEach((text, g) => pen.text(m.grids[g][0] + side / 2, m.grids[g][1] + side + 23, text, g ? 'm-pred m-strong' : 'm-input m-strong', {value: `size-${g}`}));
      if (!s.bill) return;
      const [bx, by, k, shift] = m.bill, block = (x, y, n) => { for (let i = 0; i < n * n; i++) pen.rect(x + i % n * k, y + Math.floor(i / n) * k, k - 1.5, k - 1.5, 'sgt-weight', {'data-mark': `weight-${n}`}); };
      const second = shift ? [bx + shift, by] : [bx, by + 130];
      pen.text(bx, by, `two ${small} × ${small} kernels`, 'm-strong', {anchor: 'start'}); block(bx, by + 14, small); pen.text(bx + 3 * k + 12, by + 14 + 1.5 * k + 6, '+', 'm-strong', {size: 19}); block(bx + 3 * k + 25, by + 14, small); pen.text(bx + 6 * k + 44, by + 14 + 1.5 * k + 7, `= ${pair} weights`, 'm-param m-strong', {anchor: 'start', size: wide ? 20 : 17, value: 'pair'});
      pen.text(second[0], second[1], `one ${large} × ${large} kernel`, 'm-strong', {anchor: 'start'}); block(second[0], second[1] + 14, large); pen.text(second[0] + 5 * k + 18, second[1] + 14 + 2.5 * k + 7, `= ${single} weights`, 'm-param m-strong', {anchor: 'start', size: wide ? 20 : 17, value: 'single'});
    }
  };
});
