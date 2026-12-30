// What a neuron passes backward is its slope, however large its output.
//
// First picture: an activation curve, the operating point on it, and bars for the output,
// the slope and the gradient that gets through. Second picture: ten such slopes multiplied
// in a row. The tracked object is the operating point z, which the reader can also drag.
// The curve is the chapter's sigmoid on its own domain; every number is computed from z.
window.BookScene('derivative-gates-excerpt', ({root, span, clamp01}) => {
  const {domain: [low, high], maxGates: count} = JSON.parse(root.dataset.fixture);
  const sigmoid = {f: z => 1 / (1 + Math.exp(-z)), slope: z => { const a = 1 / (1 + Math.exp(-z)); return a * (1 - a); }, top: 1, name: 'sigmoid'};
  const relu = {f: z => Math.max(0, z), slope: z => z > 0 ? 1 : 0, top: high, name: 'ReLU'};
  const show = v => v === 0 ? '0' : v >= 0.995 && v < 1 ? v.toFixed(3) : v >= 0.1 ? String(Number(v.toFixed(2))) : v >= 0.001 ? v.toPrecision(2) : v >= 1e-6 ? v.toFixed(6) : 'under 0.000001';
  const minus = v => String(v).replace('-', '−');
  const steps = [
    {name: 'Predict', caption: 'As z grows, the output climbs toward 1. What happens to the slope?'},
    {name: 'Flat', caption: 'At z = 6 the output is almost 1, and the curve is almost flat.'},
    {name: 'Backward', caption: 'Going backward, the gradient is multiplied by the slope. Almost nothing gets through.'},
    {name: 'ReLU', caption: 'For positive z, ReLU has slope 1. The gradient passes whole.'},
    {name: 'Ten layers', caption: 'Now multiply ten slopes in a row, each sigmoid at its best, 0.25.'},
    {name: 'Takeaway', caption: 'A large output does not mean a large slope. Ten small slopes erase the gradient.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 300], font: 15, plot: {x: 44, w: 350, top: 44, base: 248}, bars: {x: 452, w: 170, y: 62, row: 62, h: 22}, chain: {x: 96, w: 600, tops: [40, 178], h: 92}},
      narrow: {viewBox: [330, 392], font: 13.5, plot: {x: 28, w: 290, top: 34, base: 186}, bars: {x: 8, w: 200, y: 246, row: 50, h: 18}, chain: {x: 8, w: 314, tops: [78, 240], h: 96}}
    },
    lit: {'dg-slope-on': [2, 3, 4, 5]},
    state(step, f) {
      return {
        z: step === 0 ? 0 : step === 1 ? high * span(f, 0.1, 0.8) : step < 4 ? high : 0,
        relu: step === 3, back: step === 2 || step === 3 ? span(f, 0.1, 0.55) : 0,
        chain: step < 4 ? 0 : step === 4 ? count * clamp01((f - 0.05) / 0.8) : count
      };
    },
    dial: {value: s => s.z, set: (s, z) => ({...s, z}), text: z => `z = ${minus(Number(z.toFixed(1)))}`},
    publish: s => { const unit = s.relu ? relu : sigmoid; return {z: s.z, output: unit.f(s.z), slope: unit.slope(s.z), product: sigmoid.slope(s.z) ** count}; },
    label(s, step) {
      const unit = s.relu ? relu : sigmoid;
      return step >= 4 ? `Ten sigmoid slopes of ${show(sigmoid.slope(s.z))} multiply to ${show(sigmoid.slope(s.z) ** count)}; ten ReLU slopes of 1 stay at 1.`
        : `${unit.name} at z = ${s.z.toFixed(1)}: output ${show(unit.f(s.z))}, slope ${show(unit.slope(s.z))}.`;
    },
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600;
      if (step >= 4) {
        // Ten slopes in a row: the gradient that is left after each one.
        const c = m.chain, slot = c.w / (count + 1), done = Math.floor(s.chain + 1e-9);
        [[sigmoid, sigmoid.slope(s.z), 'dg-lost'], [relu, 1, 'dg-kept']].forEach(([unit, slope, cls], r) => {
          const base = c.tops[r] + c.h;
          if (wide) pen.text(4, base - 38, unit.name, 'm-strong', {anchor: 'start'}); else pen.text(c.x, c.tops[r] - 34, unit.name, 'm-strong', {anchor: 'start'});
          if (wide) pen.text(4, base - 18, `slope ${show(slope)}`, 'm-note', {anchor: 'start', size: 13.5}); else pen.text(c.x + 78, c.tops[r] - 34, `slope ${show(slope)}`, 'm-note', {anchor: 'start', size: 13.5});
          pen.line(c.x, base, c.x + c.w, base, 'm-axis');
          for (let k = 0; k <= done; k++) {
            const left = slope ** k, x = c.x + (k + 0.5) * slot;
            pen.rect(x - slot * 0.32, base - Math.max(left * c.h, 0), slot * 0.64, left * c.h, cls, {'data-mark': `left-${r}-${k}`, 'data-amount': left});
            if (r === 0 ? k <= 2 || k === count || wide && k === 3 && show(Number(left.toPrecision(2))).length <= 5 : k === count) pen.text(k === count && r === 0 ? c.x + c.w : x, base - left * c.h - 8, k === count && r === 0 ? show(left) : left === 1 ? '1' : show(Number(left.toPrecision(2))), 'm-strong', {anchor: k === count && r === 0 ? 'end' : 'middle', size: wide ? 14 : 12.5, value: `left-${r}-${k}`});
          }
        });
        const base = c.tops[1] + c.h;
        [0, count].forEach(k => pen.text(c.x + (k + 0.5) * slot, base + 20, k === 0 ? 'start' : `${k}`, 'm-note', {size: 13}));
        pen.text(c.x + c.w / 2, base + 20, 'layers passed, going backward', 'm-note', {size: 13});
        return;
      }
      const unit = s.relu ? relu : sigmoid, p = m.plot, X = z => p.x + (z - low) / (high - low) * p.w, Y = a => p.base - a / unit.top * (p.base - p.top);
      const curve = [];
      for (let i = 0; i <= 120; i++) { const z = low + (high - low) * i / 120; curve.push(`${X(z).toFixed(1)} ${Y(unit.f(z)).toFixed(1)}`); }
      pen.line(p.x, p.base, p.x + p.w, p.base, 'm-axis'); pen.line(p.x, p.top - 8, p.x, p.base, 'm-axis');
      [low, 0, high].forEach(z => pen.text(X(z), p.base + 20, minus(z), 'm-input', {size: 13.5}));
      [0, unit.top].forEach(a => pen.text(p.x - 8, Y(a) + 5, String(a), 'm-note', {anchor: 'end', size: 13.5}));
      pen.text(p.x + 8, p.top - 14, unit.name, 'm-strong', {anchor: 'start'});
      pen.path(`M${curve.join('L')}`, 'dg-curve');
      // The tangent has one length on the picture, so only its tilt changes.
      const slope = unit.slope(s.z), dx = p.w / (high - low), dy = slope * (p.base - p.top) / unit.top, long = 62 / Math.hypot(dx, dy), ahead = Math.min(long, (X(high) + 8 - X(s.z)) / dx);
      const [cx, cy] = [X(s.z), Y(unit.f(s.z))];
      pen.line(cx - dx * long, cy + dy * long, cx + dx * ahead, cy - dy * ahead, 'dg-tangent', {'data-mark': 'tangent'});
      pen.circle(cx, cy, 7, 'dg-point', {'data-mark': 'point'});
      // The same point read as amounts.
      const b = m.bars, bar = (i, name, amount, full, cls, key) => {
        const y = b.y + i * b.row;
        pen.text(b.x, y - 8, name, 'm-note', {anchor: 'start', size: 14});
        pen.rect(b.x, y, b.w, b.h, 'dg-track', {rx: 4}); pen.rect(b.x, y, Math.max(1.5, b.w * amount / full), b.h, cls, {rx: amount / full > 0.05 ? 4 : 0, 'data-mark': key});
        pen.text(b.x + b.w + 10, y + b.h - 5, show(amount), 'm-strong', {anchor: 'start', value: key});
      };
      bar(0, 'output', unit.f(s.z), unit.top, 'dg-output', 'output');
      bar(1, 'slope', slope, 1, 'dg-slope', 'slope');
      if (s.back > 0) bar(2, 'gradient passed back, of 1', 1 + (slope - 1) * s.back, 1, 'dg-gradient', 'passed');
    }
  };
});
