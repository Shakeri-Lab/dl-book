// Reparameterization: draw the noise first, and the path from the settings to z is arithmetic.
//
// Above, a fixed bell with six noise values. Below, the bell of the model with the six values
// of z. The tracked object is the marked z. All numbers are made up and stand in data-*; every
// z is computed as mu plus sigma times its noise value.
window.BookScene('outside-noise-excerpt', ({numbers, span, num}) => {
  const noise = numbers('noise'), fresh = numbers('again'), [mark] = numbers('mark'), [mu0] = numbers('mean'), [sig0] = numbers('spread'), [dm] = numbers('move'), [ds] = numbers('widen'), low = -3, high = 5.2, bell = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)), short = v => String(Number(v.toFixed(2))).replace('-', '−');
  const steps = [
    {name: 'Predict', caption: 'A model picks z at random around μ with width σ. Can a gradient pass through?'},
    {name: 'Blocked', caption: 'Move μ and draw again: every point lands somewhere new. Nothing can be traced.'},
    {name: 'Noise first', caption: 'So draw ε first, from a fixed bell. Then compute z = μ + σε.'},
    {name: 'Move μ', caption: `Keep ε and move μ by ${short(dm)}. Every z moves by ${short(dm)} too.`},
    {name: 'Widen σ', caption: 'Keep ε and widen σ. Every z moves by its own ε times the change.'},
    {name: 'Takeaway', caption: 'The randomness is now an input. From μ and σ to z there is only arithmetic.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 362], font: 16, from: 16, to: 697, top: 106, low: 300, tall: 176, r: 7},
      narrow: {viewBox: [330, 362], font: 13.5, from: 4, to: 326, top: 106, low: 300, tall: 176, r: 5.5}
    },
    lit: {'on-shifting': [3], 'on-scaling': [4], 'on-drawing': [2, 5]},
    state: (step, f) => ({mu: step === 0 ? mu0 : step === 1 ? mu0 + dm * span(f, 0.05, 0.35) : step === 2 ? mu0 : step === 3 ? mu0 + dm * span(f, 0.1, 0.6) : mu0 + dm, sigma: step < 4 ? sig0 : step === 4 ? sig0 + ds * span(f, 0.1, 0.6) : sig0 + ds, above: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.4) : 1, joined: step < 2 ? 0 : step === 2 ? span(f, 0.4, 0.8) : 1, redrawn: step === 1 ? span(f, 0.4, 0.6) : 0}),
    dial: {value: s => s.sigma, set: (s, sigma) => ({mu: mu0 + dm, sigma, above: 1, joined: 1, redrawn: 0, mine: true}), text: sigma => `σ = ${sigma.toFixed(1)}`},
    publish: s => ({mu: s.mu, sigma: s.sigma, z: JSON.stringify(s.redrawn === 1 ? fresh.map(e => s.mu + s.sigma * e) : noise.map(e => s.mu + s.sigma * e))}),
    label: s => (s.joined === 1 ? `Six noise values on a fixed bell, each joined to its z.` : `Six points drawn from a bell.`) + ` The mean is ${short(s.mu)} and the width ${short(s.sigma)}.` + (s.joined === 1 ? ` The marked z is ${short(s.mu + s.sigma * noise[mark])}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = x => m.from + (x - low) / (high - low) * (m.to - m.from), hill = (y, mu, sigma, cls, opacity) => { const p = []; for (let x = low; x <= high + 1e-9; x += 0.08) p.push(`${num(X(x))} ${num(y - m.tall * bell(x, mu, sigma))}`); pen.path(`M${num(X(low))} ${y}L${p.join('L')}L${num(X(high))} ${y}Z`, cls, {opacity}); };
      const axis = (y, opacity = 1) => { pen.line(X(low), y, X(high), y, 'm-axis', {opacity}); };
      if (s.above > 0) { hill(m.top, 0, 1, 'on-fixed', s.above); axis(m.top, s.above); pen.text(X(0), m.top + 20, '0', 'm-note', {opacity: s.above, size: m.font}); pen.text(X(low) + 2, 24, wide ? 'noise ε, from a fixed bell' : 'noise ε, fixed bell', 'm-strong', {anchor: 'start', opacity: s.above, size: m.font}); }
      hill(m.low, s.mu, s.sigma, 'on-model', 1); axis(m.low); pen.line(X(s.mu), m.low, X(s.mu), m.low - m.tall * bell(s.mu, s.mu, s.sigma), 'on-center'); pen.text(X(s.mu), m.low + 21, `μ = ${short(s.mu)}`, 'm-param m-strong', {size: m.font, value: 'mu'}); pen.text(X(low) + 2, m.low - 14, wide ? 'z, from the model’s bell' : 'z, model’s bell', 'm-strong', {anchor: 'start', size: m.font}); pen.text(X(low) + 2, m.low + 21, `σ = ${short(s.sigma)}`, 'm-param m-strong', {anchor: 'start', size: m.font, value: 'sigma'});
      const z = e => s.mu + s.sigma * e;
      if (s.joined > 0) noise.forEach((e, i) => { const a = [X(e), m.top + 6], b = [X(z(e)), m.low - 6]; pen.line(num(a[0]), a[1], num(a[0] + (b[0] - a[0]) * s.joined), num(a[1] + (b[1] - a[1]) * s.joined), `on-join${i === mark ? ' is-marked' : ''}`, {'data-mark': `join-${i}`}); });
      if (s.above > 0) noise.forEach((e, i) => pen.circle(num(X(e)), m.top, m.r, `on-dot is-noise${i === mark ? ' is-marked' : ''}`, {opacity: s.above, 'data-mark': `noise-${i}`}));
      // What the points were before the change stays as a faint copy.
      const live = s.mine ? 5 : step; if (live === 1) noise.forEach(e => pen.circle(num(X(mu0 + sig0 * e)), m.low, m.r, 'on-dot is-old', {opacity: 0.25 + 0.75 * (1 - s.redrawn)}));
      // Two arrows compare the outermost points with where they stood before this step.
      const before = live === 3 ? [mu0, sig0] : live === 4 ? [mu0 + dm, sig0] : null;
      if (before) [0, mark].forEach(i => { const was = X(before[0] + before[1] * noise[i]), now = X(z(noise[i])); if (Math.abs(now - was) > 8) pen.arrow(was, m.low + 34, now, m.low + 34, `on-move${i === mark ? ' is-marked' : ''}`, {head: 8, 'data-mark': `move-${i}`}); });
      if (live === 0) noise.forEach((e, i) => pen.circle(num(X(z(e))), m.low, m.r, 'on-dot is-old', {'data-mark': `z-${i}`})); else if (live === 1) { if (s.redrawn > 0) fresh.forEach((e, i) => pen.circle(num(X(z(e))), m.low, m.r, 'on-dot is-new', {opacity: s.redrawn, 'data-mark': `z-${i}`})); }
      else if (s.joined === 1) noise.forEach((e, i) => pen.circle(num(X(z(e))), m.low, m.r, `on-dot is-z${i === mark ? ' is-marked' : ''}`, {'data-mark': `z-${i}`}));
      if (live === 0) pen.text(X(mu0), m.low - m.tall * bell(0, 0, sig0) - 22, '?', 'm-strong', {size: 32});
      if (s.joined === 1) { pen.text(X(noise[mark]) + 12, m.top - 15, `ε = ${short(noise[mark])}`, 'm-strong on-halo', {anchor: 'start', size: m.font, value: 'epsilon'}); pen.text(Math.min(X(z(noise[mark])), m.to - 32), m.low + 56, `z = ${short(z(noise[mark]))}`, 'm-pred m-strong', {size: m.font + 1, value: 'z'}); }
      if (live === 1 && s.redrawn === 1) pen.text(X(high) - 2, m.low - 118, wide ? 'six new points' : 'new points', 'm-loss m-strong', {anchor: 'end', size: m.font, value: 'lost'});
    }
  };
});
