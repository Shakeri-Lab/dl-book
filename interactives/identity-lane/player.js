// The shortcut always carries the gradient back; the learned path adds to it or cancels it.
//
// The tracked object is the gradient that arrives at the input x. The panel's data-*
// attributes hold a made-up gradient of 1 and three slopes of the learned path.
window.BookScene('identity-lane-excerpt', ({numbers, span}) => {
  const [incoming] = numbers('incoming'), [plus, zero, minus] = numbers('slopes'), show = v => String(Number(v.toFixed(2))).replace('-', '−'), arrives = slope => incoming * (1 + slope);
  const steps = [
    {name: 'Predict', caption: `A gradient of ${show(incoming)} comes back to a residual block. How much of it reaches x?`},
    {name: 'Shortcut', caption: `The shortcut carries it back unchanged: ${show(incoming)}.`},
    {name: 'Learned path', caption: `The learned path multiplies it by its slope, ${show(plus)}. Together, ${show(arrives(plus))} arrives.`},
    {name: 'Slope 0', caption: `With a slope of 0 the learned path sends nothing. The full ${show(incoming)} still arrives.`},
    {name: `Slope ${show(minus)}`, caption: `With a slope of ${show(minus)} it cancels most of the shortcut. Only ${show(arrives(minus))} arrives.`},
    {name: 'Takeaway', caption: 'The shortcut always offers a way back, but the learned path can still cancel it.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 344], font: 16, x: [96, 130], f: [306, 130, 150, 56], sum: [516, 130], out: 668, arc: 34, bars: [336, 224, 150, 38]},
      narrow: {viewBox: [330, 380], font: 13.5, x: [30, 120], f: [146, 120, 96, 46], sum: [256, 120], out: 322, arc: 30, bars: [186, 214, 68, 40]}
    },
    lit: {'il-one': [1], 'il-two': [2, 3, 4]},
    state: (step, f) => ({slope: step < 3 ? plus : step === 3 ? plus + (zero - plus) * span(f, 0.05, 0.4) : step === 4 ? zero + (minus - zero) * span(f, 0.05, 0.5) : minus, shortcut: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.75) : 1, learned: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.7) : 1}),
    dial: {value: s => s.slope, set: (s, slope) => ({slope, shortcut: 1, learned: 1}), text: slope => `slope ${show(slope)}, ${show(arrives(slope))} arrives`},
    publish: s => ({slope: s.slope, arrives: Number(((s.shortcut === 1 ? incoming : 0) + (s.learned === 1 ? incoming * s.slope : 0)).toFixed(6))}),
    label: s => 'A residual block with a learned path and a shortcut around it.' + (s.shortcut === 1 ? ` The shortcut brings back ${show(incoming)}` + (s.learned === 1 ? `, the learned path ${show(incoming * s.slope)}, together ${show(arrives(s.slope))}.` : '.') : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [xx, xy] = m.x, [fx, fy, fw, fh] = m.f, [px, py] = m.sum, r = wide ? 20 : 17, top = m.arc;
      const arc = `M${px} ${py - r}C${px} ${top - 14} ${xx} ${top - 14} ${xx} ${xy - r}`;
      pen.line(xx + r, xy, fx - fw / 2, fy, 'il-lane'); pen.line(fx + fw / 2, fy, px - r, py, 'il-lane'); pen.line(px + r, py, m.out, py, 'il-lane'); pen.path(arc, 'il-lane');
      // The gradient enters at the right and returns along both routes.
      pen.arrow(m.out, py, px + r + 4, py, 'il-back', {head: 13}); pen.text((m.out + px + r) / 2 + 4, py - 14, show(incoming), 'm-loss m-strong', {size: wide ? 20 : 17});
      if (s.shortcut > 0) { pen.path(arc, 'il-back is-line', {pathLength: 1, 'stroke-dasharray': `${s.shortcut} 1`}); if (s.shortcut === 1) pen.path(`M${xx - 9} ${xy - r - 13}L${xx + 9} ${xy - r - 13}L${xx} ${xy - r}Z`, 'il-back is-head'); }
      if (s.learned > 0) { const one = Math.min(1, s.learned * 2), two = Math.max(0, s.learned * 2 - 1), a = px - r - 2, b = fx + fw / 2, c = fx - fw / 2, d = xx + r + 2, weak = Math.max(1, 6 * Math.min(1, Math.abs(s.slope))); if (one > 0.2) pen.arrow(a, py, a + (b - a) * one, fy, 'il-back', {head: wide ? 13 : 10}); if (two > 0.2 && Math.abs(s.slope) > 0.02) pen.arrow(c, fy, c + (d - c) * two, xy, 'il-back', {head: wide ? 13 : 10, 'stroke-width': weak}); }
      pen.rect(fx - fw / 2, fy - fh / 2, fw, fh, 'il-box', {rx: 7}); pen.text(fx, fy - 3, 'learned path', 'm-param m-strong', {size: wide ? 16 : 13}); pen.text(fx, fy + 17, `slope ${show(s.slope)}`, 'm-param', {size: wide ? 16 : 13, value: 'slope'});
      pen.text((xx + px) / 2, top - 14, 'shortcut', 'm-strong', {size: wide ? 16 : 14}); pen.circle(px, py, r, 'il-node'); pen.text(px, py + 7, '+', 'm-strong', {size: 22}); pen.circle(xx, xy, r, 'il-node is-x'); pen.text(xx, xy + 6, 'x', 'm-input m-strong', {size: 19});
      if (s.shortcut < 1) return;
      const [zero0, by, unit, gap] = m.bars, rows = [['from the shortcut', incoming, 'il-part'], ...(s.learned === 1 ? [['from the learned path', incoming * s.slope, incoming * s.slope < 0 ? 'il-part is-against' : 'il-part'], ['arrives at x', arrives(s.slope), 'il-total']] : [])];
      pen.line(zero0, by - 18, zero0, by + gap * rows.length - 22, 'm-axis');
      rows.forEach(([name, value, cls], i) => { const y = by + i * gap, width = Math.abs(value) * unit; pen.text(zero0 - (value < 0 ? width + 10 : 12), y + 5, wide || i !== 1 ? name : 'learned path', i === 2 ? 'm-loss m-strong' : '', {anchor: 'end', size: wide ? 16 : 13}); pen.rect(value < 0 ? zero0 - width : zero0, y - 11, Math.max(1.5, width), 22, cls, {'data-mark': `part-${i}`}); pen.text(value < 0 ? zero0 + 10 : zero0 + width + 10, y + 6, show(value), i === 2 ? 'm-loss m-strong' : 'm-strong', {anchor: 'start', size: i === 2 ? (wide ? 22 : 19) : wide ? 17 : 15, value: `value-${i}`}); });
    }
  };
});
