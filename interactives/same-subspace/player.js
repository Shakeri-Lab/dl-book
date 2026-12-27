// Turning the axes changes the two stored numbers and leaves the reconstructed point alone.
//
// The tracked object is the green point, which never moves. The panel's data-* attributes
// hold a made-up point of the plane and the angle of the turn. The code is read off the
// axes by projection, and the point is drawn by walking along the axes again.
window.BookScene('same-subspace-excerpt', ({numbers, span}) => {
  const [px, py] = numbers('point'), [turn] = numbers('turnDegrees');
  const axes = angle => { const a = angle * Math.PI / 180; return [[Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]]; };
  const code = angle => axes(angle).map(([x, y]) => px * x + py * y);
  const back = angle => { const [a, b] = axes(angle), [u, v] = code(angle); return [u * a[0] + v * b[0], u * a[1] + v * b[1]]; };
  const show = v => v.toFixed(2).replace('-', '−'), first = code(0), last = code(turn);
  const steps = [
    {name: 'Predict', caption: 'Two axes store a point as two numbers. If the axes turn, does it move?'},
    {name: 'Encode', caption: `The encoder reads the point off the axes: ${show(first[0])} and ${show(first[1])}.`},
    {name: 'Turn', caption: `Turn the axes. The numbers become ${show(last[0])} and ${show(last[1])}.`},
    {name: 'Decode', caption: 'The decoder walks these distances along the new axes and reaches the same point.'},
    {name: 'Takeaway', caption: 'Different codes can mean the same reconstruction. Compare reconstructions, not codes.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 330], font: 16, center: [190, 168], unit: 205, table: [440, 96, 56]},
      narrow: {viewBox: [330, 446], font: 14, center: [160, 160], unit: 198, table: [18, 356, 32]}
    },
    lit: {'ss-encode': [2], 'ss-decode': [3]},
    state: (step, f) => ({angle: step < 2 ? 0 : step === 2 ? turn * span(f, 0.1, 0.8) : turn, read: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.7) : 1, walk: step === 3 ? 2 * span(f, 0.08, 0.7) : step === 4 ? 2 : 0}),
    publish: s => ({code: code(s.angle).map(v => v.toFixed(6)).join(' '), rebuilt: back(s.angle).map(v => v.toFixed(6)).join(' ')}),
    label: s => `A point on a plane with two axes` + (s.angle ? `, turned by ${Math.abs(Math.round(s.angle))} degrees` : '') + (s.read === 1 ? `. Its code is ${show(code(s.angle)[0])} and ${show(code(s.angle)[1])}.` : '.'),
    picture(s, m, pen, step) {
      const [cx, cy] = m.center, at = ([x, y]) => [cx + x * m.unit, cy - y * m.unit], [a, b] = axes(s.angle), [u, v] = code(s.angle), wide = m.viewBox[0] > 600;
      const long = 0.7, tick = ([x, y], k) => [x * k, y * k];
      if (s.angle) for (const d of [[1, 0], [0, 1]]) pen.line(...at(tick(d, -long)), ...at(tick(d, long)), 'ss-old');
      [a, b].forEach((d, i) => {
        pen.line(...at(tick(d, -long)), ...at([0, 0]), 'ss-axis'); pen.arrow(...at([0, 0]), ...at(tick(d, long)), 'ss-axis', {head: 11});
        const [tx, ty] = at(tick(d, long + 0.055)); pen.text(tx, ty + 5, `${i + 1}`, 'm-strong', {value: `axis-${i}`});
      });
      const feet = [tick(a, u), tick(b, v)];
      if (s.read) feet.forEach((foot, i) => {
        const from = at([px, py]), to = at(foot); pen.line(...from, from[0] + (to[0] - from[0]) * s.read, from[1] + (to[1] - from[1]) * s.read, 'ss-drop');
        if (s.read === 1 && !s.walk) { pen.line(...at([0, 0]), ...to, `ss-part is-${i}`); pen.circle(...to, 5, `ss-foot is-${i}`, {'data-mark': `foot-${i}`}); }
      });
      if (s.walk) {
        const one = Math.min(1, s.walk), two = Math.max(0, s.walk - 1), corner = feet[0];
        pen.arrow(...at([0, 0]), ...at(tick(corner, one)), 'ss-part is-0', {head: 11});
        if (two > 0) pen.arrow(...at(corner), ...at([corner[0] + feet[1][0] * two, corner[1] + feet[1][1] * two]), 'ss-part is-1', {head: 11, 'data-mark': 'walk'});
      }
      const [x, y] = at(back(s.angle)); pen.circle(x, y, 9, 'ss-point', {'data-mark': 'point'}); pen.text(wide ? x + 16 : x, y + (wide ? -10 : -16), 'the point', 'm-pred m-strong', {anchor: wide ? 'start' : 'middle'});
      if (s.read < 1) return;
      const [tx, ty, gap] = m.table, columns = wide ? [tx, tx + 140, tx + 222] : [tx, tx + 160, tx + 246];
      pen.text(columns[0], ty - (wide ? 44 : 30), 'the code', 'm-strong', {anchor: 'start'}); pen.text(columns[1], ty - (wide ? 44 : 30), 'axis 1', 'ss-one m-strong'); pen.text(columns[2], ty - (wide ? 44 : 30), 'axis 2', 'ss-two m-strong');
      const row = (i, name, values, now) => { pen.text(columns[0], ty + i * gap, name, now ? '' : 'm-note', {anchor: 'start'}); values.forEach((value, k) => pen.text(columns[k + 1], ty + i * gap, show(value), now ? `m-strong ${k ? 'ss-two' : 'ss-one'}` : 'm-note', {size: wide ? 19 : 16, value: `code-${i}-${k}`})); };
      row(0, 'first axes', first, !s.angle); if (s.angle) row(1, 'turned axes', [u, v], true);
      if (s.walk === 2) pen.text(columns[0], ty + 2 * gap + 4, 'the point: unchanged', 'm-pred m-strong', {anchor: 'start', value: 'verdict'});
    }
  };
});
