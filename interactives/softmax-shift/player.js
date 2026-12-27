// Adding the same number to every score multiplies every power by one factor, which cancels.
//
// Read each column downwards: score, e to that score, probability. The tracked objects are
// the four probability bars, which keep their height. The panel's data-* attributes hold the
// chapter's four scores and its shift of 100; everything else is computed here.
window.BookScene('softmax-shift-excerpt', ({numbers, span}) => {
  const scores = numbers('logits'), [far] = numbers('shift'), [near] = numbers('smallShift');
  const powers = c => scores.map(o => Math.exp(o + c)), total = c => powers(c).reduce((a, b) => a + b, 0), share = c => { const top = Math.max(...scores), list = scores.map(o => Math.exp(o - top)), sum = list.reduce((a, b) => a + b, 0); return list.map(v => v / sum); };
  const percent = v => `${Math.round(100 * v)}%`, show = v => v >= 10 ? v.toFixed(1) : v.toFixed(2), plain = v => String(Number(v.toFixed(1))).replace('-', '−'), factor = Math.exp(near).toFixed(1);
  const steps = [
    {name: 'Predict', caption: `Add ${far} to all four scores. Which probability changes?`},
    {name: 'Softmax', caption: 'Softmax raises e to each score and divides by the total.'},
    {name: 'Add 1', caption: `Start small and add ${near}. Every power of e grows ${factor} times.`},
    {name: 'Cancel', caption: `The total also grew ${factor} times, so every probability stays the same.`},
    {name: `Add ${far}`, caption: `Adding ${far} makes the powers enormous, but the common factor cancels again.`},
    {name: 'Takeaway', caption: 'Softmax sees only the differences between scores, not their level.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 336], font: 16, at: [210, 318, 426, 534], sum: 650, left: 16, half: 28, rows: [66, 206, 318], tall: 96, low: 84},
      narrow: {viewBox: [330, 392], font: 13, at: [98, 148, 198, 248], sum: 302, left: 0, half: 17, rows: [66, 226, 366], tall: 110, low: 100}
    },
    lit: {'sm-power': [2, 4], 'sm-total': [3]},
    state: (step, f) => ({
      shift: step < 2 ? 0 : step === 2 ? near * span(f, 0.1, 0.6) : step === 3 ? near : step === 4 ? near + (far - near) * span(f, 0.05, 0.45) : far,
      grown: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.45) : 1, share: step === 0 ? 0 : step === 1 ? span(f, 0.5, 0.9) : 1, marks: step >= 2 ? 1 : 0
    }),
    publish: s => ({shift: s.shift, probabilities: share(s.shift).map(v => v.toFixed(6)).join(' ')}),
    label: s => `Four scores: ${scores.map(o => plain(o + s.shift)).join(', ')}.` + (s.share === 1 ? ` The probabilities are ${share(s.shift).map(percent).join(', ')}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [r0, r1, r2] = m.rows, size = wide ? 16 : 13, scale = (m.tall - 16) / Math.exp(Math.max(...scores) + near), drawn = s.shift <= near + 1e-9, big = wide ? 18 : 14.5;
      const rowName = (y, name) => pen.text(m.left, y, name, 'm-strong', {anchor: 'start', size});
      rowName(r0, 'score'); if (s.grown) rowName(r1 - 20, wide ? 'e to the score' : '<tspan font-size="18">e</tspan><tspan dy="-7">score</tspan>'); if (s.share) rowName(r2 - 20, 'probability');
      if (s.grown === 1) pen.text(m.sum, 24, 'total', 'm-strong', {size});
      scores.forEach((o, i) => {
        const x = m.at[i], list = powers(s.shift), p = share(s.shift);
        pen.text(x, 24, `class ${i + 1}`, 'm-target m-strong', {size: wide ? 16 : 12.5});
        pen.text(x, r0, plain(o + s.shift), 'm-input m-strong', {size: big, value: `score-${i}`});
        if (s.grown && drawn) {
          const h = list[i] * scale * s.grown; pen.line(x - m.half, r1, x + m.half, r1, 'm-axis'); pen.rect(x - m.half, r1 - h, 2 * m.half, h, 'sm-power-bar', {'data-mark': `power-${i}`});
          if (s.grown === 1) pen.text(x, r1 - h - 6, show(list[i]), '', {size, value: `power-${i}`});
        }
        if (s.share) {
          const h = p[i] * m.low * s.share; pen.line(x - m.half, r2, x + m.half, r2, 'm-axis'); pen.rect(x - m.half, r2 - h, 2 * m.half, h, 'sm-share', {'data-mark': `share-${i}`});
          if (s.marks) pen.line(x - m.half - 6, r2 - h, x + m.half + 6, r2 - h, 'sm-before');
          if (s.share === 1) pen.text(x, r2 - h - 7, percent(p[i]), 'm-pred m-strong', {size: big, value: `share-${i}`});
        }
      });
      if (s.grown === 1 && drawn) pen.text(m.sum, r1 - 20, show(total(s.shift)), 'm-strong', {size: big, value: 'total'});
      if (s.share === 1) pen.text(m.sum, r2 - 20, '100%', 'm-pred m-strong', {size: big});
      if (!drawn && s.shift === far) { const mid = (m.at[0] + m.at[3]) / 2, digits = Math.floor(Math.log10(powers(far)[2])); pen.text(mid, r1 - 40, wide ? 'every power is multiplied by e<tspan dy="-7" font-size="13">100</tspan>' : 'every power × e<tspan dy="-7" font-size="12">100</tspan>', 'm-strong', {size}); pen.text(mid, r1 - 16, `more than 10<tspan dy="-7" font-size="${wide ? 13 : 12}">${digits}</tspan><tspan dy="7">, too tall to draw</tspan>`, 'm-note', {size: wide ? 15 : 13}); }
      if (s.marks) pen.text(m.at[3] + m.half + 12, r2 - share(0)[3] * m.low + 5, wide ? 'before' : '', 'm-note', {anchor: 'start', size: 13});
      if (s.shift > 0) pen.text(m.left, r0 + (wide ? 22 : 18), `+ ${s.shift < near ? plain(s.shift) : Math.round(s.shift)}`, 'm-param m-strong', {anchor: 'start', size: big, value: 'shift'});
    }
  };
});
