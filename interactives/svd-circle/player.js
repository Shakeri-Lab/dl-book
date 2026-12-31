// Inside a matrix: turn, stretch, turn. Dropping the weaker stretch leaves a simple copy.
//
// The tracked objects are two arrows on the unit circle, the directions that are stretched
// most and least. The panel's data-* attributes hold the chapter's two angles and singular
// values; every frame applies the factors reached so far to the same circle.
window.BookScene('svd-circle-excerpt', ({root, numbers, span}) => {
  const [leftTurn] = numbers('leftAngleDegrees'), [rightTurn] = numbers('rightAngleDegrees'), [strong, weak] = JSON.parse(root.dataset.singularValues), [count] = numbers('sampleCount');
  const turn = ([x, y], degrees) => { const a = degrees * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [c * x - s * y, s * x + c * y]; };
  const map = (p, s) => { const q = turn(p, -rightTurn * s.first); return turn([q[0] * (1 + (strong - 1) * s.stretch), q[1] * (1 + (weak - 1) * s.stretch) * s.keep], leftTurn * s.second); };
  const directions = [turn([1, 0], rightTurn), turn([0, 1], rightTurn)];
  const steps = [
    {name: 'Predict', caption: 'A matrix turns this circle into a tilted ellipse. What does it do inside?'},
    {name: 'Turn', caption: 'First it turns the circle, so that the two arrows lie on the axes.'},
    {name: 'Stretch', caption: `Then it stretches: ${strong} times along one axis, ${weak} time along the other.`},
    {name: 'Turn', caption: 'Then it turns the result. Every matrix is a turn, a stretch and a turn.'},
    {name: 'Drop', caption: 'Drop the weaker stretch, and the ellipse collapses to a line.'},
    {name: 'Takeaway', caption: 'Keeping only the strongest stretch gives the closest simple copy of the matrix.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 320], font: 15, center: [246, 166], unit: 72, list: [540, 96, 52]},
      narrow: {viewBox: [330, 330], font: 15.5, center: [165, 196], unit: 49, list: null}
    },
    lit: {'sc-first': [1], 'sc-stretch': [2, 4, 5], 'sc-second': [3]},
    state: (step, f) => ({first: step < 1 ? 0 : step === 1 ? span(f, 0.1, 0.8) : 1, stretch: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.8) : 1, second: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.8) : 1, keep: step < 4 ? 1 : step === 4 ? 1 - span(f, 0.15, 0.8) : 0}),
    publish: s => ({first: map(directions[0], s).map(v => v.toFixed(6)).join(' '), second: map(directions[1], s).map(v => v.toFixed(6)).join(' ')}),
    label: (s, step) => ['A circle with two marked directions.', 'The circle, turned so that both directions lie on the axes.', `An ellipse, ${strong} long and ${weak} high.`, 'The same ellipse, tilted.', 'The ellipse has collapsed to a line.', 'A line inside the dashed outline of the full ellipse.'][step],
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [cx, cy] = m.center, at = ([x, y]) => [cx + x * m.unit, cy - y * m.unit];
      const outline = state => 'M' + Array.from({length: count}, (_, i) => { const a = 2 * Math.PI * i / (count - 1); return at(map([Math.cos(a), Math.sin(a)], state)).map(v => v.toFixed(1)).join(' '); }).join('L') + 'Z';
      const reach = wide ? 3.3 : 3.25, high = wide ? 2.15 : 2.1;
      pen.line(cx - reach * m.unit, cy, cx + reach * m.unit, cy, 'm-axis'); pen.line(cx, cy - high * m.unit, cx, cy + high * m.unit, 'm-axis');
      const full = {first: 1, stretch: 1, second: 1, keep: 1};
      if (step === 0 || s.keep < 1) pen.path(outline(full), 'sc-ghost');
      pen.path(outline(s), s.keep === 0 ? 'sc-shape is-line' : 'sc-shape', {'data-mark': 'shape'});
      directions.forEach((d, i) => {
        const [x, y] = map(d, s), length = Math.hypot(x, y), cls = i ? 'sc-weak' : 'sc-strong';
        if (i && s.keep < 1) {
          const lost = map(d, full); pen.line(...at([0, 0]), ...at(lost), 'sc-lost', {'data-mark': 'lost'});
          const [tx, ty] = at(lost); pen.text(tx + 2, ty - 10, `dropped: ${weak}`, 'sc-lost-text m-strong', {anchor: 'end', value: 'lost'});
        }
        if (length > 0.03) pen.arrow(...at([0, 0]), ...at([x, y]), cls, {head: 11, 'data-mark': cls});
        if (length > 0.6 && (s.stretch === 0 || s.stretch === 1)) {
          const text = s.stretch ? `× ${i ? weak : strong}` : '1', away = 18 / m.unit, ux = x / length, uy = y / length;
          if (!(i && s.keep < 1)) { const [tx, ty] = at([x + ux * away, y + uy * away]); pen.text(Math.min(tx + (i && Math.abs(ux) < 0.02 ? 20 : 0), m.viewBox[0] - (wide ? 200 : 16)), ty + 6 + (i || Math.abs(uy) > 0.02 ? 0 : wide ? -16 : -26), text, i ? 'sc-weak-text m-strong' : 'sc-strong-text m-strong', {size: wide ? 18 : 16, value: cls}); }
        }
      });
      const parts = [['turn', 1], [`stretch × ${strong}, × ${weak}`, 2], ['turn', 3]];
      parts.forEach(([name, at], i) => {
        const now = step === at || step >= 4 && at === 2, done = step >= at, label = step >= 4 && at === 2 ? `stretch × ${strong} only` : name;
        if (m.list) {
          const [x, y, gap] = m.list;
          pen.rect(x - 34, y - 26 + i * gap, 200, 40, now ? 'sc-chip is-now' : 'sc-chip', {rx: 6}); pen.text(x - 16, y + i * gap, String(i + 1), done ? 'm-strong' : 'm-note'); pen.text(x + 4, y + i * gap, done ? label : '', now ? 'm-strong' : '', {anchor: 'start', value: `part-${i}`});
        } else if (step >= 1) {
          const wideness = [66, 170, 66], left = [2, 74, 250][i];
          pen.rect(left, 6, wideness[i] + (i === 2 ? 12 : 0), 34, now ? 'sc-chip is-now' : 'sc-chip', {rx: 6}); pen.text(left + (wideness[i] + (i === 2 ? 12 : 0)) / 2, 28, done ? `${i + 1} ${label}` : String(i + 1), now ? 'm-strong' : 'm-note', {value: `part-${i}`});
        }
      });
    }
  };
});
