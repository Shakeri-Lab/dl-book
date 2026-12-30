// Starting weights: every layer repeats the same factor, so only one size of weights keeps a signal.
//
// A signal passes forty layers. Its size after each layer is the height of a bar, on a plain scale.
// The tracked object is that row of bars. The factor of a layer is the chapter's rule, the size of
// the weights times the root of half the width; random draws would scatter around it.
window.BookScene('even-signal-excerpt', ({numbers, span, clamp01, num}) => {
  const [small, large] = numbers('scales'), [width] = numbers('width'), [depth] = numbers('depth'), [off] = numbers('off'), right = Math.sqrt(2 / width), factor = s => s * Math.sqrt(width / 2), after = (s, k) => factor(s) ** k;
  const comma = v => String(v).replace(/\B(?=(\d{3})+$)/g, ','), size = v => v < 0.001 ? 'under 0.001' : v >= 1000 ? comma(Number(v.toPrecision(2))) : String(Number(v.toPrecision(2))), three = s => String(Number(s.toFixed(3)));
  const steps = [
    {name: 'Predict', caption: `A signal enters ${depth} layers of random weights. How large should these weights be?`},
    {name: 'Too small', caption: `With weights of size ${small}, each layer keeps ${Math.round(100 * factor(small))}% of the signal. Soon nothing is left.`},
    {name: 'Too large', caption: `With ${large}, each layer multiplies it by ${factor(large).toFixed(2)}. It leaves the picture after four layers.`},
    {name: 'Even', caption: `With ${three(right)}, each layer passes on as much as it gets.`},
    {name: 'A little off', caption: `Only ${Math.round(100 * (1 - off))}% smaller, and ${Math.round(100 * after(off * right, depth))}% of the signal is left at the end.`},
    {name: 'Takeaway', caption: 'Every layer repeats the same factor. Start with weights that make it 1.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 322], font: 16, from: 12, slot: 13.3, bar: 10.4, mid: 146, unit: 44, cap: 3, foot: 304, notes: [[582, 62], [582, 142], [582, 222]], value: 24},
      narrow: {viewBox: [330, 306], font: 13.5, from: 4, slot: 7.85, bar: 6, mid: 104, unit: 32, cap: 3, foot: 222, notes: [[6, 262], [112, 262], [206, 262]], value: 17}
    },
    lit: {'es-sizing': [1, 2, 3], 'es-repeating': [4]},
    state: (step, f) => ({scale: step < 2 ? small : step === 2 ? large : step === 3 ? right : step === 4 ? right * (1 - (1 - off) * span(f, 0.05, 0.6)) : right, run: step === 0 ? 0 : step < 4 ? depth * clamp01((f - 0.05) / 0.7) : depth, asked: step === 0}),
    dial: {value: s => s.scale, set: (s, scale) => ({scale, run: depth, asked: false}), text: three},
    publish: s => ({scale: s.scale, layers: Math.floor(s.run + 1e-9), last: after(s.scale, depth)}),
    label: s => s.asked ? `A signal in front of ${depth} layers.` : `The size of a signal after each of ${Math.floor(s.run + 1e-9)} layers, with weights of size ${three(s.scale)}. Each layer multiplies it by ${factor(s.scale).toFixed(2)}.` + (s.run === depth ? ` After ${depth} layers it is ${size(after(s.scale, depth))} times its first size.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, X = k => m.from + k * m.slot, end = X(depth) + m.bar, done = Math.floor(s.run + 1e-9);
      pen.rect(m.from - 2, m.mid - m.cap * m.unit, end - m.from + 4, 2 * m.cap * m.unit, 'es-field', {rx: 5}); for (const side of [-1, 1]) pen.line(m.from, m.mid + side * m.unit, end, m.mid + side * m.unit, 'es-level');
      for (let k = 0; k <= done; k++) { const v = after(s.scale, k), out = v > m.cap, h = m.unit * Math.min(m.cap, v); pen.rect(num(X(k)), num(m.mid - h), m.bar, num(Math.max(0.8, 2 * h)), `es-bar${k ? '' : ' is-input'}${out ? ' is-out' : ''}`, {rx: Math.min(2, h), 'data-mark': `bar-${k}`}); }
      pen.text(X(0), m.foot, wide ? 'signal' : 'in', 'm-input m-strong', {anchor: 'start', size: wide ? 15 : 13}); pen.text((X(0) + end) / 2, m.foot, `${depth} layers`, 'm-note', {size: wide ? 15 : 13}); pen.text(end, m.foot, wide ? `layer ${depth}` : String(depth), 'm-note', {anchor: 'end', size: wide ? 15 : 13});
      if (s.asked) { pen.text((X(1) + end) / 2, m.mid + 12, '?', 'm-strong', {size: 36}); return; }
      const last = after(s.scale, depth), tone = last > 0.5 && last < 2 ? 'm-pred' : 'm-loss';
      [['weights', three(s.scale), 'm-param', 'scale'], ['one layer', `× ${factor(s.scale).toFixed(2)}`, 'm-strong', 'factor'], ...(s.run === depth ? [[`${depth} layers`, `× ${size(last)}`, tone, 'last']] : [])].forEach(([name, value, cls, key], i) => { const [x, y] = m.notes[i]; pen.text(x, y, name, 'm-note', {anchor: 'start', size: wide ? 15 : 13}); pen.text(x, y + (wide ? 28 : 23), value.replace('× under', 'under'), `${cls} m-strong`, {anchor: 'start', size: value.length > 10 ? m.value * 0.8 : m.value, value: key}); });
    }
  };
});
