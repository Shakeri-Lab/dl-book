// Broadcasting: the same three means, spread along the right axis or along the wrong one.
//
// Three channels of a tiny image stand side by side. Below them stands what is subtracted, and
// below that the result. The tracked object is the row of means. The image is the chapter's;
// the stretched copies and results follow PyTorch's rule for matching sizes, computed here.
window.BookScene('silent-stretch-excerpt', ({numbers, span}) => {
  const values = numbers('values'), [high] = numbers('height'), [across] = numbers('width'), many = values.length, show = v => String(v).replace('-', '−');
  // What stands at channel c, column x after stretching: by channel when the axes were kept, by column for a bare list.
  const spread = kept => (c, x) => kept ? values[c] : values[x];
  const steps = [
    {name: 'Predict', caption: 'Three color channels hold 1, 2 and 3. Subtract each channel’s mean. What is left?'},
    {name: 'Axes kept', caption: 'Kept as one number per channel, each mean spreads over its own channel. All zeros.'},
    {name: 'Bare list', caption: 'As a bare list of three, the means line up with the last axis, the width.'},
    {name: 'Wrong', caption: 'Now every channel loses 1, 2 and 3 across its columns. The numbers are wrong.'},
    {name: 'Silent', caption: 'No error appears, because 3 channels and 3 columns happen to match. The shape is right.'},
    {name: 'Takeaway', caption: 'A right shape proves little. Keep the axes, and check that the means are zero.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 352], font: 16, x: 150, cell: 48, tall: 34, gap: 34, rows: [44, 146, 248], side: 1},
      narrow: {viewBox: [330, 392], font: 13.5, x: 9, cell: 32, tall: 32, gap: 12, rows: [62, 180, 298], side: 0}
    },
    lit: {'ss-keeping': [1], 'ss-losing': [2, 3, 4]},
    state: (step, f) => ({kept: step < 2 ? 1 : 0, spread: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.45) : step === 2 ? span(f, 0.35, 0.8) : 1, lay: step === 2 ? span(f, 0.02, 0.3) : 1, result: step === 0 || step === 2 ? 0 : step === 1 ? span(f, 0.5, 0.75) : step === 3 ? span(f, 0.05, 0.4) : 1, means: step < 4 ? 0 : step === 4 ? span(f, 0.2, 0.5) : 1}),
    publish: s => ({kept: s.kept, result: s.result === 1 ? JSON.stringify(values.map((v, c) => Array.from({length: across}, (_, x) => v - spread(s.kept)(c, x)))) : ''}),
    label: s => `Three channels of ${high} by ${across} numbers: all 1, all 2 and all 3.` + (s.result === 1 ? s.kept ? ' After subtracting each channel’s own mean, all numbers are 0.' : ' After subtracting 1, 2 and 3 across the columns, the channels hold 0, −1, −2; 1, 0, −1; and 2, 1, 0.' : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, block = across * m.cell, left = c => m.x + c * (block + m.gap), take = spread(s.kept), names = ['red', 'green', 'blue'];
      const cells = (row, fn, cls, opacity = 1, id = '') => { for (let c = 0; c < many; c++) for (let y = 0; y < high; y++) for (let x = 0; x < across; x++) { const v = fn(c, x); if (v === null) continue; const px = left(c) + x * m.cell, py = m.rows[row] + y * m.tall; pen.rect(px + 1, py + 1, m.cell - 2, m.tall - 2, `ss-cell ${cls(v)}`, {rx: 3, opacity, 'data-mark': `${id}-${c}-${y}-${x}`}); pen.text(px + m.cell / 2, py + m.tall / 2 + 6, show(v), 'm-strong', {size: wide ? 17 : 15, opacity}); } };
      const title = (row, name, note) => { if (wide) { pen.text(6, m.rows[row] + m.tall - 3, name, 'm-strong', {anchor: 'start', size: m.font}); if (note) pen.text(6, m.rows[row] + m.tall + 17, note, 'm-note', {anchor: 'start', size: 15}); } else pen.text(m.x, m.rows[row] - 9, note ? `${name} ${note}` : name, 'm-strong', {anchor: 'start', size: m.font}); };
      names.forEach((name, c) => pen.text(left(c) + block / 2, wide ? m.rows[0] - 14 : 20, name, 'm-note', {size: wide ? 15 : 13.5})); title(0, 'image', `(1, ${many}, ${high}, ${across})`); cells(0, c => values[c], v => `is-${v}`, 1, 'image');
      title(1, 'minus means', s.kept ? `(1, ${many}, 1, 1)` : `(${many},)`);
      // Before they spread, the means are three single numbers: one under each channel, or one list under the columns.
      // The single numbers fade as the stretched ones appear, so the two are never both strong.
      const single = Math.max(0, 1 - 2 * s.spread), wideOnes = Math.max(0, (s.spread - 0.4) / 0.6);
      if (single > 0) values.forEach((v, i) => { const own = [left(i) + block / 2 - m.cell / 2, m.rows[1] + m.tall / 2], list = [left(1) + i * m.cell, m.rows[1] + m.tall / 2], t = s.kept ? 0 : s.lay, x = own[0] + (list[0] - own[0]) * t, y = own[1]; pen.rect(x + 1, y + 1, m.cell - 2, m.tall - 2, `ss-cell is-${v} is-mean`, {rx: 3, opacity: single, 'data-mark': `mean-${i}`}); pen.text(x + m.cell / 2, y + m.tall / 2 + 6, show(v), 'm-strong', {size: wide ? 17 : 15, opacity: single}); });
      if (wideOnes > 0) cells(1, take, v => `is-${v} is-mean`, wideOnes, 'spread');
      title(2, 'result', step === 4 || step === 5 ? `(1, ${many}, ${high}, ${across})` : ''); if (s.result > 0) cells(2, (c, x) => values[c] - take(c, x), v => v === 0 ? 'is-zero' : 'is-off', s.result, 'result'); else for (let c = 0; c < many; c++) pen.rect(left(c) + 1, m.rows[2] + 1, block - 2, high * m.tall - 2, 'ss-empty', {rx: 4});
      if (step === 0) pen.text(left(1) + block / 2, m.rows[2] + m.tall + 10, '?', 'm-strong', {size: 28});
      if (s.means > 0) values.forEach((v, c) => { const mean = Array.from({length: across}, (_, x) => v - take(c, x)).reduce((a, b) => a + b, 0) / across; pen.text(left(c) + block / 2, m.rows[2] + high * m.tall + 21, `mean ${show(mean)}`, `m-strong ${mean ? 'm-loss' : 'm-pred'}`, {size: m.font, opacity: s.means, value: `mean-${c}`}); });
      if (step === 1 && s.result === 1) pen.text(left(1) + block / 2, m.rows[2] + high * m.tall + 21, 'all zero', 'm-pred m-strong', {size: m.font, value: 'zero'});
    }
  };
});
