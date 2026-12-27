// A padding score of zero still wins weight; minus infinity wins none.
//
// Read each column downwards: score, e to that score, share of the total. The tracked
// objects are the two padding columns. The panel's data-* attributes hold the chapter's
// query and four keys; scores, powers and weights are computed here.
window.BookScene('mask-before-softmax-excerpt', ({root, span}) => {
  const query = JSON.parse(root.dataset.query), keys = JSON.parse(root.dataset.keys), real = JSON.parse(root.dataset.valid);
  const raw = keys.map(key => key.reduce((sum, v, i) => sum + v * query[i], 0) / Math.sqrt(query.length));
  const weights = pad => { const list = raw.map((s, i) => real[i] ? Math.exp(s) : pad), sum = list.reduce((a, b) => a + b, 0); return {list, share: list.map(v => v / sum)}; };
  const show = v => (Math.abs(v) < 5e-13 ? '0' : v.toFixed(2)).replace('-', '−'), percent = v => `${Math.round(100 * v)}%`;
  const lost = pad => weights(pad).share.reduce((sum, v, i) => sum + (real[i] ? 0 : v), 0);
  const steps = [
    {name: 'Predict', caption: 'Two real words and two padding slots. Does a score of 0 shut padding out?'},
    {name: 'Zero', caption: 'Try it: set both padding scores to 0.'},
    {name: 'Power', caption: 'Softmax raises e to each score. For a score of 0, that gives 1.'},
    {name: 'Share', caption: `Divide each value by the total. Padding takes ${percent(lost(1))} of the weight.`},
    {name: 'Minus infinity', caption: 'Now set the padding scores to minus infinity. Their powers of e become 0.'},
    {name: 'Takeaway', caption: 'Padding needs a score of minus infinity, not 0. Only then is its weight 0.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 336], font: 16, at: [230, 350, 500, 620], left: 16, wide: 62, rows: [72, 196, 312], tall: 76},
      narrow: {viewBox: [330, 392], font: 13.5, at: [104, 164, 230, 290], left: 0, wide: 38, rows: [76, 224, 362], tall: 88}
    },
    lit: {'mb-power': [2, 4], 'mb-share': [3]},
    state: (step, f) => ({
      score: step === 0 ? 'raw' : step < 4 ? 'zero' : 'masked', power: step < 2 ? 0 : step === 2 ? span(f, 0.08, 0.6) : 1,
      share: step < 3 ? 0 : step === 3 ? span(f, 0.08, 0.6) : 1, pad: step < 4 ? 1 : step === 4 ? 1 - span(f, 0.2, 0.75) : 0
    }),
    publish: s => ({score: s.score, padding: s.share ? lost(s.pad) : 'none'}),
    label: s => `Two words and two padding slots. The padding scores are ${s.score === 'raw' ? 'not set yet' : s.score === 'zero' ? '0' : 'minus infinity'}.` + (s.share === 1 ? ` Padding holds ${percent(lost(s.pad))} of the weight.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [r0, r1, r2] = m.rows, {list, share} = weights(s.pad), pads = m.at.filter((_, i) => !real[i]);
      const half = m.wide / 2 + (wide ? 16 : 10);
      pen.rect(pads[0] - half, 6, pads[pads.length - 1] - pads[0] + 2 * half, r2 + 18, 'mb-pad', {rx: 6});
      const rowName = (y, name) => pen.text(m.left, y, name, 'm-strong', {anchor: 'start', size: wide ? 16 : 13});
      rowName(r0, 'score'); if (s.power) rowName(r1 - 24, wide ? 'e to the score' : '<tspan font-size="18">e</tspan><tspan dy="-7">score</tspan>'); if (s.share) rowName(r2 - 24, 'weight');
      m.at.forEach((x, i) => {
        const pad = !real[i];
        pen.text(x, 28, pad ? 'padding' : `word ${i + 1}`, pad ? 'm-note' : 'm-input m-strong', {size: wide ? 16 : 13});
        const score = !pad || s.score === 'raw' ? show(raw[i]) : s.score === 'zero' ? '0' : '−∞';
        pen.text(x, r0, score, pad && s.score !== 'raw' ? 'mb-pad-text m-strong' : 'm-strong', {size: pad && s.score !== 'raw' ? 20 : 17, value: `score-${i}`});
        if (s.power) {
          const h = list[i] * (m.tall - 14) * s.power; pen.line(x - m.wide / 2, r1, x + m.wide / 2, r1, 'm-axis');
          pen.rect(x - m.wide / 2, r1 - h, m.wide, h, pad ? 'mb-bar is-pad' : 'mb-bar', {'data-mark': `power-${i}`});
          if (s.power === 1) pen.text(x, r1 - h - 6, pad && s.pad === 1 ? '1' : show(list[i]), pad ? 'mb-pad-text m-strong' : '', {value: `power-${i}`});
        }
        if (s.share) {
          const h = share[i] * (m.tall + 34) * s.share; pen.line(x - m.wide / 2, r2, x + m.wide / 2, r2, 'm-axis');
          pen.rect(x - m.wide / 2, r2 - h, m.wide, h, pad ? 'mb-share is-pad' : 'mb-share', {'data-mark': `share-${i}`});
          if (s.share === 1) pen.text(x, r2 - h - 6, percent(share[i]), pad ? 'mb-pad-text m-strong' : 'm-pred m-strong', {value: `share-${i}`});
        }
      });
    }
  };
});
