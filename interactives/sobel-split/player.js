// The Sobel kernel compares left with right, so only vertical edges give a response.
//
// The tracked object is the 3 × 3 window on the image. Beside it stand the pixels of its left and
// its right column, and between them the difference as a bar for every row. The panel's data-*
// attributes hold the chapter's kernel, its bright rectangle and the crop shown; every response is
// computed here.
window.BookScene('sobel-split-excerpt', ({numbers, span}) => {
  const kernel = numbers('kernel'), [top, , left] = numbers('rect'), [level] = numbers('level'), [row0, col0, size] = numbers('crop'), flat = numbers('stops'), stops = [0, 1, 2].map(i => [flat[2 * i], flat[2 * i + 1]]);
  const pixel = (r, c) => r + row0 >= top && c + col0 >= left ? level : 0, along = numbers('along'), jump = (r, c, i) => pixel(r - 1 + i, c + 1) - pixel(r - 1 + i, c - 1);
  const response = (r, c) => kernel.reduce((sum, k, i) => sum + k * pixel(r - 1 + Math.floor(i / 3), c - 1 + i % 3), 0), show = v => String(Number(v.toFixed(1))), most = show(response(...stops[1]));
  const steps = [
    {name: 'Predict', caption: 'A bright square has a left and a top edge. Which one does this kernel see?'},
    {name: 'Inside', caption: 'Inside the square, left and right are equally bright. Right minus left is 0.'},
    {name: 'Left edge', caption: `On the left edge every row jumps from dark to bright. The response is ${most}.`},
    {name: 'Top edge', caption: 'On the top edge each row is even from left to right. The response is 0.'},
    {name: 'Takeaway', caption: 'The kernel compares left with right, so only vertical edges light up.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 324], font: 16, grid: [16, 34, 34], pair: [350, 74, 50, 418], bars: [500, 96], map: [410, 58, 34]},
      narrow: {viewBox: [330, 522], font: 13.5, grid: [41, 28, 31], pair: [10, 338, 40, 64], bars: [132, 92], map: [71, 306, 31]}
    },
    lit: {'sb-row': [1, 2, 3], 'sb-column': [2]},
    state: (step, f) => { const go = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t); const t = span(f, 0.05, 0.4), rest = step <= 1 || step === 4 || t === 1; return {at: step <= 1 ? stops[0] : step === 2 ? go(stops[0], stops[1], t) : step === 3 ? go(stops[1], stops[2], t) : stops[2], rest, map: step === 4 ? 1 : 0, pair: step === 0 || step === 4 ? 0 : 1, bar: rest ? step === 1 ? 1 : span(f, 0.45, 0.7) : 0}; },
    publish: s => ({at: s.at.map(v => v.toFixed(3)).join(' '), response: s.rest ? show(response(...s.at)) : 'moving'}),
    label: (s, step) => step === 4 ? 'The image and the map of all responses. Only the left edge is marked.' : `The window ${['inside the square', 'inside the square', 'on the left edge', 'on the top edge'][step]}.` + (step && s.rest ? ` The response is ${show(response(...s.at))}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [gx, gy, cell] = m.grid, [r, c] = s.at;
      pen.text(gx, gy - 12, 'image', 'm-input m-strong', {anchor: 'start'});
      for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) pen.rect(gx + j * cell, gy + i * cell, cell, cell, pixel(i, j) ? 'sb-cell is-bright' : 'sb-cell');
      if (step < 4) {
        const x = gx + (c - 1) * cell, y = gy + (r - 1) * cell;
        kernel.forEach((k, i) => { if (!k) return; const cx = x + (i % 3 + 0.5) * cell, cy = y + (Math.floor(i / 3) + 0.5) * cell; pen.circle(cx, cy, cell * 0.41, k < 0 ? 'sb-key is-minus' : 'sb-key is-plus'); pen.text(cx, cy + 5, String(k).replace('-', '−'), 'sb-on m-strong', {size: wide ? 16 : 14}); });
        pen.rect(x, y, 3 * cell, 3 * cell, 'sb-window', {'data-mark': 'window'});
      }
      if (s.pair) {
        // The window's left and right pixels, enlarged; the bar of a row is right minus left, times its weight.
        const [px, py, h, qx] = m.pair, [bx, unit] = m.bars, w = wide ? 58 : 44; pen.text(px + w / 2, py - 12, 'left', 'sb-minus-text m-strong'); pen.text(qx + w / 2, py - 12, 'right', 'm-input m-strong'); pen.text(bx, py - 12, 'right − left', 'm-pred m-strong', {anchor: 'start'});
        if (s.rest) along.forEach((weight, i) => {
          const y = py + i * h, d = jump(r, c, i), long = d * weight * unit; for (const [at, side] of [[px, -1], [qx, 1]]) pen.rect(at, y, w, h, pixel(r - 1 + i, c + side) ? 'sb-cell is-bright' : 'sb-cell', {'data-mark': `side-${side < 0 ? 'left' : 'right'}-${i}`, 'data-pixel': pixel(r - 1 + i, c + side)});
          pen.line(bx, y + 6, bx, y + h - 6, 'm-axis'); if (d) pen.rect(bx, y + 9, long * s.bar, h - 18, 'sb-bar', {rx: 2, 'data-mark': `part-${i}`, 'data-part': show(d * weight)}); if (s.bar === 1) pen.text(d ? bx + long - 9 : bx + 10, y + h / 2 + 6, d ? weight > 1 ? `${weight} × ${show(d)}` : show(d) : '0', d ? 'sb-on m-strong' : 'm-note', {anchor: d ? 'end' : 'start', size: wide ? 17 : 14.5, value: `part-${i}`});
        });
        pen.rect(px, py, w, 3 * h, 'sb-side is-minus'); pen.rect(qx, py, w, 3 * h, 'sb-side is-plus');
        if (s.rest && s.bar === 1) { const y = py + 3 * h + (wide ? 42 : 34); pen.text(px, y, 'response', 'm-pred m-strong', {anchor: 'start', size: wide ? 19 : 16}); pen.text(bx, y + 2, show(response(r, c)), 'm-pred m-strong', {anchor: 'start', size: wide ? 30 : 25, value: 'response'}); }
      }
      if (s.map) {
        const [mx, my, k] = m.map; pen.text(mx, my - 12, 'response at every position', 'm-pred m-strong', {anchor: 'start'});
        for (let i = 1; i < size - 1; i++) for (let j = 1; j < size - 1; j++) { const v = response(i, j); pen.rect(mx + (j - 1) * k, my + (i - 1) * k, k, k, 'sb-out', {'data-mark': `out-${i}-${j}`, 'data-response': show(v)}); if (v) pen.rect(mx + (j - 1) * k, my + (i - 1) * k, k, k, 'sb-lit', {opacity: v / (4 * level)}); }
        const y = my + (size - 2) * k + (wide ? 24 : 21); pen.text(mx, y, `white: 0, darkest: ${most}`, 'm-note', {anchor: 'start', value: 'key'});
      }
    }
  };
});
