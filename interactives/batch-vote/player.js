// Four times the batch size buys only half the noise.
//
// Each dot is one batch's estimate of the gradient. The tracked object is the dashed circle,
// whose radius is the typical distance of an estimate from the full gradient. The panel's
// data-* attributes hold a made-up least-squares problem with 64 examples.
window.BookScene('batch-vote-excerpt', ({numbers, span}) => {
  const values = numbers('features'), rule = numbers('coefficients'), [offset] = numbers('offset'), at = numbers('parameters'), sizes = numbers('stops'), [seed] = numbers('shuffleSeed');
  const examples = values.flatMap(a => values.map(b => { const r = (at[0] - rule[0]) * a + (at[1] - rule[1]) * b - offset; return [2 * r * a, 2 * r * b]; })), n = examples.length;
  const mean = list => [0, 1].map(k => list.reduce((sum, g) => sum + g[k], 0) / list.length), full = mean(examples);
  const sigma = Math.sqrt(examples.reduce((sum, g) => sum + (g[0] - full[0]) ** 2 + (g[1] - full[1]) ** 2, 0) / n), noise = size => sigma / Math.sqrt(size) * Math.sqrt((n - size) / (n - 1));
  // One fixed shuffle; batch k takes the next `size` examples from place k on, so all of them count equally.
  const deck = examples.map((_, i) => i); let state = seed;
  for (let m = n - 1; m > 0; m--) { state = (1664525 * state + 1013904223) % 4294967296; const j = state % (m + 1); [deck[m], deck[j]] = [deck[j], deck[m]]; }
  const batches = size => deck.map((_, k) => mean(Array.from({length: size}, (_, i) => examples[deck[(k + i) % n]]))), show = v => v.toFixed(1).replace('.0', v < 0.05 ? '' : '.0');
  const steps = [
    {name: 'Predict', caption: 'A batch averages gradients. Does a batch 4 times larger make the noise 4 times smaller?'},
    {name: 'Batch of 1', caption: `With one example per batch, the estimates scatter widely. The noise is ${show(noise(sizes[0]))}.`},
    {name: 'Batch of 4', caption: `Average ${sizes[1]} examples, and the noise falls by about half, to ${show(noise(sizes[1]))}.`},
    {name: 'Batch of 16', caption: `Average ${sizes[2]}, and it halves again, to ${show(noise(sizes[2]))}. Each halving costs four times more.`},
    {name: 'All examples', caption: `With all ${n} examples nothing is left to chance. The noise is 0.`},
    {name: 'Takeaway', caption: 'Four times the batch buys only about half the noise.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 338], font: 15, box: [16, 26, 300], bars: [420, 280, 200, 76, 46]},
      narrow: {viewBox: [330, 500], font: 13.5, box: [35, 24, 260], bars: [66, 450, 110, 66, 40]}
    },
    lit: {'bv-size': [2, 3], 'bv-all': [4]},
    state: (step, f) => {
      const i = Math.max(0, Math.min(3, step - 1)), moving = step >= 2 && step <= 4;
      return {from: sizes[moving ? i - 1 : i], to: sizes[i], t: moving ? span(f, 0.08, 0.65) : 1, ring: step === 0 ? 0 : 1, bars: step === 0 ? 0 : step === 5 ? 4 : i + (moving && f < 0.65 ? 0 : 1), mine: 0};
    },
    dial: {value: s => s.t < 1 ? s.from : s.to, set: (s, size) => ({from: size, to: size, t: 1, ring: 1, bars: Math.max(s.bars, 1), mine: size}), text: size => `${size} example${size > 1 ? 's' : ''}, noise ${show(noise(size))}`},
    publish: s => ({size: s.t < 1 ? s.from : s.to, noise: noise(s.t < 1 ? s.from : s.to)}),
    label: s => `${n} estimates of the gradient around the full gradient` + (s.ring ? `, from batches of ${s.t < 1 ? s.from : s.to}. The noise is ${show(noise(s.t < 1 ? s.from : s.to))}.` : '.'),
    picture(s, m, pen, step) {
      const [bx, by, side] = m.box, wide = m.viewBox[0] > 600, scale = side / 52, X = v => bx + side / 2 + (v - full[0]) * scale, Y = v => by + side / 2 - (v - full[1]) * scale;
      pen.rect(bx, by, side, side, 'bv-field'); pen.text(bx, by - 9, 'each dot: the gradient from one batch', 'm-loss', {anchor: 'start', size: wide ? 15 : 13});
      const a = batches(s.from), b = s.from === s.to ? a : batches(s.to), radius = noise(s.from) + (noise(s.to) - noise(s.from)) * s.t;
      if (s.ring && radius > 0) pen.circle(X(full[0]), Y(full[1]), radius * scale, 'bv-ring', {'data-mark': 'ring'});
      a.forEach((p, k) => pen.circle(X(p[0] + (b[k][0] - p[0]) * s.t), Y(p[1] + (b[k][1] - p[1]) * s.t), 4, 'bv-dot', {'data-mark': `dot-${k}`}));
      pen.circle(X(full[0]), Y(full[1]), 8, 'bv-full', {'data-mark': 'full'}); pen.text(X(full[0]), by + side - 12, 'full gradient', 'm-strong bv-halo'); pen.line(X(full[0]), by + side - 28, X(full[0]), Y(full[1]) + 11, 'bv-lead');
      if (!s.ring) return;
      const [x0, base, tall, gap, width] = m.bars, shown = sizes.slice(0, s.bars).map(size => [size, String(size)]); if (s.mine && !sizes.slice(0, s.bars).includes(s.mine)) shown.push([s.mine, `${s.mine}`]);
      const compact = shown.length > 4 ? 4 * gap / 5 : gap;
      pen.line(x0 - width / 2 - 8, base, x0 + 3 * gap + width / 2 + 8, base, 'm-axis'); pen.text(x0 - width / 2 - 8, base - tall - (wide ? 40 : 28), 'noise', 'm-loss m-strong', {anchor: 'start'}); pen.text(x0 + 1.5 * gap, base + 44, 'examples per batch', 'm-strong');
      shown.forEach(([size, name], i) => {
        const x = x0 + i * compact, h = noise(size) / noise(1) * tall, now = size === (s.mine || s.to); pen.rect(x - width / 2, base - h, width, h, now ? 'bv-bar is-now' : 'bv-bar', {'data-mark': `bar-${i}`});
        pen.text(x, base - h - 7, show(noise(size)), now ? 'm-loss m-strong' : 'm-note', {size: wide ? 18 : 15, value: `noise-${size}`}); pen.text(x, base + 21, name, now ? 'm-strong' : 'm-note', {size: wide ? 17 : 15});
      });
    }
  };
});
