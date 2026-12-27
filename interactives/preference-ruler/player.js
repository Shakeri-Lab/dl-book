// Reward scores have no fixed zero: only the gap between two of them counts.
//
// The ruler slides under two answers that stay where they are. The panel's data-* attributes
// hold the chapter's scores and its shift of 37; the probability is computed here.
window.BookScene('preference-ruler-excerpt', ({root, numbers, span}) => {
  const scores = JSON.parse(root.dataset.scores), [a, c] = JSON.parse(root.dataset.pair).map(i => scores[i]), [shift] = numbers('shift'), gap = a - c, chance = g => 1 / (1 + Math.exp(-g)), percent = v => `${Math.round(100 * v)}%`, show = v => String(Number(v.toFixed(1))).replace('-', '−');
  const steps = [
    {name: 'Predict', caption: `Add ${shift} to every reward score. Does answer A become more likely to win?`},
    {name: 'Gap', caption: `Answer A scores ${show(a)} and answer C scores ${show(c)}. The gap is ${show(gap)}.`},
    {name: 'Probability', caption: `The sigmoid turns a gap of ${show(gap)} into a chance of ${percent(chance(gap))} that A wins.`},
    {name: 'Shift', caption: `Add ${shift} to both: ${show(a + shift)} and ${show(c + shift)}. The gap and the chance stay the same.`},
    {name: 'Takeaway', caption: 'Only the gap between rewards counts. A single score means nothing on its own.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 326], font: 16, line: [40, 673, 112], unit: 88, bar: [140, 262, 433]},
      narrow: {viewBox: [330, 330], font: 13.5, line: [6, 324, 104], unit: 56, bar: [10, 268, 310]}
    },
    lit: {'pr-gap': [1, 2], 'pr-both': [3]},
    state: (step, f) => ({add: step < 3 ? 0 : step === 3 ? shift * span(f, 0.1, 0.75) : shift, gap: step === 0 ? 0 : 1, chance: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.6) : 1}),
    dial: {value: s => s.add, set: (s, add) => ({add, gap: 1, chance: 1}), text: add => `+ ${show(add)}, chance ${percent(chance(gap))}`},
    publish: s => ({add: s.add, gap: Number((a + s.add - (c + s.add)).toFixed(6)), chance: chance(a + s.add - (c + s.add))}),
    label: s => `Answer A at ${show(a + s.add)} and answer C at ${show(c + s.add)} on a ruler of reward scores.` + (s.chance === 1 ? ` A wins with a chance of ${percent(chance(gap))}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [x0, x1, y] = m.line, middle = (x0 + x1) / 2, X = v => middle + (v - s.add - (a + c) / 2) * m.unit, steady = Number.isInteger(s.add);
      pen.rect(x0, y, x1 - x0, wide ? 40 : 36, 'pr-ruler', {rx: 4});
      for (let v = Math.ceil(s.add - 5); v <= s.add + 5; v++) { const x = X(v); if (x < x0 + 14 || x > x1 - 14) continue; pen.line(x, y, x, y + 10, 'pr-tick'); pen.text(x, y + 29, show(v), 'm-strong', {size: wide ? 16 : 14, value: `tick-${v}`}); }
      pen.text(x0, wide ? 26 : 22, 'reward score', 'm-strong', {anchor: 'start'}); if (s.add) pen.text(x1, wide ? 26 : 22, `+ ${show(s.add)} for both`, 'm-param m-strong', {anchor: 'end', size: wide ? 18 : 15, value: 'add'});
      for (const [name, value, cls] of [['A', a, 'pr-a'], ['C', c, 'pr-c']]) { const x = X(value + s.add); pen.line(x, y - 16, x, y, `${cls} is-stem`); pen.circle(x, y - 30, wide ? 18 : 16, cls, {'data-mark': `answer-${name}`}); pen.text(x, y - 24, name, 'pr-on m-strong', {size: 17}); }
      if (s.gap) { const by = y + (wide ? 62 : 56), l = X(c + s.add), r = X(a + s.add); pen.path(`M${l} ${by - 10}V${by}H${r}V${by - 10}`, 'pr-bracket', {'data-mark': 'gap'}); pen.text(middle, by + 23, `gap ${show(gap)}`, 'm-pred m-strong', {size: wide ? 19 : 17, value: 'gap'}); }
      if (s.chance) { const [bx, by, full] = m.bar, tall = 28; pen.text(bx, by - 11, 'chance that A wins', 'm-pred m-strong', {anchor: 'start'}); pen.rect(bx, by, full, tall, 'pr-all', {rx: 4}); pen.rect(bx, by, full * chance(gap) * s.chance, tall, 'pr-win', {rx: 4, 'data-mark': 'chance'}); if (s.chance === 1) pen.text(bx + full, by - 11, percent(chance(gap)), 'm-pred m-strong', {anchor: 'end', size: wide ? 21 : 18, value: 'chance'}); }
    }
  };
});
