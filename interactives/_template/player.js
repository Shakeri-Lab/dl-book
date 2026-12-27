// SCENE_NAME: one sentence that says what the reader takes away.
//
// Copy, then replace SCENE and the example. The panel's data-* attributes hold every number
// the chapter prints; everything else is computed here. Keep no state outside `state`.
window.BookScene('SCENE_ID', ({numbers, span}) => {
  const values = numbers('values'), [factor] = numbers('factor'), show = v => String(Number(v.toFixed(2))).replace('-', '−');
  const steps = [
    {name: 'Predict', caption: 'Three values. What happens to them when each is multiplied by the same factor?'},
    {name: 'Scale', caption: `Multiply by ${show(factor)}. Every bar grows by the same share of its height.`},
    {name: 'Takeaway', caption: 'A common factor changes the size of the bars and keeps their proportions.'}
  ];
  return {
    steps, shown: 1, // the formula appears from this step on
    modes: {
      wide: {viewBox: [713, 300], font: 16, x: 170, gap: 180, width: 84, base: 250, unit: 40},
      narrow: {viewBox: [330, 260], font: 14, x: 60, gap: 105, width: 56, base: 214, unit: 34}
    },
    lit: {'is-scaling': [1]}, // formula class -> the steps that switch it on
    // Motion fills the first part of a step; the rest is for reading. In reduced motion f is 1.
    state: (step, f) => ({factor: step === 0 ? 1 : step === 1 ? 1 + (factor - 1) * span(f, 0.1, 0.6) : factor, done: step === 0 || step === 1 && f < 0.6 ? 0 : 1}),
    publish: s => ({current: Number(s.factor.toFixed(6))}), // data-* values for the tests
    label: s => `Three bars of height ${values.map(v => show(v * s.factor)).join(', ')}.`,
    picture(s, m, pen, step) {
      pen.line(m.x - m.width, m.base, m.x + 2 * m.gap + m.width, m.base, 'm-axis');
      values.forEach((v, i) => {
        const x = m.x + i * m.gap, h = v * s.factor * m.unit;
        pen.rect(x - m.width / 2, m.base - h, m.width, h, 'SCENE-bar', {'data-mark': `bar-${i}`});
        if (step > 0) pen.line(x - m.width / 2 - 8, m.base - v * m.unit, x + m.width / 2 + 8, m.base - v * m.unit, 'SCENE-before');
        if (step === 0 || s.done) pen.text(x, m.base - h - 9, show(v * s.factor), 'm-input m-strong', {size: 18, value: `value-${i}`});
        pen.text(x, m.base + 24, `value ${i + 1}`, 'm-note');
      });
    }
  };
});
