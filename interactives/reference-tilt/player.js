// A weaker penalty for change buys more reward and moves the model further from its start.
//
// Each answer has two bars, the original model and the tuned one. The tracked object is the
// tuned bar of answer D. The panel's data-* attributes hold the chapter's four probabilities,
// rewards and settings; the tuned policy is the chapter's exact formula.
window.BookScene('reference-tilt-excerpt', ({numbers, span}) => {
  const reference = numbers('reference'), rewards = numbers('rewards'), [strong, medium, weak] = numbers('witnessBetas');
  const policy = beta => { const list = reference.map((p, i) => p * Math.exp((rewards[i] - Math.max(...rewards)) / beta)), sum = list.reduce((a, b) => a + b, 0); return list.map(v => v / sum); };
  const reward = p => p.reduce((sum, v, i) => sum + v * rewards[i], 0), drift = p => p.reduce((sum, v, i) => sum + (v ? v * Math.log(v / reference[i]) : 0), 0);
  const percent = v => `${Math.round(100 * v)}%`, names = ['A', 'B', 'C', 'D'], show = v => v.toFixed(2);
  const slide = (from, to, t) => from * (to / from) ** t, most = Math.max(...rewards);
  const steps = [
    {name: 'Predict', caption: 'The model prefers answer A. The reward prefers answer D. Which one wins?'},
    {name: 'Strong penalty', caption: `β is the penalty for change. At ${strong}, the model barely moves.`},
    {name: 'Medium penalty', caption: `At β = ${medium}, probability flows from A to the better-paid answers.`},
    {name: 'Weak penalty', caption: `At β = ${weak}, most of the probability sits on D.`},
    {name: 'Price', caption: 'The average reward went up, and so did the distance from the original model.'},
    {name: 'Takeaway', caption: 'A weaker penalty buys more reward and moves the model further from its start.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 15, at: [70, 178, 286, 394], half: 36, base: 262, tall: 214, side: [486, 210]},
      narrow: {viewBox: [330, 432], font: 13.5, at: [44, 124, 204, 284], half: 30, base: 236, tall: 184, side: [10, 310]}
    },
    lit: {'rt-reward': [2, 3], 'rt-start': [1]},
    state: (step, f) => ({
      beta: step <= 1 ? strong : step === 2 ? slide(strong, medium, span(f, 0.05, 0.75)) : step === 3 ? slide(medium, weak, span(f, 0.05, 0.75)) : weak,
      tuned: step === 0 ? 0 : 1, meters: step >= 4 ? 1 : 0
    }),
    dial: {value: s => s.beta, set: (s, beta) => ({...s, beta, tuned: 1, meters: 1}), text: beta => `β = ${show(beta)}`},
    publish: s => ({beta: s.beta, reward: reward(policy(s.beta)), drift: drift(policy(s.beta))}),
    label: s => s.tuned ? `Four answers at β = ${show(s.beta)}: ${policy(s.beta).map((v, i) => `${names[i]} ${percent(v)}`).join(', ')}.` : `Four answers of the original model: ${reference.map((v, i) => `${names[i]} ${percent(v)}`).join(', ')}.`,
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, p = policy(s.beta), Y = v => m.base - v * m.tall;
      const left = m.at[0] - m.half, key = 14;
      pen.rect(left, key - 10, 12, 12, 'rt-old'); pen.text(left + 18, key, 'original', 'm-note', {anchor: 'start'});
      if (s.tuned) { pen.rect(left + (wide ? 92 : 84), key - 10, 12, 12, 'rt-new'); pen.text(left + (wide ? 110 : 102), key, 'tuned', 'm-pred m-strong', {anchor: 'start'}); pen.text(m.at[3] + m.half, key, `β = ${show(s.beta)}`, 'm-strong', {anchor: 'end', size: wide ? 18 : 16, value: 'beta'}); }
      pen.line(left - 8, m.base, m.at[3] + m.half + 8, m.base, 'm-axis');
      m.at.forEach((x, i) => {
        const w = m.half - 2;
        pen.rect(x - m.half, Y(reference[i]), w, m.base - Y(reference[i]), 'rt-old', {'data-mark': `old-${i}`});
        if (!s.tuned) pen.text(x - m.half / 2, Y(reference[i]) - 6, percent(reference[i]), 'm-note');
        if (s.tuned) { pen.rect(x + 2, Y(p[i]), w, m.base - Y(p[i]), 'rt-new', {'data-mark': `new-${i}`}); pen.text(x + m.half / 2 + 2, Y(p[i]) - 6, percent(p[i]), 'm-pred m-strong', {value: `new-${i}`}); }
        pen.text(x, m.base + 20, names[i], 'm-strong', {size: 17});
        pen.text(x, m.base + (wide ? 40 : 38), `reward ${rewards[i]}`, 'm-note', {size: 13});
      });
      if (s.meters) {
        const [sx, width] = m.side, top = wide ? 92 : 316, full = -Math.log(reference[rewards.indexOf(most)]);
        [['average reward', reward(p), most, reward(reference), 'rt-new', 'reward'], ['distance moved', drift(p), full, 0, 'rt-drift', 'drift']].forEach(([name, value, limit, before, cls, id], i) => {
          const y = top + i * (wide ? 92 : 62);
          pen.text(sx, y, name, 'm-strong', {anchor: 'start'}); pen.text(sx + width, y, show(value), 'm-strong', {anchor: 'end', value: id});
          pen.rect(sx, y + 10, width, 18, 'rt-track', {rx: 3}); pen.rect(sx, y + 10, width * value / limit, 18, cls, {rx: 3, 'data-mark': id});
          if (before) pen.line(sx + width * before / limit, y + 6, sx + width * before / limit, y + 32, 'rt-before');
        });
        if (wide) pen.text(sx + width * reward(reference) / most, top + 48, 'before', 'm-note', {size: 13});
      }
    }
  };
});
