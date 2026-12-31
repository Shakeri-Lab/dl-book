// A value that is used twice collects a gradient from each use, and the two are added.
//
// The tracked object is the bar under the graph, the gradient that has arrived at a. The
// panel's data-* attributes hold the chapter's w, x, b and target; the forward values and
// both gradients are computed here with the chapter's own rules.
window.BookScene('branch-blame-excerpt', ({numbers, span}) => {
  const [w] = numbers('w'), [x] = numbers('x'), [b] = numbers('bias'), [target] = numbers('target');
  const a = 1 / (1 + Math.exp(-(w * x + b))), branch = a - target, total = 2 * branch, show = v => v.toFixed(2);
  const steps = [
    {name: 'Predict', caption: 'The value a is used twice. How much gradient comes back to it?'},
    {name: 'Forward', caption: `Both copies compute a − ${target} = ${show(branch)}, and the loss multiplies them.`},
    {name: 'First path', caption: `Backward, the upper path brings a gradient of ${show(branch)} to a.`},
    {name: 'Second path', caption: `The lower path brings another ${show(branch)}. The two are added: ${show(total)}.`},
    {name: 'Overwriting', caption: 'Overwriting instead of adding would keep only the last one, half the gradient.'},
    {name: 'Takeaway', caption: 'A value collects one gradient from every place it is used, and adds them.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 330], font: 16, a: [112, 118], up: [350, 52], down: [350, 184], loss: [588, 118], r: 32, box: [150, 46], bar: [112, 262, 420]},
      narrow: {viewBox: [330, 340], font: 14, a: [36, 108], up: [165, 44], down: [165, 172], loss: [294, 108], r: 25, box: [112, 40], bar: [12, 262, 290]}
    },
    lit: {'bb-one': [2], 'bb-two': [3], 'bb-sum': [5]},
    state: (step, f) => ({forward: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.7) : 1, first: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.7) : 1, second: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.6) : 1, wrong: step === 4 ? 1 : 0}),
    publish: s => ({arrived: (s.first === 1 ? branch : 0) + (s.second === 1 ? branch : 0)}),
    label: s => `The value a feeds two copies of a minus ${target}, and the loss is their product.` + (s.first === 1 ? ` The gradient of a stands at ${show((s.second === 1 ? 2 : 1) * branch)}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [ax, ay] = m.a, [lx, ly] = m.loss, [bw, bh] = m.box, r = m.r;
      const toward = ([x1, y1], [x2, y2], far) => { const d = Math.hypot(x2 - x1, y2 - y1); return [x1 + (x2 - x1) * far / d, y1 + (y2 - y1) * far / d]; };
      const routes = [m.up, m.down].map(([x0, y0]) => ({box: [x0, y0], left: [x0 - bw / 2, y0], right: [x0 + bw / 2, y0]}));
      routes.forEach((route, i) => {
        const back = i ? s.second : s.first;
        // A gradient that is on its way back takes over the edge, so the forward arrow leaves.
        if (back < 1) pen.arrow(...toward(m.a, route.left, r + 2), ...route.left, 'bb-edge', {head: 10}); if (back === 0) pen.arrow(...route.right, ...toward(m.loss, route.right, r + 2), 'bb-edge', {head: 10});
        if (back > 0) {
          const one = Math.min(1, back * 2), two = Math.max(0, back * 2 - 1), start = toward(m.loss, route.right, r + 2), end = toward(m.a, route.left, r + 2);
          const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
          if (one > 0.12) pen.arrow(...start, ...mix(start, route.right, one), 'bb-back', {head: 14}); if (two > 0.12) pen.arrow(...route.left, ...mix(route.left, end, two), 'bb-back', {head: 14, 'data-mark': `back-${i}`});
          if (back === 1) { const [gx, gy] = mix(route.left, end, 0.45); pen.text(gx - (wide ? 0 : 13), gy + (i ? wide ? 26 : 28 : wide ? -14 : -18), show(branch), 'm-loss m-strong', {size: wide ? 18 : 15, value: `path-${i}`}); }
        }
        pen.rect(route.left[0], route.box[1] - bh / 2, bw, bh, 'bb-box', {rx: 6});
        pen.text(...[route.box[0], route.box[1] + 6], s.forward < 0.6 ? `a − ${target}` : `a − ${target} = ${show(branch)}`, s.forward < 0.6 ? '' : 'm-strong', {size: wide ? 16 : 13, value: `copy-${i}`});
      });
      pen.circle(ax, ay, r, 'bb-value'); pen.text(ax, ay + 7, 'a', 'm-pred m-strong', {size: 22}); pen.text(ax, ay - r - 10, show(a), 'm-pred m-strong', {value: 'a'});
      pen.circle(lx, ly, r, 'bb-loss'); pen.text(lx, ly + 5, 'loss', 'm-loss m-strong', {size: wide ? 16 : 14}); if (s.forward === 1) pen.text(lx, ly - r - 10, show(branch * branch), 'm-loss m-strong', {value: 'loss'});
      if (s.first < 1) return;
      const [x0, y0, full] = m.bar, unit = full / 1;
      pen.text(x0, y0 - 12, 'gradient of a', 'm-loss m-strong', {anchor: 'start'});
      [s.first, s.second].forEach((arrived, i) => { if (arrived < 1) return; pen.rect(x0 + i * branch * unit, y0, branch * unit - 2, 26, `bb-part is-${i}`, {'data-mark': `part-${i}`}); pen.text(x0 + (i + 0.5) * branch * unit, y0 + 19, show(branch), 'bb-on m-strong', {size: 15}); });
      if (s.second === 1) pen.text(x0 + total * unit + 10, y0 + 20, show(total), 'm-loss m-strong', {anchor: 'start', size: wide ? 20 : 17, value: 'total'});
      if (s.wrong) { pen.rect(x0, y0 + 38, branch * unit - 2, 18, 'bb-wrong', {rx: 2, 'data-mark': 'wrong'}); pen.text(x0 + branch * unit + 8, y0 + 52, `${show(branch)} if overwritten`, 'm-loss', {anchor: 'start', value: 'wrong'}); }
    }
  };
});
