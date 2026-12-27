// One weight, one chain: forward keeps the values, backward multiplies one slope per link.
//
// The tracked object is the bar under each node: how fast the loss changes per unit of that
// value. It starts at the loss and moves back link by link. The panel's data-* attributes hold
// the chapter's w, x, b and y; everything else is computed here.
window.BookScene('one-chain-excerpt', ({root, numbers, span}) => {
  const [w] = numbers('w'), [x] = numbers('x'), [b] = numbers('b'), [y] = numbers('y'), [nudge] = numbers('nudge');
  const forward = weight => { const z = weight * x + b, a = 1 / (1 + Math.exp(-z)); return {w: weight, z, a, L: (a - y) ** 2}; };
  const kept = forward(w), moved = forward(w + nudge);
  const slopes = {a: 2 * (kept.a - y), z: kept.a * (1 - kept.a), w: x};
  const rate = {L: 1, a: slopes.a, z: slopes.a * slopes.z, w: slopes.a * slopes.z * slopes.w};
  const three = v => String(Number(v.toPrecision(3)));
  const order = ['w', 'z', 'a', 'L'], names = {w: 'weight <tspan font-style="italic">w</tspan>', z: 'sum <tspan font-style="italic">z</tspan>', a: 'output <tspan font-style="italic">a</tspan>', L: 'loss <tspan font-style="italic">L</tspan>'};
  const steps = [
    {name: 'Predict', caption: 'Turn the weight up a little. Does the loss rise or fall, and how fast?'},
    {name: 'Forward', caption: 'Forward: compute each value from the one before it, and keep it.'},
    {name: 'Loss', caption: `Now go back from the loss. Per unit of output, the loss rises by ${three(slopes.a)}.`},
    {name: 'Sigmoid', caption: `One link back: multiply by ${three(slopes.z)}, the slope of the sigmoid here.`},
    {name: 'Weight', caption: `One more link: multiply by ${three(x)}, the input. The weight’s gradient is ${three(rate.w)}.`},
    {name: 'Check', caption: `Test it: raise the weight by ${nudge}, and the loss rises by ${(moved.L - kept.L).toFixed(4)}.`},
    {name: 'Takeaway', caption: 'Backpropagation reuses the kept values and multiplies one slope per link.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 326], font: 15, xs: [86, 266, 446, 626], node: 84, r: 31, base: 286, tall: 104, bar: 62},
      narrow: {viewBox: [330, 320], font: 13.5, xs: [38, 122, 206, 290], node: 58, r: 23, base: 284, tall: 104, bar: 44}
    },
    lit: {'oc-l': [2], 'oc-a': [3], 'oc-z': [4], 'oc-all': [6]},
    state: (step, f) => ({
      known: step > 1 ? 4 : step === 1 ? 1 + 3 * span(f, 0.05, 0.75) : 1,
      back: step < 2 ? 0 : step === 2 ? 0.3 * span(f, 0, 0.12) + 0.7 * span(f, 0.25, 0.7) : step === 3 ? 1 + span(f, 0.1, 0.65) : step === 4 ? 2 + span(f, 0.1, 0.65) : 3,
      nudge: step === 5 ? span(f, 0.05, 0.4) : 0
    }),
    publish: s => ({known: Math.floor(s.known + 1e-9), gradient: s.back === 3 ? rate.w : 'none'}),
    label: s => `A chain of four values: weight ${three(kept.w)}` + (s.known === 4 ? `, sum ${three(kept.z)}, output ${three(kept.a)}, loss ${three(kept.L)}.` : ', then sum, output and loss.')
      + (s.back >= 1 ? ` The loss rises by ${three(rate.a)} per unit of output` : '') + (s.back >= 2 ? `, ${three(rate.z)} per unit of sum` : '') + (s.back === 3 ? `, and ${three(rate.w)} per unit of weight.` : s.back >= 1 ? '.' : '')
      + (s.nudge === 1 ? ` Raising the weight by ${nudge} raises the loss by ${(moved.L - kept.L).toFixed(4)}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, Y = v => v * m.tall;
      const cls = {w: 'm-param', z: '', a: 'm-pred', L: 'm-loss'};
      const link = wide ? [`× ${three(x)}, then − ${Math.abs(b)}`, 'sigmoid', `(<tspan font-style="italic">a</tspan> − ${three(y)})²`] : [`× ${three(x)} − ${Math.abs(b)}`, 'sigmoid', 'error²'];
      for (let i = 0; i < 3; i++) {
        const from = m.xs[i] + m.r + 4, to = m.xs[i + 1] - m.r - 4, done = Math.max(0, Math.min(1, s.known - 1 - i));
        pen.arrow(from, m.node, to, m.node, 'oc-link is-waiting', {});
        if (done > 0) pen.line(from, m.node, from + (to - from - 6) * done, m.node, 'oc-link');
        pen.text((m.xs[i] + m.xs[i + 1]) / 2, wide ? m.node - 12 : m.node + m.r + 14, link[i], 'm-note', {size: wide ? 14 : 13});
      }
      order.forEach((key, i) => {
        const on = s.known >= i + 1 - 1e-9;
        pen.circle(m.xs[i], m.node, m.r, `oc-node is-${key}${on ? '' : ' is-waiting'}`);
        pen.text(m.xs[i], m.node - m.r - 9, names[key], `m-strong ${cls[key]}`, {});
        if (on) pen.text(m.xs[i], m.node + 5, three(kept[key]), 'm-strong', {size: wide ? 16 : 13, value: `kept-${key}`});
      });
      if (step === 0) pen.text(m.xs[3], m.node + 9, '?', 'm-strong m-loss', {size: 24});
      if (s.nudge > 0) {
        pen.text(m.xs[0], m.node + m.r + (wide ? 20 : 34), `+ ${nudge}`, 'm-strong m-param', {opacity: s.nudge});
        pen.text(m.xs[3], m.node + m.r + (wide ? 20 : 34), `+ ${(moved.L - kept.L).toFixed(4)}`, 'm-strong m-loss', {opacity: s.nudge, value: 'rise'});
      }
      if (s.back > 0) {
        // The rate starts at the loss with a bar of 1 and is multiplied once per link.
        pen.line(m.xs[0] - m.bar / 2 - 6, m.base, m.xs[3] + m.bar / 2 + 6, m.base, 'm-axis');
        pen.text((m.xs[0] + m.xs[3]) / 2, m.base + 28, 'how fast the loss changes, per unit of each value', 'm-note', {size: wide ? 14 : 13});
        const back = ['L', 'a', 'z', 'w'];
        back.forEach((key, k) => {
          const i = 3 - k, x0 = m.xs[i] - m.bar / 2, reached = s.back - k + 1;
          if (k === 0) { pen.rect(x0, m.base - Y(1), m.bar, Y(1), 'oc-bar', {'data-mark': 'rate-L', 'data-amount': 1}); pen.text(m.xs[i], m.base - Y(1) - 8, '1', 'm-strong', {value: 'rate-L'}); return; }
          if (reached <= 0) return;
          const go = Math.min(1, reached), previous = rate[back[k - 1]], tall = previous + (rate[key] - previous) * Math.max(0, (go - 0.55) / 0.45);
          const cx = m.xs[i + 1] + (m.xs[i] - m.xs[i + 1]) * Math.min(1, go / 0.55);
          pen.rect(cx - m.bar / 2, m.base - Y(tall), m.bar, Y(tall), `oc-bar${key === 'w' ? ' is-w' : ''}`, {'data-mark': `rate-${key}`, 'data-amount': Number(tall.toFixed(6)), 'fill-opacity': go < 0.55 ? 0.45 : 1});
          if (go === 1) pen.text(m.xs[i], m.base - Y(tall) - 8, three(rate[key]), `m-strong ${cls[key]}`, {value: `rate-${key}`});
          const mid = (m.xs[i] + m.xs[i + 1]) / 2;
          if (go > 0.4) pen.text(mid, m.base - (wide ? 12 : 134), `× ${three(slopes[key])}`, 'm-strong oc-times', {size: wide ? 15 : 13, opacity: Math.min(1, (go - 0.4) / 0.2), value: `slope-${key}`});
        });
      }
    }
  };
});
