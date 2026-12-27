// The hidden layer moves the points; the straight line that separates them never moves.
//
// The tracked objects are the points on the wrong side of the line. The panel's data-*
// attributes hold the two moons and a declared four-unit hidden layer. The horizontal
// coordinate is the readout direction, so the line is vertical and fixed throughout.
window.BookScene('feature-space-excerpt', ({root, numbers, span}) => {
  const [perMoon] = numbers('perMoon'), radii = numbers('radii'), [ox, oy] = numbers('moonOffset'), hidden = JSON.parse(root.dataset.hidden), hiddenBias = numbers('hiddenBias'), readout = numbers('readout'), [readoutBias] = numbers('readoutBias'), second = numbers('secondAxis');
  const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0), norm = Math.hypot(...readout), unit = readout.map(v => v / norm), cut = -readoutBias / norm;
  const cloud = [0, 1].flatMap(moon => Array.from({length: perMoon}, (_, i) => {
    const t = i * Math.PI / (perMoon - 1), r = radii[i % radii.length], x = r * Math.cos(t), y = r * Math.sin(t);
    return moon ? {one: true, x: ox - x, y: oy - y} : {one: false, x, y};
  }));
  // bend 0 leaves the layer linear and the plane undistorted; bend 1 is the ReLU.
  const place = bend => {
    const raw = cloud.map(p => { const phi = hidden.map((row, i) => { const z = row[0] * p.x + row[1] * p.y + hiddenBias[i]; return z >= 0 ? z : (1 - bend) * z; }); return {one: p.one, across: dot(phi, unit), up: dot(phi, second)}; });
    const mean = raw.reduce((sum, p) => sum + p.up, 0) / raw.length;
    return raw.map(p => ({...p, up: p.up - mean, wrong: p.one !== p.across > cut}));
  };
  const wrong = list => list.filter(p => p.wrong).length, before = wrong(place(0));
  const ends = [place(0), place(1)].flat(), left = Math.min(...ends.map(p => p.across)), right = Math.max(...ends.map(p => p.across)), low = Math.min(...ends.map(p => p.up)), high = Math.max(...ends.map(p => p.up));
  const steps = [
    {name: 'Predict', caption: 'Two interleaved moons and one straight line. Can the line separate them?'},
    {name: 'Line', caption: `Not here: ${before} of the ${cloud.length} points are on the wrong side.`},
    {name: 'Move', caption: 'Now the hidden layer moves the points. The line stays where it is.'},
    {name: 'Separate', caption: 'Every point has reached its own side. The line never moved or bent.'},
    {name: 'Takeaway', caption: 'The hidden layer rearranges the points until one straight line is enough.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 360], font: 15, box: [60, 44, 593, 296], r: 7},
      narrow: {viewBox: [330, 340], font: 13.5, box: [12, 62, 306, 262], r: 5.4}
    },
    lit: {'fs-move': [2, 3, 4]},
    state: (step, f) => ({bend: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.9) : 1, count: step === 0 ? 0 : 1}),
    publish: s => ({bend: s.bend, wrong: wrong(place(s.bend))}),
    label: s => `${cloud.length} points in two classes and one fixed vertical line.` + (s.count ? ` ${wrong(place(s.bend))} are on the wrong side.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [bx, by, bw, bh] = m.box, X = v => bx + 14 + (v - left) / (right - left) * (bw - 28), Y = v => by + bh - 14 - (v - low) / (high - low) * (bh - 28);
      const spots = place(s.bend);
      pen.rect(bx, by, X(cut) - bx, bh, 'fs-side is-zero'); pen.rect(X(cut), by, bx + bw - X(cut), bh, 'fs-side is-one');
      pen.line(X(cut), by - 4, X(cut), by + bh + 4, 'fs-line', {'data-mark': 'line'});
      spots.forEach((p, i) => {
        const x = X(p.across), y = Y(p.up), size = m.r;
        if (p.one) pen.rect(x - size, y - size, 2 * size, 2 * size, 'fs-one', {rx: 1.5, 'data-mark': `p-${i}`}); else pen.circle(x, y, size, 'fs-zero', {'data-mark': `p-${i}`});
        if (s.count && p.wrong) pen.circle(x, y, size + 6, 'fs-wrong');
      });
      const top = by - (wide ? 18 : 14), key = wide ? top : top - 26;
      pen.circle(wide ? bx + 8 : bx + 8, key - 5, m.r, 'fs-zero'); pen.text(bx + 21, key, 'class 0', 'm-target', {anchor: 'start'});
      pen.rect(bx + 98 - m.r, key - 5 - m.r, 2 * m.r, 2 * m.r, 'fs-one', {rx: 1.5}); pen.text(bx + 111, key, 'class 1', 'm-target', {anchor: 'start'});
      if (wide) pen.text(X(cut), top + 6, 'the line', 'm-param m-strong'); else pen.text(X(cut) + 8, by + bh + 14, 'the line', 'm-param m-strong', {anchor: 'start'});
      if (s.count) { const n = wrong(spots); pen.text(bx + bw, top, n ? `${n} on the wrong side` : 'all on the right side', n ? 'fs-wrong-text m-strong' : 'm-pred m-strong', {anchor: 'end', value: 'wrong'}); }
    }
  };
});
