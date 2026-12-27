// XOR and one hidden unit: fold the line the neuron sees, then cut it straight.
//
// The tracked objects are the four XOR points. They start on their square, line up along the
// one number the neuron reads, t = w1 x1 + w2 x2, and then rise with its output,
// ReLU(t + b). In that side view the two rings sit above a straight cut and the two squares
// below it. The table, the weights and the bias are the chapter's, read from data-*.
window.BookScene('hinge-lift-excerpt', ({root, span}) => {
  const xor = JSON.parse(root.dataset.xor), w = JSON.parse(root.dataset.weights), b = Number(root.dataset.bias);
  const best = JSON.parse(root.dataset.bestLine);
  const points = xor.map(([x1, x2, y]) => { const t = w[0] * x1 + w[1] * x2; return {x1, x2, y, t, h: Math.max(0, t + b)}; });
  const far = Math.max(...points.map(p => p.t)), top = Math.max(...points.map(p => p.h));
  // The cut: parallel to the line through the outer two points, halfway down to the nearer square.
  const slope = top / far, gap = Math.min(...points.filter(p => p.y).map(p => slope * p.t - p.h));
  const cut = t => slope * t - gap / 2;
  const steps = [
    {name: 'Predict', caption: 'XOR: squares are 1, rings are 0. Can one straight line separate them?'},
    {name: 'Best line', caption: 'No. The best line still leaves one corner on the wrong side.'},
    {name: 'Line up', caption: 'A neuron reads one number, x₁ + 0.65x₂. Line the corners up by it.'},
    {name: 'Fold', caption: 'ReLU is zero up to a hinge, then climbs. The corners rise with it.'},
    {name: 'Cut', caption: 'Now one straight cut has both rings above it and both squares below.'},
    {name: 'Takeaway', caption: 'The cut stays straight. The hidden unit folds the space until a straight cut works.'}
  ];
  return {
    steps, shown: 3,
    modes: {
      wide: {viewBox: [713, 392], font: 15, square: {x: 236, y: 300, side: 226}, axis: {x: 60, y: 346, t: 350, h: 232}, r: 6},
      narrow: {viewBox: [330, 372], font: 13.5, square: {x: 70, y: 280, side: 190}, axis: {x: 24, y: 326, t: 166, h: 206}, r: 5}
    },
    lit: {'hl-fold': [3], 'hl-cutting': [4, 5]},
    state(step, f) {
      return {
        line: step === 1 ? span(f, 0.1, 0.5) : 0,
        slide: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.7) : 1,
        lift: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.7) : 1,
        cut: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.5) : 1
      };
    },
    publish: s => ({slide: s.slide, lift: s.lift, cut: s.cut}),
    label: s => s.lift === 1 ? `The corners stand at heights ${points.map(p => p.h.toFixed(2)).join(', ')}.` + (s.cut === 1 ? ' One straight cut separates rings from squares.' : '')
      : s.slide === 1 ? 'The corners in a row: ring, square, square, ring.' : 'Four corners of a square: rings at (0, 0) and (1, 1), squares at (0, 1) and (1, 0).',
    picture(s, m, pen, step) {
      const q = m.square, a = m.axis, T = t => a.x + t * a.t, H = h => a.y - h * a.h;
      const home = p => [q.x + p.x1 * q.side, q.y - p.x2 * q.side], shelf = p => [T(p.t), H(p.h * s.lift)];
      const from = -0.05, to = from + (far + 0.1 - from) * s.cut;
      // The side of the cut where the squares are. It comes first, so that it covers no label.
      if (s.cut > 0) pen.path(`M${T(from)} ${H(cut(from))}L${T(to)} ${H(cut(to))}L${T(to)} ${H(cut(from))}Z`, 'hl-side', {opacity: s.cut});
      if (s.slide < 1) {
        pen.rect(q.x, q.y - q.side, q.side, q.side, 'hl-square', {opacity: 1 - s.slide});
        pen.text(q.x + q.side / 2, q.y + 44, 'x₁', 'm-input', {opacity: 1 - s.slide}); pen.text(q.x - 40, q.y - q.side / 2 + 5, 'x₂', 'm-input', {opacity: 1 - s.slide});
      }
      if (s.line > 0) {
        // The best straight line, x1 + x2 = 0.5, drawn a little past the square.
        const at = x1 => (best[2] - best[0] * x1) / best[1], from = -0.16, to = from + (best[2] / best[0] + 0.16 - from) * s.line;
        pen.line(q.x + from * q.side, q.y - at(from) * q.side, q.x + to * q.side, q.y - at(to) * q.side, 'hl-line');
        if (s.line === 1) { const [x, y] = home(points[3]); pen.circle(x, y, m.r + 9, 'hl-wrong'); pen.text(x + 24, y - 16, 'wrong side', 'm-strong hl-wrong-text', {anchor: m.viewBox[0] > 600 ? 'start' : 'end', dx: m.viewBox[0] > 600 ? 0 : -44}); }
      }
      if (s.slide > 0) {
        pen.line(a.x - 18, a.y, T(far) + 24, a.y, 'm-axis', {opacity: s.slide});
        if (s.slide === 1) points.forEach(p => pen.text(T(p.t), a.y + 24, String(Number(p.t.toFixed(2))), 'm-input', {size: 13.5}));
        if (s.slide === 1) pen.text(T(far) + 24, a.y + 42, 'x₁ + 0.65x₂', 'm-note', {anchor: 'end', size: 13.5});
      }
      if (s.lift > 0) {
        const hinge = -b, end = far + 0.05;
        pen.path(`M${T(0) - 18} ${a.y}L${T(hinge)} ${a.y}L${T(end)} ${H((end + b) * s.lift)}`, 'hl-relu', {opacity: s.cut > 0 ? 0.3 : 0.8});
        if (s.lift === 1) {
          if (s.cut === 0) pen.text(T(hinge) + 2, a.y - 12, 'hinge', 'm-note hl-halo', {anchor: 'end', size: 13.5});
          pen.text(a.x - 18, H(top) + 4, 'neuron’s output h', 'm-pred m-strong', {anchor: 'start', size: 14});
          if (step === 3) points.filter(p => p.h > 0).forEach(p => pen.text(T(p.t) + (p.t === far ? -16 : 16), H(p.h) + (p.t === far ? -8 : 14), `${Number(p.h.toFixed(2))}`, 'm-pred m-strong hl-halo', {anchor: p.t === far ? 'end' : 'start', value: `h-${p.x1}${p.x2}`}));
        }
      }
      if (s.cut > 0) {
        pen.line(T(from), H(cut(from)), T(to), H(cut(to)), 'hl-cut', {'data-mark': 'cut'});
        if (s.cut === 1) pen.text(T(0.42), H(cut(0.42)) - 26, 'straight cut', 'm-strong hl-cut-text hl-halo', {anchor: 'end', size: 14});
      }
      points.forEach(p => {
        const [x0, y0] = home(p), [x1, y1] = shelf(p), x = x0 + (x1 - x0) * s.slide, y = y0 + (y1 - y0) * s.slide;
        if (p.y) pen.rect(x - m.r, y - m.r, 2 * m.r, 2 * m.r, 'hl-one', {'data-mark': `p-${p.x1}${p.x2}`});
        else pen.circle(x, y, m.r, 'hl-zero', {'data-mark': `p-${p.x1}${p.x2}`});
        if (s.slide === 0) pen.text(x + (p.x1 ? 16 : -16), y + (p.x2 ? -14 : 24), `(${p.x1}, ${p.x2})`, 'm-input', {anchor: 'middle', size: 13.5, opacity: step === 1 && p === points[3] ? 0 : 1});
      });
      if (step === 5) pen.text(T(far) + 24, a.y - 30, '4 of 4 correct', 'm-strong', {anchor: 'end', value: 'verdict'});
      if (step === 1 && s.line === 1) pen.text(q.x + q.side / 2, q.y + 76, '3 of 4 correct', 'm-strong', {value: 'verdict'});
    }
  };
});
