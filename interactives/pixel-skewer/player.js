// A 1 x 1 convolution: one linear layer across channels, run at every pixel.
//
// The tracked object is one pixel's column of 16 channel values. It leaves the stack, passes
// through one small network drawn with all of its connections, and lands at the same pixel of
// the output. A second pixel uses the same connections, and then every pixel does. The two
// columns, the weights and the biases are the panel's declared toy, computed as ReLU(Wx + b).
window.BookScene('pixel-skewer-excerpt', ({root, numbers, span, clamp01}) => {
  const [depth] = numbers('channels'), [size] = numbers('size'), [out] = numbers('out');
  const flat = numbers('weights'), bias = numbers('bias'), place = numbers('pixels');
  const pixels = [{row: place[0], col: place[1], x: numbers('columnA')}, {row: place[2], col: place[3], x: numbers('columnB')}];
  pixels.forEach(p => { p.y = Array.from({length: out}, (_, i) => Math.max(0, p.x.reduce((sum, v, j) => sum + flat[i * depth + j] * v, bias[i]))); });
  const most = {x: Math.max(...pixels.flatMap(p => p.x)), y: Math.max(...pixels.flatMap(p => p.y))};
  const bill = depth * out + out;
  const steps = [
    {name: 'Predict', caption: 'A 1 × 1 kernel sees one pixel at a time. Can it do anything useful?'},
    {name: 'Column', caption: `One pixel is ${depth} numbers deep. Pull that column out.`},
    {name: 'Mix', caption: `One linear layer mixes the ${depth} values into ${out} new ones.`},
    {name: 'Second pixel', caption: 'Another pixel goes through the same layer, with the same weights.'},
    {name: 'Sweep', caption: `Run it at all ${size * size} pixels. There are still only ${bill} parameters.`},
    {name: 'Takeaway', caption: 'A 1 × 1 convolution is one linear layer across channels, shared by every pixel.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 316], font: 15, side: 140, input: [20, 92], output: [533, 92], cell: 15, colIn: [262, 46], colOut: [436, 46], heads: [30, 30]},
      narrow: {viewBox: [330, 478], font: 13.5, side: 100, input: [8, 62], output: [196, 62], cell: 13, colIn: [70, 244], colOut: [240, 244], heads: [234, 234]}
    },
    lit: {'sk-mixing': [2, 3], 'sk-everywhere': [4, 5]},
    state(step, f) {
      return {
        which: step === 3 ? 1 : 0,
        pull: step === 0 ? 0 : step === 1 || step === 3 ? span(f, 0.05, step === 1 ? 0.6 : 0.3) : 1,
        mix: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.45) : step === 3 ? span(f, 0.35, 0.6) : 1,
        land: step < 2 ? 0 : step === 2 ? span(f, 0.55, 0.85) : step === 3 ? span(f, 0.65, 0.9) : 1,
        sweep: step < 4 ? 0 : step === 4 ? clamp01((f - 0.05) / 0.8) : 1
      };
    },
    publish: s => ({pixel: s.which, outputs: JSON.stringify(pixels[s.which].y), swept: Math.floor(size * size * s.sweep + 1e-9), weights: bill}),
    label: s => `A ${size} by ${size} map with ${depth} channels.` + (s.pull === 1 ? ` One pixel’s ${depth} values stand in a column.` : '')
      + (s.mix === 1 ? ` A linear layer turns them into ${out} values.` : '') + (s.sweep === 1 ? ` All ${size * size} pixels have been through the same ${bill} parameters.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, unit = m.side / size, p = pixels[s.which];
      const stack = ([x, y], cls, name) => {
        for (let i = 4; i >= 0; i--) pen.rect(x + i * 6, y - i * 6, m.side, m.side, `sk-sheet ${cls}`, {rx: 3});
        // On a phone the names stand above the stacks, clear of the lines that lead down from the pixel.
        pen.text(x + m.side / 2 + (wide ? 8 : 12), wide ? y + m.side + 22 : y - 47, name, 'm-strong', {});
        pen.text(x + m.side / 2 + (wide ? 8 : 12), wide ? y + m.side + 41 : y - 31, wide ? `${size} × ${size} pixels, ${depth} deep` : `${size} × ${size}, ${depth} deep`, 'm-note', {size: wide ? 13.5 : 13});
      };
      stack(m.input, 'is-in', 'input'); stack(m.output, 'is-out', 'output');
      const spot = ([x, y], q) => [x + q.col * unit, y + q.row * unit];
      if (s.sweep > 0) {
        // Everything already visited, row by row.
        const done = Math.floor(size * size * s.sweep + 1e-9), rows = Math.floor(done / size), rest = done % size, [x, y] = m.output;
        if (rows) pen.rect(x, y, m.side, rows * unit, 'sk-done');
        if (rest) pen.rect(x, y + rows * unit, rest * unit, unit, 'sk-done');
        if (s.sweep < 1) { const q = {row: rows, col: rest}; for (const o of [m.input, m.output]) { const [a, b] = spot(o, q); pen.rect(a - 2, b - 2, unit + 4, unit + 4, 'sk-pixel'); } }
      }
      const column = ([x, y], list, max, cls, mark, share = 1, from = null) => list.forEach((v, i) => {
        const tx = x, ty = y + i * m.cell, fx = from ? from[0] : tx, fy = from ? from[1] : ty;
        pen.rect(fx + (tx - fx) * share, fy + (ty - fy) * share, m.cell * 1.5, m.cell - 1.5, cls, {'fill-opacity': 0.08 + 0.92 * v / max, 'data-mark': `${mark}-${i}`, 'data-amount': v});
      });
      const drawPixel = (q, origin, cls = 'sk-pixel') => { const [x, y] = spot(origin, q); pen.rect(x - 3, y - 3, unit + 6, unit + 6, cls, {rx: 1.5}); };
      const busy = s.sweep > 0 && s.sweep < 1;
      if (!busy) drawPixel(p, m.input);
      if (step === 3 && s.land > 0) drawPixel(pixels[0], m.output, 'sk-pixel is-old');
      if (s.pull > 0) {
        const [px, py] = spot(m.input, p), [cx, cy] = m.colIn, w = m.cell * 1.5, tall = depth * m.cell;
        if (s.pull === 1 && !busy) { if (wide) { pen.line(px + unit, py, cx, cy, 'sk-guide'); pen.line(px + unit, py + unit, cx, cy + tall, 'sk-guide'); } else { pen.line(px, py + unit, cx, cy, 'sk-guide'); pen.line(px + unit, py + unit, cx + w, cy, 'sk-guide'); } }
        if (s.mix > 0) for (let i = 0; i < out; i++) for (let j = 0; j < depth; j++) {
          const v = flat[i * depth + j]; if (v === 0) continue;
          const x1 = cx + w, y1 = cy + (j + 0.5) * m.cell, x2 = m.colOut[0], y2 = m.colOut[1] + (i + 0.5) * m.cell;
          pen.line(x1, y1, x1 + (x2 - x1) * s.mix, y1 + (y2 - y1) * s.mix, 'sk-wire', {'stroke-width': 0.4 + Math.abs(v), opacity: 0.28});
        }
        column(m.colIn, p.x, most.x, 'sk-in', 'in', s.pull, [px, py]);
        if (s.pull === 1) pen.text(cx + w / 2, m.heads[0], `${depth} values`, 'm-input m-strong', {size: 14});
      }
      if (s.mix === 1) {
        const [cx, cy] = m.colOut, w = m.cell * 1.5, tall = out * m.cell;
        column(m.colOut, p.y, most.y, 'sk-out-cell', 'out');
        pen.text(cx + w / 2, m.heads[1], `${out} new`, 'm-pred m-strong', {size: 14});
        if (s.land > 0 && !busy) {
          const [px, py] = spot(m.output, p);
          if (s.land === 1) { if (wide) { pen.line(cx + w, cy, px, py, 'sk-guide'); pen.line(cx + w, cy + tall, px, py + unit, 'sk-guide'); } else { pen.line(cx, cy, px, py + unit, 'sk-guide'); pen.line(cx + w, cy, px + unit, py + unit, 'sk-guide'); } drawPixel(p, m.output); }
          else { const x = cx + w / 2, y = wide ? cy + tall / 2 : cy; pen.rect(x + (px - x) * s.land - 4, y + (py - y) * s.land - 4, 9, 9, 'sk-pixel', {rx: 1.5}); }
        }
      }
      if (step >= 4) pen.text(wide ? 356 : 165, wide ? 311 : 470, `${bill} parameters in all`, 'm-param m-strong', {value: 'bill'});
      else if (step >= 2 && s.mix === 1) pen.text(wide ? 356 : 165, wide ? 311 : 470, `${depth} × ${out} weights + ${out} biases = ${bill}`, 'm-param', {size: wide ? 14 : 12.5, value: 'bill'});
    }
  };
});
