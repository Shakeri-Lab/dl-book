// Broadcasting: the same three means, spread along the right axis or along the wrong one.
//
// Three channels of a tiny image stand side by side as patches of color. Below them stands what is
// subtracted, and below that the result: empty when each mean covered its own channel, striped when
// the list of means was laid across the columns. The tracked object is the row of means. The image
// is the appendix's; the stretched copies and results follow PyTorch's rule for matching sizes.
window.BookScene('silent-stretch-excerpt', ({numbers, span}) => {
  const values = numbers('values'), [high] = numbers('height'), [across] = numbers('width'), many = values.length, show = v => String(v).replace('-', '−');
  // What stands at channel c, column x after stretching: by channel when the axes were kept, by column for a bare list.
  const spread = kept => (c, x) => kept ? values[c] : values[x];
  const steps = [
    {name: 'Predict', caption: 'Three color channels hold 1, 2 and 3. Subtract each channel’s mean. What is left?'},
    {name: 'Axes kept', caption: 'Kept as one number per channel, each mean covers its own channel. All zeros.'},
    {name: 'Bare list', caption: 'As a bare list of three, the means line up with the last axis, the width.'},
    {name: 'Wrong', caption: 'Now every channel loses 1, 2 and 3 across its columns. Stripes appear.'},
    {name: 'Silent', caption: 'No error warns you, because 3 channels and 3 columns happen to match.'},
    {name: 'Takeaway', caption: 'A right shape proves little. Keep the axes, and check that the means are zero.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 336], font: 16, x: 156, cell: 52, tall: 30, gap: 30, rows: [36, 134, 232], side: 1},
      narrow: {viewBox: [330, 376], font: 13.5, x: 9, cell: 32, tall: 30, gap: 12, rows: [58, 172, 286], side: 0}
    },
    lit: {'ss-keeping': [1], 'ss-losing': [2, 3, 4]},
    state: (step, f) => ({kept: step < 2 ? 1 : 0, spread: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.45) : step === 2 ? span(f, 0.4, 0.8) : 1, lay: step === 2 ? span(f, 0.02, 0.35) : 1, result: step === 0 || step === 2 ? 0 : step === 1 ? span(f, 0.5, 0.75) : step === 3 ? span(f, 0.05, 0.4) : 1, means: step < 4 ? 0 : step === 4 ? span(f, 0.2, 0.5) : 1}),
    publish: s => ({kept: s.kept, result: s.result === 1 ? JSON.stringify(values.map((v, c) => Array.from({length: across}, (_, x) => v - spread(s.kept)(c, x)))) : ''}),
    label: s => `Three channels of ${high} by ${across} numbers: all 1, all 2 and all 3.` + (s.result === 1 ? s.kept ? ' After subtracting each channel’s own mean, all numbers are 0.' : ' After subtracting 1, 2 and 3 across the columns, the channels hold 0, −1, −2; 1, 0, −1; and 2, 1, 0.' : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, block = across * m.cell, body = high * m.tall, left = c => m.x + c * (block + m.gap), take = spread(s.kept), names = ['red', 'green', 'blue'], mark = wide ? 21 : 17;
      // A column of equal numbers is one strip of color with one number; thin lines show its cells.
      const strip = (x, y, w, v, cls, opacity, id, told = true) => { pen.rect(x, y, w, body, `ss-cell ${cls}`, {opacity, 'data-mark': id, 'data-number': v}); for (let k = 1; k < Math.round(w / m.cell); k++) pen.line(x + k * m.cell, y, x + k * m.cell, y + body, 'ss-grid', {opacity}); for (let k = 1; k < high; k++) pen.line(x, y + k * m.tall, x + w, y + k * m.tall, 'ss-grid', {opacity}); if (told) pen.text(x + w / 2, y + body / 2 + 7, show(v), 'm-strong ss-number', {size: mark, opacity}); };
      const title = (row, name, note) => { if (wide) { pen.text(6, m.rows[row] + body / 2 - 3, name, 'm-strong', {anchor: 'start', size: 17}); if (note) pen.text(6, m.rows[row] + body / 2 + 17, note, 'm-note', {anchor: 'start', size: 15}); } else pen.text(m.x, m.rows[row] - 10, note ? `${name} ${note}` : name, 'm-strong', {anchor: 'start', size: m.font}); };
      names.forEach((name, c) => pen.text(left(c) + block / 2, wide ? m.rows[0] - 12 : 20, name, 'm-note', {size: wide ? 16 : 13.5})); title(0, 'image', `(1, ${many}, ${high}, ${across})`); values.forEach((v, c) => strip(left(c), m.rows[0], block, v, `is-${v}`, 1, `image-${c}`));
      title(1, 'minus means', s.kept ? `(1, ${many}, 1, 1)` : `(${many},)`); const y = m.rows[1];
      if (s.kept) values.forEach((v, c) => { const w = m.cell + (block - m.cell) * s.spread, h = m.tall + (body - m.tall) * s.spread, x = left(c) + (block - w) / 2; pen.rect(x, y + (body - h) / 2, w, h, `ss-cell is-${v} is-mean`, {'data-mark': `spread-${c}`, 'data-number': v}); pen.text(left(c) + block / 2, y + body / 2 + 7, show(v), 'm-strong ss-number', {size: mark}); });
      // The bare list first stands under the middle channel, one number per column; then it is laid under all three.
      else values.forEach((v, x) => { const h = m.tall + (body - m.tall) * s.spread, from = left(x) + block / 2 - m.cell / 2, to = left(1) + x * m.cell, at = from + (to - from) * s.lay; for (let c = 0; c < many; c++) { const px = at + (left(c) - left(1)) * s.spread; if (c === 1 || s.spread > 0) { pen.rect(px, y + (body - h) / 2, m.cell, h, `ss-cell is-${v} is-mean`, {'data-mark': `spread-${c}-${x}`, 'data-number': v}); pen.text(px + m.cell / 2, y + body / 2 + 7, show(v), 'm-strong ss-number', {size: mark}); } } });
      title(2, 'result', step >= 4 ? `(1, ${many}, ${high}, ${across})` : ''); const z = m.rows[2];
      for (let c = 0; c < many; c++) { if (s.result > 0) { if (s.kept) strip(left(c), z, block, 0, 'is-zero', s.result, `result-${c}`); else for (let x = 0; x < across; x++) { const v = values[c] - take(c, x); strip(left(c) + x * m.cell, z, m.cell, v, v ? v < 0 ? `is-below is-${-v}` : `is-above is-${v}` : 'is-zero', s.result, `result-${c}-${x}`); } } pen.rect(left(c), z, block, body, s.result === 1 ? 'ss-frame' : 'ss-empty', {rx: 2}); }
      if (step === 0) pen.text(left(1) + block / 2, z + body / 2 + 10, '?', 'm-strong', {size: 28});
      if (s.means > 0) values.forEach((v, c) => { const mean = Array.from({length: across}, (_, x) => v - take(c, x)).reduce((a, b) => a + b, 0) / across; pen.text(left(c) + block / 2, z + body + 23, `mean ${show(mean)}`, `m-strong ${mean ? 'm-loss' : 'm-pred'}`, {size: wide ? 17 : 14.5, opacity: s.means, value: `mean-${c}`}); });
      if (step === 1 && s.result === 1) pen.text(left(1) + block / 2, z + body + 23, 'all zero', 'm-pred m-strong', {size: wide ? 17 : 14.5, value: 'zero'});
    }
  };
});
