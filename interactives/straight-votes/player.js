// DPO: votes between two answers move their chances, measured from the old model.
//
// The tracked object is the forecast that answer A wins, made from how much both chances have grown.
// Training pushes until this forecast agrees with the votes. One batch of votes, a penalty of 1, and a
// model with one free score for each answer; the path is computed by gradient steps.
window.BookScene('straight-votes-excerpt', ({numbers, span, num}) => {
  const old = numbers('old'), [usual] = numbers('votes'), [rate] = numbers('rate'), [rounds, early] = numbers('steps'), squash = x => 1 / (1 + Math.exp(-x)), rest = v => Math.log(v / (1 - v)) / 2, path = [0]; for (let k = 0; k < rounds; k++) path.push(path[k] + rate * (usual / 100 - squash(2 * path[k]))); const walk = t => { const k = Math.min(rounds - 1, Math.floor(t)); return path[k] + (path[k + 1] - path[k]) * (t - k); }, chances = d => { const z = [old[0] * Math.exp(d), old[1] * Math.exp(-d), old[2]], sum = z.reduce((a, b) => a + b, 0); return z.map(v => v / sum); }, pc = v => `${Math.round(100 * v)}%`, times = v => `× ${v.toFixed(2)}`, names = ['A', 'B', 'others'];
  const end = chances(rest(usual / 100));
  const steps = [
    {name: 'Predict', caption: `${usual} of 100 people prefer answer A to B. Can a model learn this directly?`},
    {name: 'Forecast', caption: 'DPO asks which chance has grown more. At the start neither has, so it forecasts 50%.'},
    {name: 'Push', caption: 'The votes say more than 50%. So A is pushed up and B down.'},
    {name: 'Rest', caption: `The push ends when the forecast is ${usual}%. A has doubled, and B has halved.`},
    {name: 'Start', caption: `A ends at ${pc(end[0])}. The votes set the change, the old model sets the start.`},
    {name: 'Takeaway', caption: 'DPO turns votes straight into changed chances, always measured from the old model.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 322], font: 16, bars: [76, 322, 62, 78, 34], scale: [418, 700], rows: [84, 190], push: 274, alone: [150, 0]},
      narrow: {viewBox: [330, 404], font: 13.5, bars: [54, 256, 44, 54, 24], scale: [6, 322], rows: [236, 300], push: 364, alone: [0, 90]}
    },
    lit: {'sv-new': [1, 4], 'sv-goal': [2, 3]},
    state: (step, f) => ({votes: usual, d: step < 2 ? 0 : step === 2 ? walk(early * span(f, 0.15, 0.85)) : step === 3 ? (f > 0.8 ? rest(usual / 100) : walk(early + (rounds - early) * span(f, 0.05, 0.8))) : rest(usual / 100), push: step === 2 || step === 3 ? 1 : 0, compare: step >= 1 ? 1 : 0, mark: step === 4 ? 1 : 0, slide: step === 0 ? 0 : step === 1 ? span(f, 0, 0.12) : 1, asked: step === 0}),
    dial: {value: s => s.votes, set: (s, votes) => ({votes: Math.round(votes), d: rest(Math.round(votes) / 100), push: 0, compare: 1, mark: 0, slide: 1, asked: false}), text: v => `${Math.round(v)} of 100`},
    publish: s => { const p = chances(s.d); return {votes: s.votes, forecast: squash(2 * s.d).toFixed(5), a: p[0].toFixed(5), b: p[1].toFixed(5), others: p[2].toFixed(5)}; },
    label: s => { const p = chances(s.d); return `Answer A has a chance of ${pc(p[0])} and answer B ${pc(p[1])}.` + (s.asked ? '' : ` The forecast for A is ${pc(squash(2 * s.d))}, and the votes say ${s.votes}%.`); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [bx0, bx1, by, pitch, thick] = m.bars, sx = m.alone[0] * (1 - s.slide), sy = m.alone[1] * (1 - s.slide), b0 = bx0 + sx, b1 = bx1 + sx, p = chances(s.d), full = 0.88, B = v => b0 + v / full * (b1 - b0), big = wide ? 20 : 17;
      pen.text(wide ? b0 - 66 : b0 - 50, by + sy - (wide ? 32 : 26), s.asked ? 'chances of the old model' : 'chance of each answer', 'm-strong', {anchor: 'start', size: m.font}); if (!s.asked && s.slide === 1) pen.text(wide ? 384 : 322, by - (wide ? 32 : 26), 'new : old', 'm-note', {anchor: 'end', size: m.font});
      names.forEach((n, i) => { const y = by + sy + i * pitch - (wide ? 14 : 8), tone = ['m-pred', 'm-loss', 'm-note'][i], cls = ['is-a', 'is-b', ''][i]; pen.text(b0 - 10, y + thick / 2 + 6, n, `${tone} m-strong`, {anchor: 'end', size: i < 2 ? big : m.font}); pen.rect(b0, y, b1 - b0, thick, 'sv-track', {rx: 3}); pen.rect(b0, y, B(p[i]) - b0, thick, `sv-bar ${cls}`, {rx: 3, 'data-mark': `bar-${i}`}); pen.text(B(Math.max(p[i], old[i])) + 8, y + thick / 2 + 6, pc(p[i]), 'm-strong', {anchor: 'start', size: big, value: `chance-${i}`}); if (!s.asked) pen.line(B(old[i]), y - 5, B(old[i]), y + thick + 5, `sv-old ${s.mark ? 'is-lit' : ''}`, {'data-mark': `old-${i}`}); if (s.compare && s.slide === 1) pen.text(wide ? 384 : 322, y + thick / 2 + 6, times(p[i] / old[i]), i < 2 ? `${tone} m-strong` : 'm-note', {anchor: 'end', size: wide ? 17 : 14.5, value: `growth-${i}`});
        const gap = s.votes / 100 - squash(2 * s.d); if (s.push && i < 2 && gap > 0.012) { const q = gap * (wide ? 150 : 110), at = B(p[i]), sign = i ? -1 : 1, ay = y + thick + (wide ? 12 : 9); pen.arrow(at, ay, at + sign * (q + 10), ay, `sv-push ${cls}`, {head: 9, 'data-mark': `push-${i}`}); } }); if (!s.asked) pen.text(b0, by + 3 * pitch - (wide ? 22 : 14), '| the old model', 'm-note', {anchor: 'start', size: m.font});
      const [c0, c1] = m.scale; if (s.asked) { if (wide) pen.text(b1 + 90, by + pitch + 12, '?', 'm-strong', {size: 34}); else pen.text((c0 + c1) / 2, 330, '?', 'm-strong', {size: 34}); return; } if (s.slide < 1) return;
      const C = v => c0 + v * (c1 - c0), high = wide ? 26 : 18, row = (i, word, v, cls, tone, id) => { const y = m.rows[i]; pen.text(c0, y - 9, word, 'm-strong', {anchor: 'start', size: m.font}); pen.text(c1, y - 8, pc(v), `${tone} m-strong`, {anchor: 'end', size: wide ? 22 : 18, value: id}); pen.rect(c0, y, c1 - c0, high, 'sv-track', {rx: 3}); pen.rect(c0, y, C(v) - c0, high, `sv-bar ${cls}`, {rx: 3, 'data-mark': id}); }; row(0, 'votes for A', s.votes / 100, 'is-votes', 'm-target', 'votes'); row(1, 'forecast for A', squash(2 * s.d), 'is-forecast', 'm-param', 'forecast'); pen.line(C(s.votes / 100), m.rows[1] - 4, C(s.votes / 100), m.rows[1] + high + 6, 'sv-goal-line', {'data-mark': 'goal'});
      const gap = s.votes / 100 - squash(2 * s.d); pen.text(c0, m.push, gap > 0.005 ? 'still to learn' : 'the forecast agrees', 'm-note', {anchor: 'start', size: m.font}); if (gap > 0.005) pen.text(c1, m.push + 1, `${Math.round(100 * gap)} points`, 'm-strong', {anchor: 'end', size: wide ? 20 : 17, value: 'gap'});
    }
  };
});
