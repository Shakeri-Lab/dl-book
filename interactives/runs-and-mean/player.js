// Standard deviation and standard error: more runs pin down the mean, and the runs still differ.
//
// Every dot is the accuracy of one training run. The tracked objects are two bars under the dots:
// the spread of the runs and the doubt about their mean. The runs are drawn from a declared seed;
// both bars are computed from the runs on the screen.
window.BookScene('runs-and-mean-excerpt', ({numbers, span, num}) => {
  const [seed] = numbers('seed'), [center, wideness] = numbers('law'), [few, some, many] = numbers('counts'), [low, high] = numbers('range'), [bin] = numbers('bin');
  let word = seed; const uniform = () => { word = word + 0x6D2B79F5 | 0; let t = Math.imul(word ^ word >>> 15, 1 | word); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, normal = () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
  const runs = Array.from({length: many}, () => center + wideness * normal());
  const read = k => { const v = runs.slice(0, k), mean = v.reduce((a, b) => a + b, 0) / k, sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (k - 1)); return {mean, sd, se: sd / Math.sqrt(k)}; }, two = v => v.toFixed(v < 0.995 ? 2 : 1), a = read(few), b = read(some), c = read(many);
  const steps = [
    {name: 'Predict', caption: `${few} training runs gave ${few} accuracies. With more runs, what will shrink?`},
    {name: 'Spread', caption: `A run lies about ${two(a.sd)} points from the mean. This is the standard deviation.`},
    {name: 'Doubt', caption: `The mean itself is uncertain by about ${two(a.se)} points. This is the standard error.`},
    {name: 'More runs', caption: `With ${some} runs the spread stays near ${two(b.sd)}, and the doubt is halved.`},
    {name: 'Many runs', caption: `With ${many} runs the spread is ${two(c.sd)}, and the doubt is only ${two(c.se)}.`},
    {name: 'Takeaway', caption: 'More runs pin down the mean. The next single run is as uncertain as before.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 338], font: 16, from: 20, to: 693, base: 168, r: 6.6, rise: 13.6, bars: [236, 304], tick: 2},
      narrow: {viewBox: [330, 332], font: 13.5, from: 8, to: 322, base: 164, r: 5, rise: 10.6, bars: [232, 300], tick: 2}
    },
    lit: {'rm-spreading': [1], 'rm-doubting': [2], 'rm-counting': [3, 4]},
    state: (step, f) => ({runs: step < 3 ? few : step === 3 ? few + (some - few) * span(f, 0.05, 0.6) : step === 4 ? some + (many - some) * span(f, 0.05, 0.7) : many, spread: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : 1, doubt: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.4) : 1, asked: step === 0}),
    dial: {value: s => Math.round(s.runs), set: (s, k) => ({runs: k, spread: 1, doubt: 1, asked: false}), text: k => `${Math.round(k)} runs`},
    publish: s => { const r = read(Math.round(s.runs)); return {runs: Math.round(s.runs), mean: r.mean, sd: r.sd, se: r.se}; },
    label: s => { const k = Math.round(s.runs), r = read(k); return `${k} dots, one for each training run.` + (s.doubt === 1 ? ` The runs spread by ${two(r.sd)} points, and their mean is uncertain by ${two(r.se)}.` : s.spread === 1 ? ` The runs spread by ${two(r.sd)} points.` : ''); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, X = x => m.from + (x - low) / (high - low) * (m.to - m.from), k = Math.round(s.runs), r = read(k), piles = {};
      pen.text(m.from, 28, `${k} runs`, 'm-input m-strong', {anchor: 'start', size: wide ? 24 : 19, value: 'runs'}); pen.line(m.from, m.base, m.to, m.base, 'm-axis'); for (let v = low; v <= high; v += m.tick) { pen.line(num(X(v)), m.base, num(X(v)), m.base + 5, 'm-axis'); pen.text(Math.min(Math.max(X(v), m.from + 9), m.to - 9), m.base + 21, String(v), 'm-note', {size: wide ? 15 : 13}); }
      pen.text(m.to, 26, 'accuracy in percent', 'm-note', {anchor: 'end', size: wide ? 15 : 13});
      for (let i = 0; i < k; i++) { const pile = Math.round(runs[i] / bin), high2 = piles[pile] = (piles[pile] || 0) + 1; pen.circle(num(X(pile * bin)), m.base - 2 - m.r - (high2 - 1) * m.rise, m.r, i < few ? 'rm-run is-first' : 'rm-run', {'data-mark': `run-${i}`}); }
      const middle = num(X(r.mean)); if (s.doubt > 0) pen.line(middle, m.bars[0] + 4, middle, m.bars[1] - 32, 'rm-middle', {opacity: s.doubt});
      const bar = (y, reach, grown, cls, tone, text, value) => { if (grown <= 0) return; const w = reach * grown; pen.line(num(X(r.mean - w)), y, num(X(r.mean + w)), y, `rm-bar ${cls}`, {'data-mark': `bar-${value}`}); for (const e of [-w, w]) pen.line(num(X(r.mean + e)), y - 8, num(X(r.mean + e)), y + 8, `rm-cap ${cls}`); pen.circle(middle, y, wide ? 5.5 : 3.4, `rm-center ${cls}`, {'data-mark': `center-${value}`}); pen.text(X(r.mean), y - 15, `${text} ± ${two(reach)}`, `${tone} m-strong`, {size: wide ? 17 : 14.5, value}); };
      bar(m.bars[0], r.sd, s.spread, 'is-sd', 'm-input', 'one run', 'sd'); bar(m.bars[1], r.se, s.doubt, 'is-se', 'm-param', 'the mean', 'se');
      if (s.asked) pen.text(X(center), m.bars[0] + 12, '?', 'm-strong', {size: 34});
    }
  };
});
