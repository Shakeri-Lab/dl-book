// The roofline: a program is as fast as the lower of two limits, memory or chip.
//
// On the left a belt carries bytes from the memory to the chip, and two bars show how busy each is;
// it stands alone until a program runs.
// On the right the same program is a point under two roofs. The tracked object is this point. The
// machine is the appendix's invented one, with 100 TFLOP/s and 2 TB/s; everything else is computed.
window.BookScene('two-roofs-excerpt', ({numbers, span, clamp01, num}) => {
  const [peak] = numbers('peak'), [width] = numbers('bandwidth'), [usual] = numbers('reuse'), [beyond] = numbers('beyond'), ridge = peak / width, speed = i => Math.min(peak, width * i), chip = i => speed(i) / peak, memory = i => speed(i) / i / width, whole = v => `${Math.round(100 * v)}%`, short = v => String(Number(v.toPrecision(2))), L = v => Math.log10(v);
  const steps = [
    {name: 'Predict', caption: `This chip can do ${peak} trillion operations a second. Does every program run that fast?`},
    {name: 'Belt', caption: `The numbers have to arrive first. Memory delivers ${width} trillion bytes a second.`},
    {name: 'Chip waits', caption: `With ${usual} operations for every byte, only ${speed(usual)} trillion a second are possible. The chip waits.`},
    {name: 'Reuse', caption: 'Use every byte more often, and the speed climbs along the slope.'},
    {name: 'Memory waits', caption: `From ${ridge} operations per byte on, the chip is the limit. Now the memory waits.`},
    {name: 'Takeaway', caption: 'The lower roof decides. Find out which one it is before making a program faster.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 324], font: 16, memory: [12, 62, 72, 92], chip: [232, 62, 92, 92], belt: 120, bars: [12, 214, 312, 54], plot: [404, 700, 34, 268], alone: [188, 40]},
      narrow: {viewBox: [330, 414], font: 13.5, memory: [6, 28, 62, 66], chip: [244, 28, 80, 66], belt: 72, bars: [6, 124, 318, 38], plot: [42, 322, 214, 372], alone: [0, 120]}
    },
    lit: {'tr-memory': [1, 2, 3], 'tr-chip': [4]},
    // The belt runs while a step plays; its speed on the screen is only a drawing.
    state: (step, f) => ({e: step < 3 ? L(usual) : step === 3 ? L(usual) + (L(ridge) - L(usual)) * span(f, 0.08, 0.7) : step === 4 ? L(ridge) + (L(beyond) - L(ridge)) * span(f, 0.08, 0.6) : L(beyond), run: step === 0 ? 0 : 6 * f, belt: step === 0 ? 0 : 1, slide: step < 2 ? 0 : step === 2 ? span(f, 0, 0.14) : 1, load: step < 2 || (step === 2 && f < 0.14) ? 0 : 1, asked: step === 0}),
    dial: {value: s => s.e, set: (s, e) => ({e, run: 0, belt: 1, slide: 1, load: 1, asked: false}), text: e => `${short(10 ** e)} per byte`},
    publish: s => ({exponent: num(s.e), reuse: 10 ** s.e, speed: speed(10 ** s.e), chip: chip(10 ** s.e), memory: memory(10 ** s.e)}),
    label: s => s.load ? `A program with ${short(10 ** s.e)} operations per byte runs at ${short(speed(10 ** s.e))} trillion operations a second. The chip is ${whole(chip(10 ** s.e))} busy and the memory ${whole(memory(10 ** s.e))}.` : 'A memory, a belt and a chip.',
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, i = 10 ** s.e, [dx, dy] = m.alone.map(v => v * (1 - s.slide)), [mx, my, mw, mh] = [m.memory[0] + dx, m.memory[1] + dy, m.memory[2], m.memory[3]], [cx, cy, cw, ch] = [m.chip[0] + dx, m.chip[1] + dy, m.chip[2], m.chip[3]], busy = s.load ? chip(i) : 0, feed = s.load ? memory(i) : 1;
      pen.rect(mx, my, mw, mh, 'tr-memory-box', {rx: 7}); pen.text(mx + mw / 2, my - 10, 'memory', 'm-input m-strong', {size: wide ? 17 : 14.5}); pen.text(mx + mw / 2, my + mh / 2 - 2, String(width), 'tr-on m-strong', {size: wide ? 24 : 20}); pen.text(mx + mw / 2, my + mh / 2 + 19, 'TB/s', 'tr-on', {size: wide ? 15 : 13.5});
      pen.rect(cx, cy, cw, ch, 'tr-chip-box', {rx: 7}); if (busy > 0) pen.rect(cx, cy + ch * (1 - busy), cw, ch * busy, 'tr-chip-fill', {rx: 7, 'data-mark': 'fill'}); pen.text(cx + cw / 2, cy - 10, 'chip', 'm-param m-strong', {size: wide ? 17 : 14.5}); pen.text(cx + cw / 2, cy + ch / 2 - 2, String(peak), 'm-strong', {size: wide ? 24 : 20}); pen.text(cx + cw / 2, cy + ch / 2 + 19, 'TFLOP/s', '', {size: wide ? 15 : 13.5});
      // Bytes on the belt: packed when the memory is the limit, sparse when it waits.
      const a = mx + mw + 4, b = cx - 4, y = m.belt + dy, gap = (wide ? 21 : 19) / Math.max(0.12, feed), size = wide ? 13 : 11; pen.line(a, y, b, y, 'tr-belt'); if (s.belt) { const shift = (s.run * 30) % gap; for (let x = a + shift - gap; x < b - size; x += gap) if (x >= a) pen.rect(x, y - size - 2, size, size, 'tr-byte', {rx: 2}); } else pen.text((a + b) / 2, y - 14, '?', 'm-strong', {size: 30});
      const [bx, by, long, pitch] = m.bars; if (s.load) [['memory busy', feed, 'is-memory', 'm-input', 'memory'], ['chip busy', busy, 'is-chip', 'm-param', 'chip']].forEach(([name, v, cls, tone, id], k) => { const yy = by + k * pitch; pen.text(bx, yy - 7, name, `${tone} m-strong`, {anchor: 'start', size: m.font}); pen.text(bx + long, yy - 7, whole(v), 'm-strong', {anchor: 'end', size: wide ? 18 : 15.5, value: `busy-${id}`}); pen.rect(bx, yy, long, wide ? 18 : 14, 'tr-track', {rx: 3}); pen.rect(bx, yy, long * v, wide ? 18 : 14, `tr-bar ${cls}`, {rx: 3, 'data-mark': `bar-${id}`}); });
      if (!s.load) return;
      const [x0, x1, y0, y1] = m.plot, X = v => x0 + (L(v) + 1) / 4 * (x1 - x0), Y = v => y1 - (L(v) + 1) / 3.35 * (y1 - y0), P = (v, w) => `${num(X(v))} ${num(Y(w))}`; pen.line(x0, y1, x1, y1, 'm-axis'); pen.line(x0, y0, x0, y1, 'm-axis'); for (const v of [0.1, 1, 10, 100]) { pen.text(X(v), y1 + (wide ? 20 : 17), String(v), 'm-note', {size: wide ? 15 : 13.5}); if (v >= 1) pen.text(x0 - 7, Y(v) + 5, String(v), 'm-note', {anchor: 'end', size: wide ? 15 : 13.5}); } pen.text(x1, y1 + (wide ? 42 : 36), 'operations per byte', 'm-note', {anchor: 'end', size: m.font}); pen.text(x0 - (wide ? 0 : 30), y0 - (wide ? 16 : 12), 'speed, TFLOP/s', 'm-pred m-strong', {anchor: 'start', size: m.font});
      pen.path(`M${P(0.1, width * 0.1)}L${P(ridge, peak)}`, 'tr-roof is-memory', {'data-mark': 'slope'}); pen.path(`M${P(ridge, peak)}L${P(1000, peak)}`, 'tr-roof is-chip', {'data-mark': 'flat'}); pen.text(X(1.1), Y(7), 'memory', 'm-input m-strong tr-halo', {anchor: 'end', size: m.font}); pen.text(x1, Y(peak) - 9, 'chip', 'm-param m-strong', {anchor: 'end', size: m.font});
      const px = X(i), py = Y(speed(i)); pen.line(px, y1, px, py, 'tr-drop'); pen.circle(px, py, wide ? 8 : 7, 'tr-point', {'data-mark': 'point'}); const side = i > 300 ? -1 : 1; pen.text(px + side * (wide ? 14 : 12), py + (wide ? 26 : 23), short(speed(i)), 'm-pred m-strong tr-halo', {anchor: side < 0 ? 'end' : 'start', size: wide ? 20 : 17, value: 'speed'});
    }
  };
});
