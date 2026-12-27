// As the number of dimensions grows, the nearest and the farthest point move together.
//
// Each row is one number of dimensions; the tracked object is the band between nearest and
// farthest. The panel's data-* attributes hold the chapter's dimensions and sample size; the
// bands follow from the spread of random distances in a cube.
window.BookScene('distance-band-excerpt', ({numbers, span}) => {
  const dims = numbers('dims'), [points] = numbers('points'), [spread] = numbers('spread'), [extreme] = numbers('extreme'), wide_ = d => extreme * Math.sqrt(spread / d), ratio = d => (1 - wide_(d)) / (1 + wide_(d)), show = v => v.toFixed(2);
  // A fixed scatter for the opening picture. It only illustrates the question.
  let seed = 7; const next = () => { seed = (16807 * seed) % 2147483647; return 0.04 + 0.92 * seed / 2147483647; }, square = [[0.36, 0.6], ...Array.from({length: 60}, () => [next(), next()])];
  const steps = [
    {name: 'Predict', caption: `${points} random points in a cube. How near is the nearest compared with the farthest?`},
    {name: `${dims[0]} dimensions`, caption: `In ${dims[0]} dimensions the nearest point is only a third as far as the farthest.`},
    {name: `${dims[1]} dimensions`, caption: `In ${dims[1]} dimensions it is already ${show(ratio(dims[1]))} of the farthest distance.`},
    {name: `${dims[2]} dimensions`, caption: `In ${dims[2]} dimensions, the pixels of a small image, it is ${show(ratio(dims[2]))}.`},
    {name: 'Takeaway', caption: 'In high dimensions all points are almost equally far away. “Nearest” says little.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 338], font: 16, x: [142, 560], rows: [74, 66], ratio: 640, tall: 34, name: true, square: [150, 34, 280], legend: [470, 150], pair: [0, 36]},
      narrow: {viewBox: [330, 400], font: 13.5, x: [10, 252], rows: [88, 78], ratio: 300, tall: 28, name: false, square: [35, 34, 260], legend: [35, 330], pair: [130, 0]}
    },
    lit: {'dn-narrow': [2, 3, 4]},
    state: (step, f) => ({rows: step === 0 ? 0 : step === 4 ? 3 + span(f, 0.1, 0.5) : step - 1 + span(f, 0.05, 0.6)}),
    publish: s => { const n = Math.floor(s.rows + 1e-9); return {dimension: n ? dims[n - 1] : 'none', ratio: n ? Number(ratio(dims[n - 1]).toFixed(6)) : 'none'}; },
    label: s => { const n = Math.floor(s.rows + 1e-9); return n ? `Bands from the nearest to the farthest point: ${dims.slice(0, n).map(d => `${d} dimensions, ratio ${show(ratio(d))}`).join('; ')}.` : 'Points in a square, with the nearest and the farthest one from a marked point.'; },
    picture(s, m, pen, step) {
      const [x0, x1] = m.x, [first, gap] = m.rows, top = 1 + wide_(dims[0]), X = v => x0 + v / top * (x1 - x0), wide = m.viewBox[0] > 600, base = first + (dims.length - 1) * gap + m.tall / 2 + (wide ? 16 : 14);
      if (step === 0) {
        // The question on a flat square first: one point, its nearest and its farthest neighbor.
        const [bx, by, side] = m.square, at = ([u, v]) => [bx + u * side, by + v * side], self = square[0], far = p => Math.hypot(p[0] - self[0], p[1] - self[1]), others = square.slice(1).sort((p, q) => far(p) - far(q)), near = others[0], away = others[others.length - 1];
        pen.rect(bx, by, side, side, 'dn-square'); pen.line(...at(self), ...at(away), 'dn-far'); pen.line(...at(self), ...at(near), 'dn-near'); others.forEach(p => pen.circle(...at(p), 4, 'dn-dot'));
        pen.circle(...at(self), 8, 'dn-self', {'data-mark': 'self'}); pen.circle(...at(near), 7, 'dn-ring', {'data-mark': 'near'}); pen.circle(...at(away), 7, 'dn-ring is-far', {'data-mark': 'far'});
        const [tx, ty] = m.legend; pen.line(tx, ty - 5, tx + 30, ty - 5, 'dn-near'); pen.text(tx + 40, ty, 'nearest', 'm-pred m-strong', {anchor: 'start'}); pen.line(tx + m.pair[0], ty + m.pair[1] - 5, tx + m.pair[0] + 30, ty + m.pair[1] - 5, 'dn-far'); pen.text(tx + m.pair[0] + 40, ty + m.pair[1], 'farthest', 'm-loss m-strong', {anchor: 'start'}); pen.text(bx + side / 2, by - 12, 'in 2 dimensions', 'm-strong');
        return;
      }
      pen.arrow(x0, base, x1 + 12, base, 'dn-axis', {head: 10}); pen.text(x0, base + 23, 'the point itself', 'm-note', {anchor: 'start'}); pen.text(x1 + 10, base + 23, 'distance from it', 'm-note', {anchor: 'end'}); pen.circle(x0, base, 6, 'dn-self');
      if (s.rows) { pen.text(m.ratio, first - m.tall / 2 - (wide ? 34 : 52), wide ? 'nearest ÷ farthest' : 'nearest', 'm-strong', {size: wide ? 14 : 12.5}); if (!wide) pen.text(m.ratio, first - m.tall / 2 - 36, '÷ farthest', 'm-strong', {size: 12.5}); }
      dims.forEach((d, i) => {
        const grow = Math.max(0, Math.min(1, s.rows - i)); if (grow <= 0) return;
        const y = first + i * gap, half = wide_(d), before = i ? wide_(dims[i - 1]) : half, now = before + (half - before) * grow, last = i === Math.ceil(s.rows - 1e-9) - 1;
        pen.text(m.name ? 0 : x0, m.name ? y - 3 : y - m.tall / 2 - 7, m.name ? String(d) : `${d} dimensions`, last ? 'm-strong' : 'm-note', {anchor: 'start', size: m.name ? 18 : 13.5}); if (m.name) pen.text(0, y + 16, 'dimensions', last ? 'm-strong' : 'm-note', {anchor: 'start', size: 14});
        pen.line(x0, y, X(1 + now), y, 'dn-thread'); pen.rect(X(1 - now), y - m.tall / 2, X(1 + now) - X(1 - now), m.tall, last ? 'dn-band is-now' : 'dn-band', {rx: 3, 'data-mark': `band-${d}`});
        if (i === 0 && grow === 1) { const ty = y - m.tall / 2 - 8; if (wide) { pen.text(X(1 - now), ty, 'nearest', 'm-strong'); pen.text(X(1 + now), ty, 'farthest', 'm-strong'); } else { pen.text(X(1 - now) + 44, ty, 'nearest', 'm-strong', {anchor: 'start'}); pen.text(X(1 + now), ty, 'farthest', 'm-strong', {anchor: 'end'}); } }
        if (grow === 1) pen.text(m.ratio, y + 7, show(ratio(d)), last ? 'm-pred m-strong' : 'm-pred', {size: wide ? 21 : 17, value: `ratio-${d}`});
      });
    }
  };
});
