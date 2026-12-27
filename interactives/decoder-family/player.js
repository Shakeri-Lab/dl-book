// Many decoders fit the three observed codes exactly and disagree everywhere else.
//
// The tracked object is the decoded value at the new code 0.5. The panel's data-* attributes
// hold the chapter's codes, its multiple 0.8, the new code and the range of the plot.
window.BookScene('decoder-family-excerpt', ({numbers, span}) => {
  const codes = numbers('codes'), [far] = numbers('multiple'), [draw] = numbers('draw'), [z0, z1] = numbers('grid');
  const g = (z, a) => z * z + a * z * (z * z - 1), show = v => String(Number(v.toFixed(2))).replace('-', '−'), family = [0, far, -far];
  const steps = [
    {name: 'Predict', caption: 'A decoder is trained at three codes. Is it settled at the codes between them?'},
    {name: 'One decoder', caption: `This one hits all three targets. At the new code ${show(draw)} it gives ${show(g(draw, 0))}.`},
    {name: 'Another', caption: `This one hits them just as well, but at ${show(draw)} it gives ${show(g(draw, far))}.`},
    {name: 'A third', caption: `And this one gives ${show(g(draw, -far))}. The training error is 0 for all of them.`},
    {name: 'Takeaway', caption: 'Training settles the decoder at the codes it saw, not between them.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 340], font: 15, box: [60, 34, 560, 252], y: [-0.55, 2.35]},
      narrow: {viewBox: [330, 340], font: 13, box: [26, 36, 296, 248], y: [-0.55, 2.35]}
    },
    lit: {'df-other': [2, 3]},
    state: (step, f) => ({a: step < 2 ? 0 : step === 2 ? far * span(f, 0.08, 0.6) : step === 3 ? far - 2 * far * span(f, 0.08, 0.6) : -far, draw: step === 0 ? 0 : 1, kept: Math.max(0, step - 1), mine: false}),
    dial: {value: s => s.a, set: (s, a) => ({...s, a, draw: 1, mine: true}), text: a => `a = ${show(a)}, gives ${show(g(draw, a))}`},
    publish: s => ({a: Number(s.a.toFixed(6)), decoded: Number(g(draw, s.a).toFixed(6)), error: Math.max(...codes.map(z => Math.abs(g(z, s.a) - z * z)))}),
    label: s => 'A decoder curve through three observed codes.' + (s.draw ? ` At the new code ${show(draw)} it gives ${show(g(draw, s.a))}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [bx, by, bw, bh] = m.box, [low, high] = m.y, X = z => bx + (z - z0) / (z1 - z0) * bw, Y = v => by + (high - v) / (high - low) * bh;
      const curve = a => { let d = '', on = false; for (let i = 0; i <= 120; i++) { const z = z0 + (z1 - z0) * i / 120, v = g(z, a); if (v < low || v > high) { on = false; continue; } d += `${on ? 'L' : 'M'}${X(z).toFixed(1)} ${Y(v).toFixed(1)}`; on = true; } return d; };
      pen.line(bx, Y(0), bx + bw, Y(0), 'df-zero'); pen.line(bx, by + bh, bx + bw, by + bh, 'm-axis'); for (const z of codes) { pen.line(X(z), by + bh, X(z), by + bh + 6, 'm-axis'); pen.text(X(z), by + bh + 23, show(z), 'm-input m-strong'); }
      pen.text(bx + bw / 2, by + bh + 45, 'code z', 'm-input'); pen.text(bx - (wide ? 40 : 22), by - 14, 'decoded value', 'm-pred', {anchor: 'start'});
      if (s.draw) { pen.line(X(draw), by + 6, X(draw), by + bh, 'df-draw'); pen.text(X(draw), by + bh + 23, show(draw), 'm-strong'); pen.text(X(draw), by - 4, 'new code', 'm-strong'); }
      family.slice(0, s.kept).forEach((a, i) => { if (Math.abs(a - s.a) > 1e-9) { pen.path(curve(a), 'df-old', {'data-mark': `old-${i}`}); pen.circle(X(draw), Y(g(draw, a)), 5, 'df-old-dot'); } });
      pen.path(curve(s.a), 'df-curve', {'data-mark': 'curve'});
      for (const z of codes) pen.circle(X(z), Y(z * z), 11, 'df-target'); pen.text(X(codes[0]) - 16, Y(1) + 26, 'targets', 'm-target m-strong', {anchor: 'end'});
      if (s.draw) {
        const others = family.slice(0, s.kept).filter(a => Math.abs(a - s.a) > 1e-9); const labels = [...others.map(a => [g(draw, a), 'm-note', 14]), [g(draw, s.a), 'm-pred m-strong', wide ? 20 : 17]];
        labels.forEach(([v, cls, size]) => pen.text(X(draw) + 13, Y(v) + (cls === 'm-note' ? 5 : 7), show(v), `${cls} df-halo`, {anchor: 'start', size, value: cls === 'm-note' ? `kept-${show(v)}` : 'decoded'}));
        pen.circle(X(draw), Y(g(draw, s.a)), 8, 'df-value', {'data-mark': 'value'}); pen.text(X(codes[0]) - 16, Y(1) + 46, 'error 0', 'm-loss m-strong', {anchor: 'end', value: 'error'});
      }
    }
  };
});
