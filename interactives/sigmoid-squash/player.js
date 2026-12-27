// From any score to a probability: equal steps of the score count most near the boundary.
//
// The tracked object is one example, a point on the curve. The panel's data-* attributes
// hold the chapter's score range and the journey from -4 across the boundary to 4.
window.BookScene('sigmoid-squash-excerpt', ({numbers, span}) => {
  const [low, high] = numbers('scoreRange'), [begin, middle, finish] = numbers('journey'), [samples] = numbers('samples');
  const p = o => 1 / (1 + Math.exp(-o)), percent = v => `${Math.round(100 * v)}%`, signed = v => String(Number(v.toFixed(1))).replace('-', '−');
  const gain = k => Math.round(100 * (p(k) - p(k - 1))), stairs = Array.from({length: finish - middle}, (_, i) => middle + i + 1);
  const steps = [
    {name: 'Predict', caption: `This example scores ${signed(begin)}, far on the class 0 side. How likely is class 1?`},
    {name: 'Curve', caption: `The sigmoid curve gives the answer: ${percent(p(begin))}.`},
    {name: 'Boundary', caption: `On the boundary the score is ${middle}, and the probability is ${percent(p(middle))}.`},
    {name: 'One step', caption: `Raise the score by 1, and the probability gains ${gain(1)} points.`},
    {name: 'More steps', caption: `Each further step of 1 gains less: ${gain(2)}, then ${gain(3)}, then ${gain(4)}.`},
    {name: 'Takeaway', caption: 'Any score becomes a probability, and a step counts most near the boundary.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 340], font: 15, box: [80, 30, 600, 250]},
      narrow: {viewBox: [330, 340], font: 13, box: [44, 30, 276, 250]}
    },
    lit: {'sq-score': [3, 4]},
    state: (step, f) => {
      const walked = step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : step === 4 ? 1 + span(f, 0.05, 0.25) + span(f, 0.33, 0.53) + span(f, 0.6, 0.8) : finish;
      return {score: step < 2 ? begin : step === 2 ? begin + (middle - begin) * span(f, 0.1, 0.75) : middle + walked, curve: step === 0 ? 0 : 1, walked, mine: false};
    },
    dial: {value: s => s.score, set: (s, score) => ({...s, score, curve: 1, walked: 0, mine: true}), text: score => `score ${signed(score)}, ${percent(p(score))}`},
    publish: s => ({score: s.score, probability: p(s.score)}),
    label: s => `An example with score ${signed(s.score)}` + (s.curve ? ` and probability ${percent(p(s.score))}.` : ' on the class 0 side of the boundary.'),
    picture(s, m, pen, step) {
      const [bx, by, bw, bh] = m.box, X = o => bx + (o - low) / (high - low) * bw, Y = v => by + (1 - v) * bh, wide = m.viewBox[0] > 600;
      pen.rect(bx, by, X(0) - bx, bh, 'sq-side is-zero'); pen.rect(X(0), by, bx + bw - X(0), bh, 'sq-side is-one');
      pen.text((bx + X(0)) / 2, by - 12, 'class 0 side', 'm-target m-strong'); pen.text((X(0) + bx + bw) / 2, by - 12, 'class 1 side', 'm-target m-strong');
      pen.line(bx, by + bh, bx + bw, by + bh, 'm-axis'); pen.line(X(0), by, X(0), by + bh, 'sq-boundary');
      if (s.curve) {
        for (const v of [0, 0.5, 1]) { pen.line(bx - 5, Y(v), bx, Y(v), 'm-axis'); if (Math.abs(p(s.score) - v) > 0.06) pen.text(bx - 9, Y(v) + 5, percent(v), 'm-note', {anchor: 'end', size: 13}); }
        const d = Array.from({length: samples}, (_, i) => { const o = low + (high - low) * i / (samples - 1); return `${X(o).toFixed(1)} ${Y(p(o)).toFixed(1)}`; });
        pen.path('M' + d.join('L'), 'sq-curve');
      }
      for (const o of [low, 0, high]) if (Math.abs(o - s.score) > 1.1) pen.text(X(o), by + bh + 22, signed(o), 'm-note', {size: 13});
      // One stair per completed step: a run of 1 in score, a rise in probability.
      stairs.forEach((k, i) => {
        const done = Math.min(1, s.walked - i); if (done <= 0) return;
        const from = k - 1, to = from + done; pen.line(X(from), Y(p(from)), X(to), Y(p(from)), 'sq-run'); pen.line(X(to), Y(p(from)), X(to), Y(p(to)), 'sq-rise', {'data-mark': `rise-${k}`});
        if (done === 1) pen.text(X(k) + (wide ? 8 : 4), Y(p(from)) + 18, `+${gain(k)}`, 'm-pred m-strong', {anchor: wide ? 'start' : 'middle', size: wide ? 17 : 14, value: `gain-${k}`});
      });
      const x = X(s.score), y = Y(p(s.score));
      if (s.curve) {
        if (!s.walked) pen.line(x, by + bh, x, y, 'sq-guide'); pen.line(x, y, bx, y, 'sq-guide is-read');
        pen.text(bx - 9, y + 5, percent(p(s.score)), 'm-pred m-strong', {anchor: 'end', size: wide ? 18 : 14, value: 'probability'}); pen.circle(x, y, 8, 'sq-point', {'data-mark': 'point'});
      }
      pen.circle(x, by + bh, 6, 'sq-example', {'data-mark': 'example'}); pen.text(x, by + bh + (wide ? 26 : 24), signed(s.score), 'm-input m-strong', {size: wide ? 18 : 16, value: 'score'});
      pen.text(bx + bw / 2, by + bh + (wide ? 50 : 48), 'score', 'm-input');
    }
  };
});
