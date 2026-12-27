// Three ramps that only rise add up to a bump once the middle one counts negatively.
//
// The tracked object is the green sum. The panel's data-* attributes hold the chapter's
// breakpoints, coefficients and x-range; every value and slope is computed here.
window.BookScene('hinge-bump-excerpt', ({numbers, span}) => {
  const [x0, x1] = numbers('domain'), breaks = numbers('breaks'), coefs = numbers('coefs'), target = coefs[1];
  const ramp = (x, i) => Math.max(0, x - breaks[i]), sum = (x, c) => ramp(x, 0) * coefs[0] + c * ramp(x, 1) + ramp(x, 2) * coefs[2];
  const signed = v => v === 0 ? '0' : `${v > 0 ? '+' : '−'}${Number(Math.abs(v).toFixed(2))}`, plain = v => signed(v).replace('+', '');
  const steps = [
    {name: 'Predict', caption: 'Each of these three ramps only rises. Can they add up to a bump?'},
    {name: 'Add', caption: 'Added as they are, the sum only gets steeper at every bend.'},
    {name: 'Turn', caption: 'Give the middle ramp a negative factor. At −1 the sum levels off.'},
    {name: 'Land', caption: `At a factor of ${plain(target)} it lands on zero, and the third ramp keeps it there.`},
    {name: 'Takeaway', caption: 'A weighted sum of simple ramps makes a bump wherever you place the bends.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 330], font: 15, box: [40, 48, 640, 240], y: [-1.3, 4.2]},
      narrow: {viewBox: [330, 300], font: 13, box: [8, 50, 314, 210], y: [-1.3, 4.2]}
    },
    lit: {'hb-turn': [2, 3]},
    state: (step, f) => ({c: step < 2 ? 1 : step === 2 ? 1 - 2 * span(f, 0.1, 0.75) : step === 3 ? -1 + (target + 1) * span(f, 0.05, 0.5) : target, sum: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.7) : 1, mine: false}),
    dial: {value: s => s.c, set: (s, c) => ({...s, c, sum: 1, mine: true}), text: c => `× ${plain(Number(c.toFixed(2)))}`},
    publish: s => ({factor: s.c, right: sum(x1, s.c)}),
    label: s => s.sum ? `The sum of three ramps with the middle one times ${plain(Number(s.c.toFixed(2)))}. Its slopes are ${[coefs[0], coefs[0] + s.c, coefs[0] + s.c + coefs[2]].map(signed).join(', ')}.` : 'Three ramps that start to rise at three different places.',
    picture(s, m, pen, step) {
      const [bx, by, bw, bh] = m.box, [low, high] = m.y, X = x => bx + (x - x0) / (x1 - x0) * bw, Y = y => by + (high - y) / (high - low) * bh, wide = m.viewBox[0] > 600;
      const clip = points => { const out = []; for (let i = 0; i < points.length; i++) { const [x, y] = points[i]; if (i) { const [px, py] = points[i - 1]; for (const edge of [low, high]) if ((py - edge) * (y - edge) < 0) out.push([px + (edge - py) / (y - py) * (x - px), edge]); } if (y >= low && y <= high) out.push([x, y]); else if (out.length > 1) break; } return out; };
      const draw = (points, cls, rest) => { const p = clip(points); if (p.length > 1) pen.path('M' + p.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L'), cls, rest); };
      const ends = [x0, ...breaks, x1], peak = sum(breaks[1], target);
      pen.path(`M${X(breaks[0])} ${Y(0)}L${X(breaks[1])} ${Y(peak)}L${X(breaks[2])} ${Y(0)}Z`, step === 0 || step >= 3 && s.c === target ? 'hb-goal' : 'hb-goal is-faint');
      pen.line(bx, Y(0), bx + bw, Y(0), 'm-axis');
      breaks.forEach((b, i) => {
        const factor = i === 1 ? s.c : coefs[i]; pen.line(X(b), by - 4, X(b), Y(low), 'hb-bend');
        draw([[x0, 0], [b, 0], [x1, factor * (x1 - b)]], `hb-ramp${i === 1 && step >= 2 ? ' is-now' : ''}`);
        pen.text(X(b), by - 28, `ramp ${i + 1}`, i === 1 && step >= 2 ? 'm-strong' : 'm-note'); if (s.sum) pen.text(X(b), by - 10, `× ${plain(Number(factor.toFixed(2)))}`, i === 1 && step >= 2 ? 'm-param m-strong' : 'm-note', {size: i === 1 && step >= 2 ? (wide ? 18 : 16) : wide ? 15 : 13, value: `factor-${i}`});
      });
      if (step === 0) pen.text(X(breaks[1]) - 12, Y(peak * 0.4), 'the goal', 'm-pred m-strong');
      if (s.sum) {
        const stop = x0 + (x1 - x0) * s.sum, xs = [...ends.filter(x => x < stop), stop]; draw(xs.map(x => [x, sum(x, s.c)]), 'hb-sum', {'data-mark': 'sum'});
        if (s.sum === 1) { const slopes = [coefs[0], coefs[0] + s.c, coefs[0] + s.c + coefs[2]]; pen.text(bx, Y(low) + 24, wide ? 'slope of the sum' : 'slope', 'm-pred', {anchor: 'start'}); slopes.forEach((v, i) => pen.text(X((ends[i + 1] + ends[i + 2]) / 2), Y(low) + 24, signed(Number(v.toFixed(2))), 'm-pred m-strong', {size: wide ? 18 : 16, value: `slope-${i}`})); }
      }
    }
  };
});
