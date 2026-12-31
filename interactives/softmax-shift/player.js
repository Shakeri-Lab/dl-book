// Adding the same number to every score multiplies every power by one factor, which cancels.
//
// Four scores stand on a ruler. Their powers of e lie end to end as one strip, and the same strip
// brought to a fixed length gives the probabilities. The tracked objects are the four parts of the
// strip. The panel's data-* attributes hold the chapter's four scores and its shift of 100;
// everything else is computed here.
window.BookScene('softmax-shift-excerpt', ({numbers, span}) => {
  const scores = numbers('logits'), [far] = numbers('shift'), [near] = numbers('smallShift'), least = Math.min(...scores), most = Math.max(...scores);
  const total = c => scores.reduce((sum, o) => sum + Math.exp(o + c), 0), share = scores.map(o => Math.exp(o - most)), whole = share.reduce((a, b) => a + b, 0), parts = share.map(v => v / whole);
  const percent = v => `${Math.round(100 * v)}%`, show = v => v.toFixed(1), plain = v => String(Number(v.toFixed(1))).replace('-', '−'), factor = Math.exp(near).toFixed(1);
  const steps = [
    {name: 'Predict', caption: `Add ${far} to all four scores. Which probability changes?`},
    {name: 'Softmax', caption: 'Softmax raises e to each score. A class gets its part of the total.'},
    {name: 'Add 1', caption: `Start small and add ${near}. Every piece grows ${factor} times.`},
    {name: 'Cancel', caption: `The total grew ${factor} times as well, so every class keeps its part.`},
    {name: `Add ${far}`, caption: `Add ${far}: enormous pieces, and still the same parts.`},
    {name: 'Takeaway', caption: 'Softmax sees only the differences between scores, not their level.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 336], font: 16, x: 12, long: 688, ruler: [84, 30], names: [54, 54], title: [24, 160, 256], strip: [172, 40], share: [268, 40]},
      narrow: {viewBox: [330, 346], font: 13.5, x: 4, long: 322, ruler: [92, 30], names: [62, 45], title: [20, 166, 262], strip: [176, 36], share: [272, 36]}
    },
    lit: {'sm-power': [2, 4], 'sm-total': [3]},
    state: (step, f) => ({
      shift: step < 2 ? 0 : step === 2 ? near * span(f, 0.1, 0.6) : step === 3 ? near : step === 4 ? near + (far - near) * span(f, 0.05, 0.5) : far,
      grown: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : 1,
      // The strip comes down to the fixed length: once for the first scores, once after adding 1.
      drop: step === 1 ? span(f, 0.5, 0.85) : step === 3 ? span(f, 0.1, 0.65) : step === 0 || step === 2 ? 0 : 1, old: step === 2 || step === 3 ? 1 : 0
    }),
    publish: s => ({shift: s.shift, probabilities: parts.map(v => v.toFixed(6)).join(' ')}),
    label: s => `Four scores: ${scores.map(o => plain(o + s.shift)).join(', ')}.` + (s.drop === 1 || s.old ? ` The probabilities are ${parts.map(percent).join(', ')}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, unit = m.long / (most - least + 1.2), X = v => m.x + (v - least + 0.6) * unit, end = m.x + m.long, [ry, rh] = m.ruler, size = wide ? 17 : 14.5, drawn = s.shift <= near + 1e-9;
      const row = (i, name) => pen.text(m.x, m.title[i], name, 'm-strong', {anchor: 'start', size});
      // The ruler slides under the four pins, so their distances stay as they are.
      row(0, 'scores'); if (s.shift > 0) pen.text(end, m.title[0], `+ ${s.shift < near ? plain(s.shift) : Math.round(s.shift)} for all four`, 'm-param m-strong', {anchor: 'end', size, value: 'shift'});
      pen.rect(m.x, ry, m.long, rh, 'sm-ruler', {rx: 3}); for (let v = Math.ceil(2 * (least - 0.6 + s.shift)) / 2; v < most + 0.6 + s.shift; v += 0.5) pen.line(X(v - s.shift), ry, X(v - s.shift), ry + (v % 1 ? 5 : 8), 'm-axis');
      scores.forEach((o, i) => { const x = X(o), high = m.names[i === 3 ? 1 : 0]; pen.line(x, high + 6, x, ry, 'sm-stem'); pen.text(x, high, `class ${i + 1}`, 'm-strong', {size: wide ? 16 : 13.4}); pen.circle(x, ry - 9, wide ? 8 : 7, `sm-c${i}`, {'data-mark': `pin-${i}`}); pen.text(x, ry + rh - 6, plain(o + s.shift), 'm-strong', {size: wide ? 16.5 : 14, value: `score-${i}`}); });
      // One strip: four pieces end to end, from x, all of them `long` pixels.
      const strip = (y, h, long, id, opacity = 1) => { let at = m.x; parts.forEach((p, i) => { pen.rect(at, y, p * long, h, `sm-piece sm-c${i}`, {opacity, 'data-mark': `${id}-${i}`}); at += p * long; }); };
      const [sy, sh] = m.strip, [py, ph] = m.share, long = drawn ? m.long * total(s.shift) / total(near) : m.long;
      if (s.grown > 0) { row(1, wide ? 'e to each score, end to end' : 'e to each score'); strip(sy, sh, long * s.grown, 'power'); if (s.grown === 1) pen.text(end, m.title[1], drawn ? `total ${show(total(s.shift))}` : s.shift < far ? wide ? 'drawn smaller' : 'shrunk' : `total over 10<tspan dy="-7" font-size="${wide ? 13 : 12}">${Math.floor(Math.log10(total(far)))}</tspan><tspan dy="7">${wide ? ', drawn smaller' : ', shrunk'}</tspan>`, drawn ? 'm-strong' : 'm-note m-strong', {anchor: 'end', size, value: 'total'}); }
      row(2, wide ? 'probability: the part of the total' : 'probability: part of the total'); pen.rect(m.x, py, m.long, ph, 'sm-frame');
      if (s.old) strip(py, ph, m.long, 'share', 0.35);
      if (s.drop > 0) { const t = s.drop; strip(sy + (py - sy) * t, sh + (ph - sh) * t, long + (m.long - long) * t, s.old ? 'copy' : 'share'); }
      if (s.drop === 1 || s.old) { let at = m.x; parts.forEach((p, i) => { pen.text(at + p * m.long / 2 + (wide || p > 0.05 ? 0 : 4), py + ph + (wide ? 21 : 19), percent(p), 'm-strong', {size: wide ? 18 : 13.4, value: `share-${i}`}); if (wide && p > 0.1 && s.drop === 1) pen.text(at + p * m.long / 2, py + ph / 2 + 6, `class ${i + 1}`, 'sm-on m-strong', {size: 15.5}); at += p * m.long; }); }
      if (step === 0) pen.text(m.x + m.long / 2, py + ph / 2 + 9, '?', 'm-strong', {size: 28});
    }
  };
});
