// BatchNorm measures a value from the average of its batch, or from a stored average.
//
// The tracked object is your image's value, which stays at 2. The panel's data-* attributes
// hold made-up batches and stored statistics; every average, spread and output is computed.
window.BookScene('batch-ruler-excerpt', ({numbers, span}) => {
  const [mine] = numbers('garment'), first = numbers('first'), second = numbers('second'), [storedMean, storedVar] = numbers('running');
  const stats = others => { const all = [mine, ...others], mean = all.reduce((a, b) => a + b, 0) / all.length; return {mean, spread: Math.sqrt(all.reduce((sum, v) => sum + (v - mean) ** 2, 0) / all.length)}; };
  const output = (others, stored) => { const {mean, spread} = stored ? {mean: storedMean, spread: Math.sqrt(storedVar)} : stats(others); return (mine - mean) / spread; };
  const signed = v => v > 0 ? `+${Number(v.toFixed(2))}` : String(Number(v.toFixed(2))).replace('-', '−');
  const rows = [['training', 'batch A', output(first)], ['training', 'batch B', output(second)], ['evaluation', 'batch B', output(second, true)], ['evaluation', 'batch A', output(first, true)]];
  const steps = [
    {name: 'Predict', caption: `Your image has the value ${mine}. Does its batch change what BatchNorm makes of it?`},
    {name: 'Batch A', caption: `In training, values are measured from the batch average. Here ${mine} becomes ${signed(rows[0][2])}.`},
    {name: 'Batch B', caption: `With larger neighbors the average moves up. The same ${mine} now becomes ${signed(rows[1][2])}.`},
    {name: 'Evaluation', caption: `In evaluation the average is a stored one. The output is ${signed(rows[2][2])} with either batch.`},
    {name: 'Takeaway', caption: 'In training the whole batch decides the output, in evaluation only the image does.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, line: [36, 400, 196], up: 30, table: [462, 92, 44, 236]},
      narrow: {viewBox: [330, 440], font: 13.5, line: [20, 310, 158], up: 26, table: [14, 304, 30, 302]}
    },
    lit: {'br-batch': [1, 2], 'br-stored': [3]},
    state: (step, f) => {
      const swap = step === 2 ? span(f, 0.05, 0.4) : step === 3 ? 1 - span(f, 0.5, 0.75) : step < 2 ? 0 : 0;
      return {swap, stored: step >= 3 ? 1 : 0, measured: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.6) : step === 2 ? (f < 0.4 ? 0 : span(f, 0.45, 0.75)) : 1, rows: step === 0 ? 0 : step === 1 ? (f >= 0.6 ? 1 : 0) : step === 2 ? (f >= 0.75 ? 2 : 1) : step === 3 ? (f >= 0.8 ? 4 : f >= 0.35 ? 3 : 2) : 4};
    },
    publish: s => { const others = first.map((v, i) => v + (second[i] - v) * s.swap); return {mean: s.stored ? storedMean : stats(others).mean, output: Number(output(others, s.stored).toFixed(6))}; },
    label: s => { const others = first.map((v, i) => v + (second[i] - v) * s.swap); return `Your image at ${mine} among three others. The ${s.stored ? 'stored' : 'batch'} average is ${Number((s.stored ? storedMean : stats(others).mean).toFixed(2))}` + (s.measured === 1 ? `, and the output is ${signed(output(others, s.stored))}.` : '.'); },
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [x0, x1, y] = m.line, X = v => x0 + (v + 0.3) / 4.6 * (x1 - x0), others = first.map((v, i) => v + (second[i] - v) * s.swap), now = s.stored ? {mean: storedMean, spread: Math.sqrt(storedVar)} : stats(others);
      pen.text(x0 - 8, 22, s.stored ? 'evaluation' : 'training', 'm-strong', {anchor: 'start', size: wide ? 18 : 16, value: 'mode'}); if (s.swap === 0 || s.swap === 1) pen.text(x1 + 8, 22, `batch ${s.swap ? 'B' : 'A'}`, 'm-input m-strong', {anchor: 'end', value: 'batch'});
      pen.line(x0 - 8, y, x1 + 8, y, 'm-axis'); for (let v = 0; v <= 4; v++) { pen.line(X(v), y, X(v), y + 7, 'm-axis'); pen.text(X(v), y + 25, String(v), 'm-note'); }
      // Dots at the same value stand on each other; yours is always the lowest one.
      const height = (v, i) => { let level = Math.abs(v - mine) < 0.5 ? 1 : 0; for (let j = 0; j < i; j++) if (Math.abs(others[j] - v) < 0.5) level++; return level; };
      others.forEach((v, i) => pen.circle(X(v), y - 14 - height(v, i) * m.up, 10, 'br-other', {'data-mark': `other-${i}`}));
      pen.circle(X(mine), y - 14, 12, 'br-mine', {'data-mark': 'mine'}); pen.text(X(mine), y - 32 - m.up * Math.max(...others.map((v, i) => Math.abs(v - mine) < 0.5 ? height(v, i) : 0), 0), 'your image', 'br-mine-text m-strong');
      if (s.measured > 0) {
        const mx = X(now.mean), base = y + (wide ? 74 : 66); pen.path(`M${mx} ${y + 31}L${mx - 9} ${y + 46}L${mx + 9} ${y + 46}Z`, s.stored ? 'br-mean is-stored' : 'br-mean', {'data-mark': 'mean', 'data-x': now.mean}); pen.line(mx, y + 46, mx, base + 8, 'br-lead'); pen.line(X(mine), y + 30, X(mine), base + 8, 'br-lead');
        pen.text(mx, base + 27, s.stored ? 'stored average' : 'batch average', 'm-strong', {anchor: now.mean < mine - 0.2 ? 'end' : now.mean > mine + 0.2 ? 'start' : 'middle', value: 'average'});
        const end = mx + (X(mine) - mx) * s.measured; if (Math.abs(X(mine) - mx) > 4) pen.arrow(mx, base, end, base, 'br-distance', {head: 11, 'data-mark': 'distance'});
        if (s.measured === 1) pen.text(X(mine) + (now.mean > mine ? -8 : 8), base + (Math.abs(X(mine) - mx) > 4 ? 6 : -1), signed(output(others, s.stored)), 'm-pred m-strong', {anchor: now.mean > mine + 0.2 ? 'end' : 'start', size: wide ? 22 : 19, value: 'output'});
      }
      if (!s.rows) return;
      const [tx, ty, gap, width] = m.table; pen.text(tx, ty - gap + 8, 'mode', 'm-strong', {anchor: 'start'}); pen.text(tx + width * 0.62, ty - gap + 8, 'batch', 'm-input m-strong'); pen.text(tx + width, ty - gap + 8, 'output', 'm-pred m-strong', {anchor: 'end'});
      rows.slice(0, s.rows).forEach(([mode, batch, value], i) => { const at = ty + i * gap, here = i === s.rows - 1 && step < 4; pen.text(tx, at, mode, here ? 'm-strong' : '', {anchor: 'start'}); pen.text(tx + width * 0.62, at, batch.slice(-1), here ? 'm-strong' : ''); pen.text(tx + width, at, signed(value), i < 2 ? 'br-swing m-strong' : 'm-pred m-strong', {anchor: 'end', value: `row-${i}`}); pen.line(tx, at + gap * 0.3, tx + width, at + gap * 0.3, 'br-rule'); });
    }
  };
});
