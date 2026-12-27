// One shared quantization scale can erase a quiet row; one scale per row keeps it.
//
// One picture: the loudest and the quietest row above one ruler of grid points, and nine
// evenly spaced points standing for weights anywhere in the quiet row. A single zoom takes
// the ruler from the loud row's range to the quiet row's. The panel's data-fixture mirrors
// the chapter's audit; the zoom never changes a grid, only how close the ruler is seen.
window.BookScene('scale-granularity-excerpt', ({root, span}) => {
  const {bits, rows, cols, quietMax, loudMax, scaleBytes} = JSON.parse(root.dataset.fixture);
  const Q = 2 ** (bits - 1) - 1, shared = loudMax / Q, own = quietMax / Q;
  const far = loudMax * 1.25, near = quietMax * 1.25;
  const points = Array.from({length: 9}, (_, i) => quietMax * (i - 4) / 4);
  const snap = (w, s) => s * Math.round(w / s);
  const payload = rows * cols * bits / 8, extra = (rows - 1) * scaleBytes;
  const steps = [
    {name: 'Predict', caption: 'One row reaches 10, another only 0.01. Can one 8-bit grid serve both?'},
    {name: 'Shared grid', caption: 'Stretch the 8-bit grid to reach 10. Its points now sit 0.079 apart.'},
    {name: 'Zoom', caption: 'Zoom in a thousand times, onto the quiet row. One grid point is left in view.'},
    {name: 'Erased', caption: 'Every quiet weight rounds to that one point, zero. The row is erased.'},
    {name: 'Own scale', caption: 'Now give the quiet row its own scale, reaching only 0.01.'},
    {name: 'Kept', caption: 'Each weight has a grid point close by, so the row survives.'},
    {name: 'Takeaway', caption: 'One scale per row keeps the quiet rows, and adds only 1.5% to the storage.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 300], font: 15, left: 24, right: 689, loud: 46, quiet: 118, h: 30, grid: 226, tick: 13, foot: 288},
      narrow: {viewBox: [330, 306], font: 13.5, left: 8, right: 322, loud: 46, quiet: 122, h: 28, grid: 228, tick: 12, foot: 294}
    },
    lit: {'sg-is-shared': [1, 2, 3], 'sg-is-own': [4, 5, 6]},
    state(step, f) {
      return {
        zoom: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.75) : 1,
        shared: step === 1 ? span(f, 0.05, 0.6) : step >= 2 && step <= 3 ? 1 : 0,
        own: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.7) : 1,
        round: step === 3 ? span(f, 0.1, 0.7) : step === 5 ? span(f, 0.1, 0.6) : step === 6 ? 1 : 0
      };
    },
    publish: s => ({scale: s.own ? own : s.shared ? shared : '', window: far * (near / far) ** s.zoom}),
    label: s => `Loudest row up to ${loudMax}, quietest up to ${quietMax}.`
      + (s.round === 1 ? s.own ? ' With its own scale, the quiet row keeps its values.' : ' With the shared scale, every quiet weight becomes zero.' : ''),
    picture(s, m, pen, step) {
      const half = far * (near / far) ** s.zoom, mid = (m.left + m.right) / 2, unit = (m.right - m.left) / 2 / half;
      const x = v => mid + v * unit, clip = v => Math.max(m.left, Math.min(m.right, x(v)));
      const band = (max, y, cls, name) => {
        const a = clip(-max), b = clip(max);
        pen.rect(Math.min(a, mid - 1), y, Math.max(b - a, 2), m.h, cls, {rx: b - a > 12 ? 5 : 0});
        pen.text(m.left, y - 9, name, 'm-strong', {anchor: 'start'});
      };
      band(loudMax, m.loud, 'sg-loud', `loudest row: weights up to ±${loudMax}`);
      band(quietMax, m.quiet, 'sg-quiet', `quietest row: weights up to ±${quietMax}`);
      pen.line(m.left, m.grid, m.right, m.grid, 'm-axis');
      // The grid itself, every point drawn: 127 on each side of zero.
      const draw = (scale, reveal, cls) => {
        for (let k = -Q; k <= Q; k++) {
          const at = x(k * scale);
          if (at < m.left - 0.5 || at > m.right + 0.5 || Math.abs(k) > Q * reveal) continue;
          pen.line(at, m.grid - m.tick, at, m.grid + (k === 0 ? m.tick : 0), `${cls}${k === 0 ? ' is-zero' : ''}`);
        }
      };
      if (s.shared > 0) draw(shared, s.shared, 'sg-shared-point');
      if (s.own > 0) draw(own, s.own, 'sg-own-point');
      const scale = s.own > 0 ? own : shared;
      if (s.zoom === 1) points.forEach((w, i) => {
        const y = m.quiet + m.h / 2, to = snap(w, scale);
        if (s.round > 0) pen.line(x(w), y, x(w) + (x(to) - x(w)) * s.round, y + (m.grid - m.tick - 2 - y) * s.round, 'sg-route');
        pen.circle(x(w), y, 5.5, 'sg-weight', {'data-mark': `weight-${i}`});
        if (s.round === 1) pen.circle(x(to), m.grid, 5.5, 'sg-kept', {'data-mark': `kept-${i}`, 'data-code': Math.round(w / scale)});
      });
      const ends = s.zoom < 0.02 ? loudMax : s.zoom > 0.98 ? quietMax : null;
      pen.text(mid, m.grid + 30, '0', 'm-note', {size: 14});
      if (ends) [-ends, ends].forEach(v => pen.text(x(v), m.grid + 30, String(v).replace('-', '−'), 'm-note', {size: 14}));
      const wide = m.viewBox[0] > 600;
      const say = step === 1 ? `127 points on each side, 0.079 apart` : step === 2 && s.zoom === 1 ? 'the next point is at 0.079, out of view'
        : step === 3 && s.round === 1 ? 'every weight becomes 0' : step === 4 && s.own === 1 ? wide ? '127 points on each side again, a thousand times closer together' : '127 points a side, 1000× closer together'
        : step === 5 && s.round === 1 ? 'each weight stays where it was, to within half a step'
        : step === 6 ? wide ? `${rows} scales take ${rows * scaleBytes} bytes; the codes take ${payload.toLocaleString('en-US')}` : `scales ${rows * scaleBytes} bytes, codes ${payload.toLocaleString('en-US')}` : '';
      if (say) pen.text(mid, m.foot, say, 'm-strong', {size: wide ? 15 : 12.5, value: 'note'});
    }
  };
});
