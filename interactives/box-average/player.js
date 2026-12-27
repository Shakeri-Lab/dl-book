// A sliding average: nine neighbors in, one smooth value out.
//
// The tracked object is the window on the noisy signal. The panel's data-* attributes hold
// the chapter's 300 samples and the window width; every average is computed here.
window.BookScene('box-average-excerpt', ({numbers, span, clamp01}) => {
  const x = numbers('samples'), [width] = numbers('width'), side = (width - 1) / 2, count = x.length - width + 1, places = [side, side + 1, x.length - 1 - side];
  const average = i => x.slice(i - side, i + side + 1).reduce((a, b) => a + b, 0) / width, smooth = Array.from({length: count}, (_, i) => average(i + side)), show = v => v.toFixed(2).replace('-', '−');
  const steps = [
    {name: 'Predict', caption: `The dots are a noisy signal. What is left after averaging every ${width} neighbors?`},
    {name: 'One window', caption: `The window covers ${width} samples. Their average becomes one green dot in its middle.`},
    {name: 'Next window', caption: 'Slide by one sample and average again. That gives the next dot.'},
    {name: 'All windows', caption: 'Sliding on to the end, the jitter averages out and the slow wave remains.'},
    {name: 'Takeaway', caption: 'A sliding average is the simplest filter: equal weights that smooth a signal.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 344], font: 15, plot: [16, 178, 681, 150], zoom: [16, 24, 330, 112]},
      narrow: {viewBox: [330, 380], font: 13.5, plot: [6, 214, 318, 150], zoom: [6, 26, 318, 130]}
    },
    lit: {'ba-one': [1, 2]},
    state: (step, f) => {
      const run = step === 3 ? clamp01((f - 0.05) / 0.75) : 1;
      return {center: step < 2 ? places[0] : step === 2 ? places[0] + Math.round(span(f, 0.1, 0.4)) : step === 3 ? Math.round(places[1] + (places[2] - places[1]) * run) : places[2], mean: step === 0 ? 0 : step === 1 ? span(f, 0.4, 0.7) : step === 2 ? span(f, 0.45, 0.75) : 1, zoom: step === 1 || step === 2 ? 1 : 0, window: step === 0 ? 0 : 1, done: step === 0 ? 0 : step === 1 ? (f >= 0.7 ? 1 : 0) : step === 2 ? (f >= 0.75 ? 2 : 1) : null};
    },
    publish: s => ({center: s.center, average: average(s.center)}),
    label: (s, step) => `${x.length} noisy samples of a slow wave` + (step ? ` and ${step >= 3 ? s.center - side + 1 : s.done} averages of ${width} neighbors.` : '.'),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [px, py, pw, ph] = m.plot, X = i => px + i / (x.length - 1) * pw, Y = v => py + ph / 2 - v / 1.75 * ph / 2, count = s.done === null ? s.center - side + 1 : s.done;
      pen.line(px, Y(0), px + pw, Y(0), 'ba-zero');
      if (s.window) pen.rect(X(s.center - side) - 3, py - 4, X(s.center + side) - X(s.center - side) + 6, ph + 8, 'ba-window', {rx: 3, 'data-mark': 'window'});
      x.forEach((v, i) => pen.circle(X(i), Y(v), wide ? 2.6 : 1.9, s.window && Math.abs(i - s.center) <= side ? 'ba-dot is-in' : count > 2 ? 'ba-dot is-quiet' : 'ba-dot'));
      if (count > 2) pen.path('M' + smooth.slice(0, count).map((v, i) => `${X(i + side).toFixed(1)} ${Y(v).toFixed(1)}`).join('L'), 'ba-smooth', {'data-mark': 'smooth'}); else smooth.slice(0, count).forEach((v, i) => pen.circle(X(i + side), Y(v), wide ? 5 : 4, 'ba-mean'));
      if (!s.zoom) { if (step >= 3) { const y = py - (wide ? 40 : 30); pen.circle(px + 8, y - 5, 4, 'ba-dot'); pen.text(px + 20, y, 'samples', 'm-input', {anchor: 'start'}); pen.line(px + 100, y - 5, px + 126, y - 5, 'ba-smooth'); pen.text(px + 134, y, `average of ${width}`, 'm-pred m-strong', {anchor: 'start'}); pen.text(px + pw, y, `${count} averages`, 'm-pred', {anchor: 'end', value: 'count', opacity: wide ? 1 : 0}); } else pen.text(px, py - (wide ? 40 : 30), `${x.length} samples`, 'm-input m-strong', {anchor: 'start'}); return; }
      const [zx, zy, zw, zh] = m.zoom, ZX = k => zx + (k + 0.7) / (width + 0.4) * zw, base = zy + zh * 0.8, up = zh * 0.72;
      pen.rect(zx, zy, zw, zh, 'ba-zoom', {rx: 6}); pen.text(zx, zy - 8, `the ${width} samples in the window`, 'm-input m-strong', {anchor: 'start'});
      pen.path(`M${zx} ${zy + zh}L${X(s.center - side) - 3} ${py - 4}M${zx + zw} ${zy + zh}L${X(s.center + side) + 3} ${py - 4}`, 'ba-lead'); pen.line(zx + 8, base, zx + zw - 8, base, 'ba-zero');
      for (let k = 0; k < width; k++) { const v = x[s.center - side + k]; pen.line(ZX(k), base, ZX(k), base - v * up, 'ba-stem'); pen.circle(ZX(k), base - v * up, 5, 'ba-dot is-in', {'data-mark': `sample-${k}`}); }
      if (s.mean > 0) { const y = base - average(s.center) * up; pen.line(ZX(side) - (ZX(width - 1) - ZX(side)) * s.mean, y, ZX(side) + (ZX(width - 1) - ZX(side)) * s.mean, y, 'ba-level', {'data-mark': 'level'}); if (s.mean === 1) { pen.circle(ZX(side), y, 7, 'ba-mean'); pen.text(wide ? zx + zw + 16 : zx + zw, wide ? y + 5 : zy - 8, `average ${show(average(s.center))}`, 'm-pred m-strong', {anchor: wide ? 'start' : 'end', size: wide ? 18 : 13.5, value: 'average'}); } }
    }
  };
});
