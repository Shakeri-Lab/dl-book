// The same sideways push turns a short weight vector far and a long one only a little.
//
// Two rows, one scale. The tracked object is the angle each vector turns through. The panel's
// data-* attributes hold the two lengths, the push, the learning rate and the penalty; every
// angle is the exact arctangent of push over length.
window.BookScene('decay-angle-excerpt', ({root, numbers, span}) => {
  const [short, long] = numbers('lengths'), [push] = numbers('nudge'), [eta] = numbers('eta'), [lambda] = numbers('lambda');
  const factor = 1 - 2 * eta * lambda, decayed = long * factor, turn = length => Math.atan2(push, length);
  const degrees = length => `${Math.round(turn(length) * 180 / Math.PI)}°`, show = v => String(Number(v.toFixed(1)));
  const steps = [
    {name: 'Predict', caption: 'A short and a long weight vector get the same push. Which turns more?'},
    {name: 'Short', caption: `The short one swings by ${degrees(short)}.`},
    {name: 'Long', caption: `The long one gets the same push and turns by only ${degrees(long)}.`},
    {name: 'Decay', caption: `Weight decay shortens it from ${show(long)} to ${show(decayed)}. Its direction stays the same.`},
    {name: 'Again', caption: `Now the same push turns it by ${degrees(decayed)}.`},
    {name: 'Takeaway', caption: 'Weight decay keeps weights short, and a short weight can still change direction.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 290], font: 15, x: 60, unit: 118, rows: [110, 250]},
      narrow: {viewBox: [330, 250], font: 13.5, x: 12, unit: 55, rows: [92, 210]}
    },
    lit: {'da-push': [1, 2], 'da-len': [3, 4]},
    state: (step, f) => ({
      short: step > 1 ? 1 : step === 1 ? span(f, 0.1, 0.5) : 0,
      long: step < 2 || step === 3 ? 0 : step === 2 || step === 4 ? span(f, 0.1, 0.5) : 1,
      length: step < 3 ? long : step === 3 ? long + (decayed - long) * span(f, 0.25, 0.7) : decayed
    }),
    dial: {value: s => s.length, set: (s, length) => ({...s, short: 1, long: 1, length}), text: length => `length ${show(length)}, turns ${degrees(length)}`},
    publish: s => ({length: s.length, turn: turn(s.length) * 180 / Math.PI}),
    label: s => `A short weight vector of length ${show(short)}` + (s.short === 1 ? `, turned by ${degrees(short)}` : '') + `, and a long one of length ${show(s.length)}` + (s.long === 1 ? `, turned by ${degrees(s.length)} by the same push.` : '.'),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600;
      const row = (y, length, amount, name, cls, pushed) => {
        const tip = m.x + length * m.unit, rise = push * m.unit * amount, angle = Math.atan2(push * amount, length);
        pen.line(m.x, y, tip, y, 'da-before', {opacity: amount > 0 ? 1 : 0});
        if (amount > 0) {
          const r = Math.min(length * m.unit * 0.72, wide ? 150 : 88);
          pen.path(`M${m.x} ${y}L${m.x + r} ${y}A${r} ${r} 0 0 0 ${(m.x + r * Math.cos(angle)).toFixed(2)} ${(y - r * Math.sin(angle)).toFixed(2)}Z`, 'da-wedge');
        }
        pen.arrow(m.x, y, tip, y - rise, `da-weight ${cls}`, {'data-mark': name, head: 11});
        if (pushed || amount > 0) {
          if (amount < 1) pen.arrow(tip, y - rise + 0, tip, y - rise - push * m.unit * (1 - amount), 'da-push-line', {head: 8});
          else pen.arrow(tip, y, tip, y - rise + 3, 'da-push-line', {head: 8});
        }
        pen.text(m.x + (wide ? 0 : 0), y + 24, `${name} weight, length ${show(length)}`, `m-strong ${cls === 'is-short' ? 'm-param' : 'm-input'}`, {anchor: 'start', value: `length-${name}`});
        if (amount === 1) pen.text(tip + 12, y - rise + 6, degrees(length), 'm-strong', {anchor: 'start', size: wide ? 22 : 18, value: `turn-${name}`});
      };
      row(m.rows[0], short, s.short, 'short', 'is-short', step <= 1);
      if (step >= 3) { const end = m.x + long * m.unit; pen.line(m.x, m.rows[1], end, m.rows[1], 'da-before'); pen.line(end, m.rows[1] - 7, end, m.rows[1] + 7, 'da-before'); }
      row(m.rows[1], s.length, s.long, 'long', 'is-long', step === 0 || step === 2 || step === 4);
      if (step === 0) pen.text(m.x + short * m.unit + 14, m.rows[0] - push * m.unit / 2 + 5, 'the same push', 'm-loss', {anchor: 'start'});
    }
  };
});
