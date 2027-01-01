// Translation equivariance: shift, then filter, or filter, then shift. Both ways meet.
//
// Four small pictures stand in a square: the picture and its map above, the shifted picture and
// its map below. The tracked object is the map. It drops down with the same shift and lands on the
// one below. The shirt and its gray wall are made up; the kernel is the chapter's vertical Sobel
// kernel, and both ways are computed pixel by pixel.
window.BookScene('either-order-excerpt', ({root, numbers, span, clamp01}) => {
  const image = root.dataset.image.split(' ').map(row => [...row].map(c => c === '#' ? 1 : null)), [wall] = numbers('wall'), kernel = numbers('kernel'), [usual] = numbers('shift'), R = image.length, C = image[0].length, scene = image.map(row => row.map(v => v ?? wall));
  // The shift fills what comes in from outside with zeros, as the chapter's code does.
  const slide = (grid, s) => grid.map(row => row.map((_, c) => c < s ? 0 : row[c - s])), filter = grid => Array.from({length: R - 2}, (_, r) => Array.from({length: C - 2}, (_, c) => kernel.reduce((sum, k, i) => sum + k * grid[r + Math.floor(i / 3)][c + i % 3], 0)));
  const map = filter(scene), most = Math.max(...map.flat().map(Math.abs)), below = s => filter(slide(scene, s)), differ = s => { const a = below(s), b = slide(map, s); return a.map((row, r) => row.map((v, c) => Math.abs(v - b[r][c]) > 1e-9)); };
  const steps = [
    {name: 'Predict', caption: 'Shift a picture, then filter it. Or filter first, then shift. Do the results agree?'},
    {name: 'First way', caption: `First way: shift the shirt by ${usual} pixels, then slide the kernel over it.`},
    {name: 'Second way', caption: 'Second way: slide the kernel over the shirt where it stands.'},
    {name: 'Land', caption: `Now shift this map by ${usual} pixels as well. It lands exactly on the first one.`},
    {name: 'Border', caption: 'Only this strip can differ. The shift has filled it with zeros.'},
    {name: 'Takeaway', caption: 'The kernel is the same everywhere, so when the picture moves, its map moves along.'}
  ];
  return {
    steps, shown: 3,
    modes: {
      wide: {viewBox: [713, 350], font: 16, cell: 15, left: 12, right: 461, rows: [30, 211]},
      narrow: {viewBox: [330, 278], font: 13.5, cell: 8.5, left: 4, right: 190, rows: [28, 172]}
    },
    lit: {'eo-both': [3]},
    state: (step, f) => ({shift: usual, moved: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.35) : 1, low: step === 0 ? 0 : step === 1 ? clamp01((f - 0.42) / 0.5) : 1, high: step < 2 ? 0 : step === 2 ? clamp01((f - 0.08) / 0.7) : 1, drop: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.65) : 1, strip: step === 4 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.shift, set: (s, shift) => ({shift: Math.round(shift), moved: 1, low: 1, high: 1, drop: 1, strip: 1, asked: false}), text: v => `${Math.round(v)} ${Math.round(v) === 1 ? 'pixel' : 'pixels'}`},
    publish: s => ({shift: s.shift, differ: s.drop === 1 ? differ(s.shift).flat().filter(Boolean).length : 'none'}),
    label: s => `A shirt on a gray wall.` + (s.low === 1 ? ` Shifted by ${s.shift} pixels and then filtered, it gives a map of its left and right edges.` : '') + (s.drop === 1 ? ` The map of the first picture, shifted by ${s.shift} pixels, is the same away from the left border.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, k = m.cell, W = C * k, H = R * k, [y0, y1] = m.rows, size = m.font;
      const frame = (x, y, cls = 'eo-frame') => pen.rect(x, y, W, H, cls, {rx: 2});
      const picture = (x, y, grid, zeros, id) => { grid.forEach((row, r) => row.forEach((v, c) => pen.rect(x + c * k, y + r * k, k, k, c < zeros ? 'eo-zero' : v === 1 ? 'eo-shirt' : 'eo-wall', {'data-mark': `${id}-${r}-${c}`}))); frame(x, y); };
      // A map has no value on the outermost ring, so it stands one cell inside its frame.
      const field = (x, y, grid, seen, id, opacity = 1) => grid.forEach((row, r) => row.forEach((v, c) => { if (c < seen && Math.abs(v) > 1e-9) pen.rect(x + (c + 1) * k, y + (r + 1) * k, k, k, v > 0 ? 'eo-up' : 'eo-down', {'fill-opacity': (0.12 + 0.88 * Math.abs(v) / most) * opacity, 'data-mark': `${id}-${r}-${c}`}); }));
      const title = (x, y, text, cls = '') => pen.text(x, y - 9, text, `m-strong ${cls}`, {anchor: 'start', size}), arrow = (x1, y1, x2, y2, on) => pen.arrow(x1, y1, x2, y2, on ? 'eo-arrow is-on' : 'eo-arrow', {head: wide ? 13 : 10}), window3 = (x, y, p) => { if (p > 0 && p < 1) pen.rect(x + p * (C - 3) * k, y - 2, 3 * k, H + 4, 'eo-window', {rx: 3, 'data-mark': 'window'}); };
      title(m.left, y0, 'picture', 'm-input'); picture(m.left, y0, scene, 0, 'top'); window3(m.left, y0, s.high);
      const mid = (m.left + W + m.right) / 2, side = (y, on) => { pen.text(mid, y + H / 2 - 12, 'filter', on ? 'm-param m-strong' : 'm-note', {size}); arrow(m.left + W + (wide ? 14 : 7), y + H / 2, m.right - (wide ? 14 : 7), y + H / 2, on); };
      title(m.right, y0, 'its map', 'm-pred'); if (s.high > 0) field(m.right, y0, map, Math.ceil(s.high * (C - 2) - 1e-9), 'high'); frame(m.right, y0, s.high > 0 ? 'eo-frame' : 'eo-frame is-open'); side(y0, s.high > 0);
      // Down: the same shift on both sides of the square.
      const down = (x, on, text, id) => { const ax = x + W * (wide ? 0.66 : 0.5); arrow(ax, y0 + H + 7, ax, y1 - (wide ? 6 : 8), on); pen.text(ax + 12, (y0 + H + y1) / 2 + 5, text, on ? 'm-param m-strong' : 'm-note', {anchor: 'start', size, value: id}); };
      down(m.left, s.moved > 0, `shift ${s.shift}`, 'shift-picture'); down(m.right, s.drop > 0, `shift ${s.shift}`, 'shift-map');
      if (s.moved > 0) { const now = s.moved * s.shift, whole = Math.round(now); picture(m.left, y1, slide(scene, whole), whole, 'low'); window3(m.left, y1, s.low); } else frame(m.left, y1, 'eo-frame is-open'); side(y1, s.low > 0);
      if (s.low > 0) field(m.right, y1, below(s.shift), Math.ceil(s.low * (C - 2) - 1e-9), 'both'); frame(m.right, y1, s.low > 0 ? 'eo-frame' : 'eo-frame is-open'); if (s.asked) pen.text(m.right + W / 2, y1 + H / 2 + 11, '?', 'm-strong', {size: 32});
      if (s.drop > 0 && s.drop < 1) { const x = m.right + s.drop * s.shift * k, y = y0 + (y1 - y0) * s.drop; field(x, y, map, C, 'copy'); pen.rect(x, y, W - s.drop * s.shift * k, H, 'eo-frame is-copy', {rx: 2, 'data-mark': 'copy'}); }
      if (s.drop === 1) { const x = m.right + (s.shift + 1) * k; pen.rect(x, y1 + k, W - (s.shift + 2) * k, H - 2 * k, 'eo-equal', {rx: 3, 'data-mark': 'equal'}); const cx = m.right + W - k, cy = y1 + k, z = wide ? 1 : 0.8; pen.circle(cx, cy, 12 * z, 'eo-check', {'data-mark': 'agree'}); pen.path(`M${cx - 5.5 * z} ${cy + 0.5 * z}l${4 * z} ${4.5 * z}l${7 * z} ${-9 * z}`, 'eo-tick'); }
      if (s.strip && s.shift > 0) for (const x of [m.left, m.right]) pen.rect(x + 1, y1 + 1, (s.shift + (x === m.right ? 1 : 0)) * k - 2, H - 2, 'eo-strip', {rx: 2, 'data-mark': x === m.right ? 'strip' : 'filled'});
      pen.text(m.left, y1 - 9, wide ? 'shifted picture' : '', 'm-strong m-input', {anchor: 'start', size}); pen.text(m.right, y1 - 9, wide ? 'its map' : '', 'm-strong m-pred', {anchor: 'start', size});
    }
  };
});
