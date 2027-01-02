// PPO's clip: the reward for moving a probability ends at the edge of an interval.
//
// The tracked object is the chance of one sampled answer, compared with its chance under the old
// policy. Above, the chance as a bar with the interval marked; below, the payoff over the ratio for an
// answer that did better than expected and for one that did worse. The old chance and the two
// advantages are made up; the payoff is the clipped objective of the chapter.
window.BookScene('short-leash-excerpt', ({numbers, span, num}) => {
  const [old] = numbers('old'), [eps] = numbers('epsilon'), [low, high] = numbers('range'), [mild, pushed, back] = numbers('ratios'), clip = r => Math.max(1 - eps, Math.min(1 + eps, r)), pay = (r, gain) => Math.min(r * gain, clip(r) * gain), slope = (r, gain) => gain > 0 ? (r < 1 + eps - 1e-9 ? gain : 0) : (r > 1 - eps + 1e-9 ? gain : 0), two = v => { const t = v.toFixed(2); return (Number(t) === 0 ? '0.00' : t).replace('-', '−'); }, pc = v => `${Math.round(100 * v)}%`;
  const steps = [
    {name: 'Predict', caption: 'An answer did better than expected. How far should one batch raise its chance?'},
    {name: 'Ratio', caption: `The ratio compares its new chance with the old one. Up to ${1 + eps}, raising it pays.`},
    {name: 'Edge', caption: `Beyond ${1 + eps} the payoff is flat. Nothing is gained by pushing on.`},
    {name: 'Bad answer', caption: `For a bad answer it is the reverse: lowering its chance pays, down to ${1 - eps}.`},
    {name: 'Wrong way', caption: 'If a good answer has become rarer, the payoff still rises. The way back stays open.'},
    {name: 'Takeaway', caption: 'The clip ends the reward for going further on one batch. Training moves in short steps.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 334], font: 16, bar: [10, 699, 32, 24], good: [58, 336, 122, 288], bad: [420, 698, 122, 288], alone: [181, 0]},
      narrow: {viewBox: [330, 416], font: 13.5, bar: [6, 322, 38, 20], good: [40, 322, 112, 222], bad: [40, 322, 276, 386], alone: [0, 60]}
    },
    lit: {'sl-clip': [2, 3]},
    state: (step, f) => ({r: step === 0 ? 1 : step === 1 ? 1 + (mild - 1) * span(f, 0.15, 0.7) : step === 2 ? mild + (pushed - mild) * span(f, 0.1, 0.65) : step === 3 ? 1 + (back - 1) * span(f, 0.15, 0.75) : step === 4 ? back : 1 + eps, good: step === 0 ? 0 : 1, bad: step < 3 ? 0 : 1, slide: step < 3 ? 0 : step === 3 ? span(f, 0, 0.12) : 1, focus: step === 3 ? 1 : step === 4 ? 0 : step === 5 ? 2 : 0, asked: step === 0}),
    dial: {value: s => s.r, set: (s, r) => ({r, good: 1, bad: 1, slide: 1, focus: 2, asked: false}), text: r => `ratio ${r.toFixed(2)}`},
    publish: s => ({ratio: num(s.r), chance: (s.r * old).toFixed(5), good: pay(s.r, 1).toFixed(5), bad: pay(s.r, -1).toFixed(5), slopes: `${slope(s.r, 1)} ${slope(s.r, -1)}`}),
    label: s => `The chance of the answer is ${pc(s.r * old)}, ${two(s.r)} times the old one.` + (s.good ? ` For a good answer the payoff is ${two(pay(s.r, 1))}${slope(s.r, 1) ? ' and still rising' : ' and flat'}.` : '') + (s.bad ? ` For a bad one it is ${two(pay(s.r, -1))}${slope(s.r, -1) ? ', and lowering the chance raises it' : ' and flat'}.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [b0, b1, by, bh] = m.bar, full = 0.5, B = p => b0 + p / full * (b1 - b0), now = s.r * old;
      pen.text(b0, by - 10, 'chance of the answer', 'm-pred m-strong', {anchor: 'start', size: m.font}); pen.rect(b0, by, b1 - b0, bh, 'sl-track', {rx: 3}); pen.rect(b0, by + 4, B(now) - b0, bh - 8, 'sl-chance', {rx: 2, 'data-mark': 'chance'}); if (s.good) pen.rect(B(old * (1 - eps)), by - 2, B(old * (1 + eps)) - B(old * (1 - eps)), bh + 4, 'sl-limits', {'data-mark': 'zone'}); pen.line(B(old), by - 5, B(old), by + bh + 5, 'sl-old', {'data-mark': 'old'}); pen.text(B(old), by + bh + (wide ? 21 : 18), `old ${pc(old)}`, 'm-note', {size: m.font}); pen.text(b1, by - 9, `now ${(100 * now).toFixed(0)}%`, 'm-pred m-strong', {anchor: 'end', size: wide ? 19 : 17, value: 'chance'});
      if (s.asked) { pen.arrow(B(old) + 6, by + bh / 2, B(old) + (wide ? 90 : 56), by + bh / 2, 'sl-pull', {head: 11}); pen.text(B(old) + (wide ? 112 : 76), by + bh / 2 + 12, '?', 'm-strong', {size: 34}); return; }
      const chart = (box, gain, title, tone, id, dim) => { const [x0, x1, y0, y1] = box, lo = gain > 0 ? 0.4 : -1.7, hi = gain > 0 ? 1.65 : -0.45, X = r => x0 + (r - low) / (high - low) * (x1 - x0), Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0), fade = dim ? 0.35 : undefined; pen.rect(X(1 - eps), y0, X(1 + eps) - X(1 - eps), y1 - y0, 'sl-zone', {opacity: fade}); pen.line(x0, y1, x1, y1, 'm-axis'); pen.line(x0, y0, x0, y1, 'm-axis'); pen.text(x0 - (wide ? 44 : 36), y0 - (wide ? 16 : 13), title, `${tone} m-strong`, {anchor: 'start', size: m.font, opacity: fade}); for (const r of [1 - eps, 1, 1 + eps]) pen.text(X(r), y1 + (wide ? 21 : 18), String(Number(r.toFixed(2))), 'm-note', {size: m.font}); pen.text(x1, y1 + (wide ? 41 : 18), 'ratio', 'm-note', {anchor: 'end', size: m.font}); const grid = [low, 1 - eps, 1 + eps, high]; pen.path('M' + grid.map(r => `${num(X(r))} ${num(Y(r * gain))}`).join('L'), 'sl-raw', {opacity: fade}); pen.path('M' + grid.map(r => `${num(X(r))} ${num(Y(pay(r, gain)))}`).join('L'), `sl-pay is-${id}`, {'data-mark': `curve-${id}`, opacity: fade}); const px = X(s.r), py = Y(pay(s.r, gain)), k = slope(s.r, gain), reach = wide ? 46 : 42; pen.line(px, y1, px, py, 'sl-drop', {opacity: fade}); if (k) pen.arrow(px, py, px + k * reach, py - reach / (x1 - x0) * (high - low) / (hi - lo) * (y1 - y0), 'sl-pull', {head: wide ? 12 : 10, opacity: fade, 'data-mark': `pull-${id}`}); pen.circle(px, py, wide ? 8 : 7, `sl-point is-${id}`, {opacity: fade, 'data-mark': `point-${id}`}); pen.text(x1, y0 - (wide ? 16 : 13), k ? 'still pays' : 'no more gain', `${k ? 'm-param' : 'm-note'} m-strong`, {anchor: 'end', size: m.font, opacity: fade, value: `verdict-${id}`}); };
      // Until the second chart is needed, the first one stands in the middle.
      const [ax, ay] = m.alone.map(v => v * (1 - s.slide)); chart([m.good[0] + ax, m.good[1] + ax, m.good[2] + ay, m.good[3] + ay], 1, 'payoff, good answer', 'm-pred', 'good', s.focus === 1); if (s.bad && s.slide === 1) chart(m.bad, -1, 'payoff, bad answer', 'm-loss', 'bad', s.focus === 0);
    }
  };
});
