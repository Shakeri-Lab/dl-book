// Classifier-free guidance: go on in the direction that the wish adds.
//
// Three classes of points in a plane, and a diffusion model that is asked for one of them. All its
// guesses are exact, because the classes are normal distributions. The tracked objects are the points
// that it draws, always from the same noise; only the strength of the guidance changes.
window.BookScene('push-past-excerpt', ({numbers, span, clamp01, num}) => {
  const flat = numbers('centers'), C = [0, 1, 2].map(i => flat.slice(2 * i, 2 * i + 2)), [wide0] = numbers('width'), [first, final] = numbers('noise'), [rounds] = numbers('steps'), [count] = numbers('count'), [seed] = numbers('seed'), [mild, strong] = numbers('strengths'), spot = numbers('spot'), [when] = numbers('when');
  const keep = [1]; for (let t = 0; t < rounds; t++) keep.push(keep[t] * (1 - (first + (final - first) * t / (rounds - 1))));
  const noise = []; { let s = seed; const next = () => (s = s * 48271 % 2147483647) / 2147483647; for (let i = 0; i < count; i++) { const a = next(), b = next(), r = Math.sqrt(-2 * Math.log(a)); noise.push([r * Math.cos(2 * Math.PI * b), r * Math.sin(2 * Math.PI * b)]); } }
  // Where a noisy point will end, guessed for the wanted class alone and for all three classes.
  const guess = (x, t) => { const a = keep[t], root = Math.sqrt(a), v = a * wide0 ** 2 + 1 - a, ends = C.map(c => c.map((m, j) => m + root * wide0 ** 2 / v * (x[j] - root * m))), logs = C.map(c => -((x[0] - root * c[0]) ** 2 + (x[1] - root * c[1]) ** 2) / (2 * v)), top = Math.max(...logs), w = logs.map(l => Math.exp(l - top)), sum = w[0] + w[1] + w[2]; return {wish: ends[0], all: [0, 1].map(j => ends.reduce((s, e, i) => s + w[i] * e[j], 0) / sum)}; };
  const push = (g, strength) => g.wish.map((v, j) => v + strength * (v - g.all[j])), memo = new Map(), draw = strength => { const key = strength.toFixed(3); if (!memo.has(key)) memo.set(key, noise.map(z => { let x = z; for (let t = rounds; t > 0; t--) { const end = push(guess(x, t), strength), a = keep[t], b = keep[t - 1], rest = Math.sqrt((1 - b) / (1 - a)); x = x.map((v, j) => Math.sqrt(b) * end[j] + rest * (v - Math.sqrt(a) * end[j])); } return x; })); return memo.get(key); };
  const near = x => C.map(c => (x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2), hit = X => X.filter(x => { const d = near(x); return d[0] < d[1] && d[0] < d[2]; }).length / X.length, spread = X => { const m = [0, 1].map(j => X.reduce((s, x) => s + x[j], 0) / X.length); return Math.sqrt(X.reduce((s, x) => s + (x[0] - m[0]) ** 2 + (x[1] - m[1]) ** 2, 0) / X.length / 2); }, pc = v => `${Math.round(100 * v)}%`;
  const steps = [
    {name: 'Predict', caption: 'Asked for one class, a model also draws points that look like others. What helps?'},
    {name: 'Two guesses', caption: 'On the way it guesses twice where a point will end: with the wish and without.'},
    {name: 'Difference', caption: 'The difference is what the wish adds. Guidance goes on in that direction.'},
    {name: 'Guided', caption: `With a strength of ${mild}, every point ends with the wanted class.`},
    {name: 'Too much', caption: 'Push harder, and the points crowd together beyond the real data.'},
    {name: 'Takeaway', caption: 'Guidance buys a clear answer and pays with variety.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 322], font: 16, origin: [176, 162], unit: 52, box: [6, 6, 440, 310], r: 4.6, notes: [474, 92], long: 230, pitch: 92},
      narrow: {viewBox: [330, 366], font: 13.5, origin: [126, 128], unit: 40, box: [2, 2, 326, 252], r: 3.8, notes: [4, 284], long: 322, pitch: 48}
    },
    lit: {'pp-more': [2, 3, 4]},
    state: (step, f) => ({g: step < 2 ? 0 : step === 2 ? mild * span(f, 0.1, 0.6) : step === 3 ? mild * span(f, 0.1, 0.6) : step === 4 ? mild + (strong - mild) * span(f, 0.08, 0.6) : strong, one: step === 1 ? 1 : step === 2 ? 2 : 0, grow: step === 1 ? span(f, 0.1, 0.5) : step === 2 ? span(f, 0.1, 0.6) : 0, asked: step === 0}),
    dial: {value: s => s.g, set: (s, g) => ({g, one: 0, grow: 0, asked: false}), text: g => `strength ${g.toFixed(1)}`},
    publish: s => { const X = draw(s.g); return {strength: num(s.g), hit: hit(X).toFixed(4), spread: spread(X).toFixed(4)}; },
    label: s => s.one ? 'One noisy point with the two guesses of the model, with the wish and without it.' : `With a guidance of strength ${s.g.toFixed(1)}, ${pc(hit(draw(s.g)))} of the points lie closest to the wanted class, and their spread is ${spread(draw(s.g)).toFixed(2)}.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [ox, oy] = m.origin, u = m.unit, [bx, by, bw, bh] = m.box, X = x => ox + x * u, Y = y => oy - y * u;
      pen.rect(bx, by, bw, bh, 'pp-plane', {rx: 4}); C.forEach((c, i) => { for (const k of [2, 1]) pen.circle(X(c[0]), Y(c[1]), k * wide0 * u, `pp-class${i ? '' : ' is-wanted'}`, {'data-mark': `class-${i}-${k}`}); });
      const names = () => C.forEach((c, i) => pen.text(X(c[0] + (i ? -0.75 : 0)), Y(c[1] + (i === 1 ? 0.85 : i === 2 ? -1.05 : -2.15)), i ? 'other class' : 'wanted class', `${i ? 'm-note' : 'm-input m-strong'} pp-halo`, {size: m.font}));
      if (s.one) {
        const g = guess(spot, when), from = [X(spot[0]), Y(spot[1])], go = (to, t) => [X(spot[0] + (to[0] - spot[0]) * t), Y(spot[1] + (to[1] - spot[1]) * t)], t = s.one === 1 ? s.grow : 1, tip = (p, cls, id) => pen.arrow(...from, ...p, cls, {head: wide ? 12 : 10, 'data-mark': id}); const other = go(g.all, t); pen.line(...from, ...other, 'pp-dash'); pen.arrow(...go(g.all, t * 0.7), ...other, 'pp-all', {head: wide ? 12 : 10, 'data-mark': 'all'}); tip(go(g.wish, t), 'pp-wish', 'wish');
        if (s.one === 2) { const end = push(g, mild * s.grow), a = [X(g.all[0]), Y(g.all[1])], b = [X(end[0]), Y(end[1])]; pen.arrow(...a, ...b, 'pp-more', {head: wide ? 13 : 11, 'data-mark': 'more'}); for (let k = 0; k <= mild * s.grow + 1e-6; k++) { const p = push(g, k); pen.circle(X(p[0]), Y(p[1]), wide ? 4 : 3.5, 'pp-stop'); } }
        pen.circle(...from, m.r + 2.5, 'pp-noisy', {'data-mark': 'noisy'}); names(); pen.text(from[0] + (wide ? 14 : 11), from[1] + 3, 'noisy point', 'm-strong pp-halo', {anchor: 'start', size: m.font});
        const [nx, ny] = m.notes, line = (i, word, cls, name) => { const y = ny + i * (wide ? 40 : 26) - (wide ? 20 : 0); pen.line(nx, y - 5, nx + 30, y - 5, cls); pen.text(nx + 40, y, word, name, {anchor: 'start', size: m.font}); }; line(0, 'guess with the wish', 'pp-wish', 'm-input m-strong'); line(1, 'guess without it', 'pp-dash', 'm-note'); if (s.one === 2) line(2, 'guidance goes on', 'pp-more', 'm-param m-strong'); return;
      }
      const all = draw(s.g); all.forEach((x, i) => pen.circle(X(x[0]), Y(x[1]), m.r, 'pp-drawn', {'data-mark': `drawn-${i}`})); names(); const [nx, ny] = m.notes, row = (i, word, value, part, cls, id) => { const y = ny + i * m.pitch; pen.text(nx, y - (wide ? 10 : 7), word, `${cls} m-strong`, {anchor: 'start', size: m.font}); pen.text(nx + m.long, y - (wide ? 10 : 7), value, 'm-strong', {anchor: 'end', size: wide ? 20 : 17, value: id}); pen.rect(nx, y, m.long, wide ? 20 : 14, 'pp-track', {rx: 3}); pen.rect(nx, y, m.long * part, wide ? 20 : 14, `pp-bar ${id === 'hit' ? 'is-hit' : 'is-spread'}`, {rx: 3, 'data-mark': id}); };
      row(0, 'match the wish', pc(hit(all)), hit(all), 'm-input', 'hit'); row(1, 'variety (spread)', spread(all).toFixed(2), Math.min(1, spread(all)), 'm-pred', 'spread'); if (s.asked) pen.text(wide ? nx + m.long / 2 : X(3.9), wide ? ny + 2 * m.pitch + 20 : Y(-2), '?', 'm-strong', {size: 34});
    }
  };
});
