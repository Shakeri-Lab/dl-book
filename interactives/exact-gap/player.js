// The variational bound: what is missing below log p(x) is exactly the KL divergence of the guess.
//
// Above, two bells over the hidden value z: the true posterior and the guess q. Below, one bar of
// fixed length, cut into the bound and the gap. The tracked object is the cut. The model, the
// observation and the mismatched guess are the chapter's; between them q moves in a straight line in
// its center and in the logarithm of its variance.
window.BookScene('exact-gap-excerpt', ({numbers, span, num}) => {
  const [x] = numbers('observed'), [noise] = numbers('noise'), [m0, v0] = numbers('guess'), [half] = numbers('stop'), [left, right] = numbers('range'), [low] = numbers('scale');
  const truth = [x / (1 + noise), noise / (1 + noise)], evidence = -0.5 * (Math.log(2 * Math.PI * (1 + noise)) + x * x / (1 + noise)), guess = t => [m0 + (truth[0] - m0) * t, v0 * (truth[1] / v0) ** t], gap = t => { const [m, v] = guess(t); return 0.5 * (Math.log(truth[1] / v) + (v + (m - truth[0]) ** 2) / truth[1] - 1); }, bell = (z, [m, v]) => Math.exp(-((z - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v), show = v => { const s = v.toFixed(2); return (Number(s) === 0 ? '0' : s).replace('-', '−'); };
  const steps = [
    {name: 'Predict', caption: 'The bound always stays below the value we want. What exactly is missing?'},
    {name: 'Truth', caption: 'Our guess q for the hidden value misses the true bell, the dashed one.'},
    {name: 'Gap', caption: `How far it misses, the KL divergence, is exactly the missing part: ${show(gap(0))}.`},
    {name: 'Move', caption: 'Move q toward the truth. The gap shrinks, and the bound rises by as much.'},
    {name: 'Touch', caption: 'When q is the true bell, the gap is 0 and the bound is tight.'},
    {name: 'Takeaway', caption: 'With the model fixed, raising the bound pulls the guess onto the truth.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 330], font: 16, from: 12, to: 701, base: 186, unit: 150, bar: [246, 42]},
      narrow: {viewBox: [330, 340], font: 13.5, from: 6, to: 324, base: 176, unit: 140, bar: [250, 38]}
    },
    lit: {'eg-miss': [2, 3]},
    state: (step, f) => ({t: step < 3 ? 0 : step === 3 ? half * span(f, 0.1, 0.7) : step === 4 ? half + (1 - half) * span(f, 0.05, 0.55) : 1, truth: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : 1, named: step >= 2 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.t, set: (s, t) => ({t, truth: 1, named: 1, asked: false}), text: t => `gap ${show(gap(t))}`},
    publish: s => ({guess: s.t, bound: evidence - gap(s.t), gap: gap(s.t)}),
    label: s => `The value we want is ${show(evidence)} and the bound is ${show(evidence - gap(s.t))}.` + (s.named ? ` The gap of ${show(gap(s.t))} is the KL divergence from the guess to the true bell.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, X = z => m.from + (z - left) / (right - left) * (m.to - m.from), grid = Array.from({length: 121}, (_, i) => left + (right - left) * i / 120), q = guess(s.t), curve = b => grid.map(z => `${num(X(z))} ${num(m.base - m.unit * bell(z, b))}`).join('L');
      pen.path(`M${curve(q)}Z`, 'eg-guess', {'data-mark': 'guess'}); if (s.truth > 0) pen.path(`M${curve(truth)}`, 'eg-truth', {opacity: s.truth, 'data-mark': 'truth'}); pen.line(m.from, m.base, m.to, m.base, 'm-axis'); pen.text(m.to, m.base + 20, wide ? 'hidden value z' : 'hidden z', 'm-note', {anchor: 'end', size: m.font});
      // The names stand on the outer sides of the two bells, so they never meet; past the truth they change sides.
      const past = q[0] > truth[0] + 0.02 ? 1 : -1, name = (b, dir, text, cls, id) => { const z = b[0] + dir * 1.05 * Math.sqrt(b[1]); pen.text(X(z) + dir * (wide ? 11 : 8), m.base - m.unit * bell(z, b) - (wide ? 6 : 12), text, `${cls} m-strong eg-halo`, {anchor: dir < 0 ? 'end' : 'start', size: m.font, value: id}); };
      name(q, past, wide ? 'our guess q' : 'guess q', 'm-param', 'guess'); if (s.truth === 1) name(truth, -past, wide ? 'the true bell p(z | x)' : 'true p(z | x)', 'm-target', 'truth');
      const [y, h] = m.bar, V = v => m.from + (v - low) / (evidence - low) * (m.to - m.from - (wide ? 3 : 2)), wall = V(evidence), cut = V(evidence - gap(s.t)), mid = y + h / 2 + 6;
      pen.rect(m.from, y, cut - m.from, h, 'eg-bound', {'data-mark': 'bound'}); pen.text(m.from + (wide ? 12 : 7), mid, `bound ${show(evidence - gap(s.t))}`, 'eg-on m-strong', {anchor: 'start', size: wide ? 18 : 14.2, value: 'bound'});
      if (wall - cut > 0.5) pen.rect(cut, y, wall - cut, h, s.asked ? 'eg-open' : 'eg-gap', {'data-mark': 'gap'}); if (s.asked) pen.text((cut + wall) / 2, mid + 5, '?', 'm-strong', {size: 28}); else { const inside = wall - cut > (wide ? 96 : 74), text = s.named ? `gap ${show(gap(s.t))}` : 'gap'; if (inside) pen.text((cut + wall) / 2, mid, text, 'eg-on m-strong', {size: wide ? 18 : 15, value: 'gap'}); else pen.text(wall - 7, y + h + (wide ? 24 : 21), text, 'm-loss m-strong', {anchor: 'end', size: wide ? 18 : 15, value: 'gap'}); }
      pen.line(wall, y - 12, wall, y + h + 6, 'eg-wall'); pen.text(m.to, y - 19, `${wide ? 'the value we want: ' : 'wanted: '}log p(x) = ${show(evidence)}`, 'm-strong', {anchor: 'end', size: m.font, value: 'evidence'}); pen.text(m.from, y + h + (wide ? 24 : 21), `the bar starts at ${show(low).replace('.00', '')}`, 'm-note', {anchor: 'start', size: wide ? 15 : 13.5});
    }
  };
});
