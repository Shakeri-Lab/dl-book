// The Sobel kernel compares left with right, so only vertical edges give a response.
//
// The tracked object is the 3 × 3 window on the image. The panel's data-* attributes hold the
// chapter's kernel, its bright rectangle and the crop shown; every response is computed here.
window.BookScene('sobel-split-excerpt', ({numbers, span}) => {
  const kernel = numbers('kernel'), [top, , left] = numbers('rect'), [level] = numbers('level'), [row0, col0, size] = numbers('crop'), flat = numbers('stops'), stops = [0, 1, 2].map(i => [flat[2 * i], flat[2 * i + 1]]);
  const pixel = (r, c) => r + row0 >= top && c + col0 >= left ? level : 0, along = numbers('along'), step1 = (r, c, i) => pixel(r - 1 + i, c + 1) - pixel(r - 1 + i, c - 1);
  const response = (r, c) => kernel.reduce((sum, k, i) => sum + k * pixel(r - 1 + Math.floor(i / 3), c - 1 + i % 3), 0), show = v => String(Number(v.toFixed(1)));
  const steps = [
    {name: 'Predict', caption: 'A bright square has a left and a top edge. Which one does this kernel see?'},
    {name: 'Inside', caption: 'Inside the square, left and right are equally bright. Right minus left is 0.'},
    {name: 'Left edge', caption: `On the left edge every row jumps from dark to bright. The response is ${show(response(...stops[1]))}.`},
    {name: 'Top edge', caption: 'On the top edge each row is even from left to right. The response is 0.'},
    {name: 'Takeaway', caption: 'The kernel compares left with right, so only vertical edges light up.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, grid: [16, 34, 34], table: [350, 92, 48], map: [410, 58, 34]},
      narrow: {viewBox: [330, 500], font: 13.5, grid: [41, 28, 31], table: [8, 336, 36], map: [71, 306, 31]}
    },
    lit: {'sb-row': [1, 2, 3], 'sb-column': [2]},
    state: (step, f) => { const go = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t); const t = span(f, 0.05, 0.4); return {at: step <= 1 ? stops[0] : step === 2 ? go(stops[0], stops[1], t) : step === 3 ? go(stops[1], stops[2], t) : stops[2], rest: step <= 1 || step === 4 || t === 1, map: step === 4 ? 1 : 0, table: step === 0 || step === 4 ? 0 : 1}; },
    publish: s => ({at: s.at.map(v => v.toFixed(3)).join(' '), response: s.rest ? show(response(...s.at)) : 'moving'}),
    label: (s, step) => step === 4 ? 'The image and the map of all responses. Only the left edge is marked.' : `The window ${['inside the square', 'inside the square', 'on the left edge', 'on the top edge'][step]}.` + (step && s.rest ? ` The response is ${show(response(...s.at))}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [gx, gy, cell] = m.grid, [r, c] = s.at;
      pen.text(gx, gy - 12, 'image', 'm-input m-strong', {anchor: 'start'});
      for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) pen.rect(gx + j * cell, gy + i * cell, cell, cell, pixel(i, j) ? 'sb-cell is-bright' : 'sb-cell');
      if (step < 4) {
        const x = gx + (c - 1) * cell, y = gy + (r - 1) * cell;
        kernel.forEach((k, i) => { const cx = x + (i % 3 + 0.5) * cell, cy = y + (Math.floor(i / 3) + 0.5) * cell; pen.circle(cx, cy, cell * 0.41, k < 0 ? 'sb-key is-minus' : k > 0 ? 'sb-key is-plus' : 'sb-key'); pen.text(cx, cy + 5, String(k).replace('-', '−'), k ? 'sb-on m-strong' : 'm-note', {size: wide ? 16 : 14}); });
        pen.rect(x, y, 3 * cell, 3 * cell, 'sb-window', {'data-mark': 'window'});
      }
      if (s.table) {
        const [tx, ty, gap] = m.table, columns = wide ? [tx + 74, tx + 196, tx + 300] : [tx + 76, tx + 186, tx + 296];
        pen.text(columns[0], ty - gap + 6, 'right − left', 'm-strong'); pen.text(columns[1], ty - gap + 6, 'times', 'm-strong'); pen.text(columns[2], ty - gap + 6, 'result', 'm-strong', {anchor: 'end'});
        if (s.rest) {
          along.forEach((w, i) => { const y = ty + i * gap, d = step1(r, c, i); pen.text(columns[0], y, `${show(pixel(r - 1 + i, c + 1))} − ${show(pixel(r - 1 + i, c - 1))}`, 'm-input', {value: `row-${i}`}); pen.text(columns[1], y, `× ${w}`, 'm-note'); pen.text(columns[2], y, show(d * w), d ? 'm-strong' : '', {anchor: 'end', value: `part-${i}`}); });
          const y = ty + 3 * gap; pen.line(tx + 14, y - gap * 0.62, columns[2], y - gap * 0.62, 'm-axis'); pen.text(tx + 14, y + 4, 'response', 'm-pred m-strong', {anchor: 'start'}); pen.text(columns[2], y + 5, show(response(r, c)), 'm-pred m-strong', {anchor: 'end', size: wide ? 24 : 20, value: 'response'});
        }
      }
      if (s.map) {
        const [mx, my, k] = m.map; pen.text(mx, my - 12, 'response at every position', 'm-pred m-strong', {anchor: 'start'});
        for (let i = 1; i < size - 1; i++) for (let j = 1; j < size - 1; j++) { const v = response(i, j); pen.rect(mx + (j - 1) * k, my + (i - 1) * k, k, k, 'sb-out', {'data-mark': `out-${i}-${j}`, 'data-response': show(v)}); if (v) pen.rect(mx + (j - 1) * k, my + (i - 1) * k, k, k, 'sb-lit', {opacity: v / (4 * level)}); pen.text(mx + (j - 0.5) * k, my + (i - 0.5) * k + 5, show(v), v / (4 * level) > 0.6 ? 'sb-on m-strong' : v ? 'm-strong' : 'm-note', {size: 13, value: `map-${i}-${j}`}); }
      }
    }
  };
});
