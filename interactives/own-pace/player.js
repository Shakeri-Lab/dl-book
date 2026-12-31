// Adam: every weight divides its steps by the size of its own gradients.
//
// Two weights walk to goals at the same distance, one on a gentle slope, one on a slope a hundred
// times as steep. Above, plain gradient descent with one rate for both; below, Adam. The tracked
// objects are the four balls. All positions are computed step by step from the update rules.
window.BookScene('own-pace-excerpt', ({numbers, span, clamp01, num}) => {
  const slopes = numbers('slopes'), [low, high] = numbers('rates'), [pace] = numbers('adam'), [b1, b2, tiny] = numbers('memory'), [count] = numbers('steps'), grad = (c, w) => 2 * c * (w - 1);
  const plain = (c, rate) => { const at = [0]; for (let t = 0; t < count; t++) at.push(at[t] - rate * grad(c, at[t])); return at; }, adam = c => { const at = [0]; let m = 0, s = 0; for (let t = 1; t <= count; t++) { const g = grad(c, at[t - 1]); m = b1 * m + (1 - b1) * g; s = b2 * s + (1 - b2) * g * g; at.push(at[t - 1] - pace * (m / (1 - b1 ** t)) / (Math.sqrt(s / (1 - b2 ** t)) + tiny)); } return at; }, own = slopes.map(adam);
  const way = v => `${Math.round(100 * v)}%`, tidy = r => String(Number(r.toFixed(4))), slow = plain(slopes[0], low)[count];
  // Where a ball is after t steps, in words: a share of the way, or what it does around the goal.
  const place = (at, t) => t > 0 && (at[t] - 1) * (at[t - 1] - 1) < 0 && Math.abs(at[t] - 1) > 0.2 ? 'still jumping' : Math.abs(at[t] - 1) < 0.05 ? 'at the goal' : at[t] > 1 ? 'past the goal' : `${way(at[t])} of the way`;
  const steps = [
    {name: 'Predict', caption: 'One slope is 100 times as steep as the other. Does one learning rate suit both?'},
    {name: 'Small rate', caption: `At ${tidy(low)} the steep weight arrives at once. The gentle one covers ${way(slow)} in ${count} steps.`},
    {name: 'Larger rate', caption: `At ${tidy(high)} the steep weight jumps over its goal and back, again and again.`},
    {name: 'Own scale', caption: 'Adam divides each step by the size of that weight’s own gradients. The steepness cancels.'},
    {name: 'Same pace', caption: 'Both weights now take the same steps and reach their goals together.'},
    {name: 'Takeaway', caption: 'Plain descent has one rate for all weights. Adam gives each weight its own.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, from: 142, to: 548, heads: [26, 188], tracks: [[68, 118], [230, 280]], name: 12, end: 704, r: 8.5, dot: 3.4},
      narrow: {viewBox: [330, 398], font: 13.5, from: 12, to: 318, heads: [20, 216], tracks: [[72, 138], [268, 334]], name: 4, end: 326, r: 7, dot: 2.8}
    },
    lit: {'op-single': [1, 2], 'op-scaling': [3, 4]},
    state: (step, f) => ({rate: step < 2 ? low : high, above: step === 0 ? 0 : step < 3 ? count * clamp01((f - 0.05) / 0.75) : count, adam: step < 3 ? 0 : 1, below: step < 4 ? 0 : step === 4 ? count * clamp01((f - 0.05) / 0.7) : count, sizes: step === 3 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.rate, set: (s, rate) => ({rate, above: count, adam: 1, below: count, sizes: 0, asked: false}), text: tidy},
    publish: s => ({rate: s.rate, gentle: plain(slopes[0], s.rate)[Math.floor(s.above + 1e-9)], steep: plain(slopes[1], s.rate)[Math.floor(s.above + 1e-9)], own: own[0][Math.floor(s.below + 1e-9)]}),
    label: s => s.asked ? 'Two weights at the start of their tracks, each with a goal.' : `Plain descent at rate ${tidy(s.rate)} after ${Math.floor(s.above + 1e-9)} steps: the gentle weight is ${way(plain(slopes[0], s.rate)[Math.floor(s.above + 1e-9)])} of the way, the steep one ${way(plain(slopes[1], s.rate)[Math.floor(s.above + 1e-9)])}.` + (s.below > 0 ? ` With Adam both are ${way(own[0][Math.floor(s.below + 1e-9)])} of the way after ${Math.floor(s.below + 1e-9)} steps.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, X = w => m.from + (w + 0.06) / 2.12 * (m.to - m.from), names = ['gentle slope', 'steep slope'];
      const block = (k, title, paths, taken, id) => {
        pen.text(m.name, m.heads[k], title, 'm-strong', {anchor: 'start', size: wide ? 19 : 15.5, value: `title-${id}`}); const ys = m.tracks[k], done = Math.min(count, Math.floor(taken + 1e-9)), part = taken - done;
        if (taken > 0) pen.text(m.end, m.heads[k], `${done} ${done === 1 ? 'step' : 'steps'}`, 'm-note', {anchor: 'end', size: wide ? 15 : 13.6, value: `steps-${id}`});
        pen.line(X(1), ys[0] - 17, X(1), ys[1] + 17, 'op-goal'); pen.text(X(1), ys[0] - (wide ? 23 : 21), 'goal', 'm-target m-strong', {size: wide ? 15 : 13.6});
        ys.forEach((y, i) => { pen.text(m.name, wide ? y + 5 : y - 13, names[i], 'm-note', {anchor: 'start', size: m.font}); pen.line(m.from, y, m.to, y, 'op-track'); const at = paths[i]; for (let t = 0; t <= done; t++) pen.circle(num(X(at[t])), y, m.dot, 'op-step', {'data-mark': `${id}-${i}-${t}`}); const now = at[done] + (done < count ? (at[done + 1] - at[done]) * part : 0); pen.circle(num(X(now)), y, m.r, `op-ball is-${i}`, {'data-mark': `${id}-ball-${i}`}); if (taken > 0) pen.text(m.end, wide ? y + 5 : y - 13, place(at, done), 'm-strong', {anchor: 'end', size: m.font, value: `way-${id}-${i}`}); });
      };
      block(0, s.asked ? 'one rate for both' : `one rate for both: ${tidy(s.rate)}`, slopes.map(c => plain(c, s.rate)), s.above, 'plain'); if (s.asked) pen.text((X(0) + X(1)) / 2, (m.tracks[0][0] + m.tracks[0][1]) / 2 + 9, '?', 'm-strong', {size: 28});
      if (s.adam) { block(1, `Adam, rate ${tidy(pace)}`, own, s.below, 'adam'); if (s.sizes) m.tracks[1].forEach((y, i) => { const size = Math.abs(grad(slopes[i], 0)); pen.text(X(1.1), y - (wide ? 7 : 8), `${wide ? 'gradient ' : ''}${size} ÷ ${size} = 1`, 'm-param m-strong op-halo', {anchor: 'start', size: m.font, value: `size-${i}`}); }); }
    }
  };
});
