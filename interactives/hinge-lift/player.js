// XOR and one hidden unit: fold a line of points at a hinge, and one straight cut is enough.
//
// The tracked objects are the four XOR points. They start on their square, line up along the
// number the neuron reads, t = w1 x1 + w2 x2, and then the line folds where ReLU(t + b) starts
// to rise. The height drawn is ReLU(t + b) minus the share of t that keeps the two rings level,
// so a straight cut stays straight. The table, the weights and the bias are the chapter's.
window.BookScene('hinge-lift-excerpt', ({root, span}) => {
  const xor = JSON.parse(root.dataset.xor), w = JSON.parse(root.dataset.weights), b = Number(root.dataset.bias), best = JSON.parse(root.dataset.bestLine);
  const relu = t => Math.max(0, t + b), points = xor.map(([x1, x2, y]) => ({x1, x2, y, t: w[0] * x1 + w[1] * x2})), far = Math.max(...points.map(p => p.t));
  const tilt = relu(far) / far, height = t => relu(t) - tilt * t, hinge = -b, level = Math.max(...points.filter(p => p.y).map(p => height(p.t))) / 2;
  const steps = [
    {name: 'Predict', caption: 'XOR: squares are 1, rings are 0. Can one straight line separate them?'},
    {name: 'Best line', caption: 'No. The best line still leaves one corner on the wrong side.'},
    {name: 'Line up', caption: 'Line the corners up by the number a neuron reads, x₁ + 0.65x₂.'},
    {name: 'Fold', caption: 'ReLU bends this line at a hinge. The squares sink below the rings.'},
    {name: 'Cut', caption: 'Now one straight cut separates them: rings above, squares below.'},
    {name: 'Takeaway', caption: 'The cut stays straight. The hidden unit folds the space until a straight cut works.'}
  ];
  return {
    steps, shown: 3,
    modes: {
      wide: {viewBox: [713, 372], font: 16, square: {x: 246, y: 292, side: 220}, axis: {x: 86, y: 90, t: 330, h: 960}, r: 9},
      narrow: {viewBox: [330, 350], font: 13.5, square: {x: 74, y: 268, side: 180}, axis: {x: 26, y: 88, t: 166, h: 900}, r: 7.5}
    },
    lit: {'hl-fold': [3], 'hl-cutting': [4, 5]},
    state: (step, f) => ({
      line: step === 1 ? span(f, 0.1, 0.5) : 0, slide: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.7) : 1,
      lift: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.7) : 1, cut: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.5) : 1
    }),
    publish: s => ({slide: s.slide, lift: s.lift, cut: s.cut}),
    label: s => s.cut === 1 ? 'A folded line with a straight cut: both rings above it, both squares below it.' : s.lift === 1 ? 'The line is folded at the hinge, and the two squares lie lower than the two rings.'
      : s.slide === 1 ? 'The corners in a row: ring, square, square, ring.' : 'Four corners of a square: rings at (0, 0) and (1, 1), squares at (0, 1) and (1, 0).',
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, q = m.square, a = m.axis, T = t => a.x + t * a.t, H = v => a.y - v * a.h * s.lift, floor = H(height(hinge)) + (wide ? 34 : 28);
      const home = p => [q.x + p.x1 * q.side, q.y - p.x2 * q.side], shelf = p => [T(p.t), H(height(p.t))], left = T(0) - (wide ? 44 : 20), right = T(far) + (wide ? 44 : 22);
      if (s.cut > 0) { pen.rect(left, H(level), (right - left) * s.cut, floor - H(level), 'hl-side'); pen.line(left, H(level), left + (right - left) * s.cut, H(level), 'hl-cut', {'data-mark': 'cut'}); }
      if (s.slide < 1) {
        pen.rect(q.x, q.y - q.side, q.side, q.side, 'hl-square', {opacity: 1 - s.slide});
        pen.text(q.x + q.side / 2, q.y + 44, 'x₁', 'm-input', {opacity: 1 - s.slide}); pen.text(q.x - 44, q.y - q.side / 2 + 5, 'x₂', 'm-input', {opacity: 1 - s.slide});
      }
      if (s.line > 0) {
        // The best straight line, x1 + x2 = 0.5, drawn a little past the square.
        const at = x1 => (best[2] - best[0] * x1) / best[1], from = -0.16, to = from + (best[2] / best[0] + 0.16 - from) * s.line;
        pen.line(q.x + from * q.side, q.y - at(from) * q.side, q.x + to * q.side, q.y - at(to) * q.side, 'hl-line');
        if (s.line === 1) { const [x, y] = home(points[3]); pen.circle(x, y, m.r + 10, 'hl-wrong'); pen.text(x + (wide ? 28 : -22), y - 18, 'wrong side', 'm-strong hl-wrong-text', {anchor: wide ? 'start' : 'end'}); }
      }
      if (s.slide > 0) {
        const v = t => H(height(t)); pen.path(`M${T(-0.06)} ${v(-0.06)}L${T(hinge)} ${v(hinge)}L${T(far + 0.06)} ${v(far + 0.06)}`, 'hl-strip', {opacity: s.slide, 'data-mark': 'strip'});
        if (s.slide === 1 && step === 2) { points.forEach(p => pen.text(T(p.t), a.y + 34, String(Number(p.t.toFixed(2))), 'm-input m-strong')); pen.text(T(far), a.y + 66, 'x₁ + 0.65x₂', 'm-note', {anchor: 'end'}); }
        if (s.lift === 1 && s.cut === 0) { pen.line(T(hinge), v(hinge) + 6, T(hinge), v(hinge) + 18, 'm-axis'); pen.text(T(hinge), v(hinge) + 35, 'hinge', 'm-note'); }
      }
      points.forEach(p => {
        const [x0, y0] = home(p), [x1, y1] = shelf(p), x = x0 + (x1 - x0) * s.slide, y = y0 + (y1 - y0) * s.slide;
        if (p.y) pen.rect(x - m.r, y - m.r, 2 * m.r, 2 * m.r, 'hl-one', {'data-mark': `p-${p.x1}${p.x2}`}); else pen.circle(x, y, m.r, 'hl-zero', {'data-mark': `p-${p.x1}${p.x2}`});
        if (s.slide === 0) pen.text(x + (p.x1 ? 22 : -22), y + (p.x2 ? -18 : 30), `(${p.x1}, ${p.x2})`, 'm-input', {opacity: step === 1 && p === points[3] ? 0 : 1, size: wide ? 15 : 13});
      });
      if (s.cut === 1) { pen.text((left + right) / 2, H(level) - (wide ? 16 : 13), 'rings above', 'hl-ring-text m-strong hl-halo'); pen.text(right - 10, floor - 12, 'squares below', 'hl-cut-text m-strong', {anchor: 'end'}); }
      if (step === 5) pen.text((left + right) / 2, floor + (wide ? 32 : 28), '4 of 4 correct', 'm-strong', {value: 'verdict', size: wide ? 18 : 15.5});
      if (step === 1 && s.line === 1) pen.text(q.x + q.side / 2, q.y + 70, '3 of 4 correct', 'm-strong', {value: 'verdict', size: wide ? 18 : 15.5});
    }
  };
});
