// Generative adversarial networks: a judge learns to tell real from forged, a forger follows it.
//
// Below, the real data and the forgeries as hills over one axis. Above, what the best judge says
// at every place. The tracked object is the hill of the forger. The places of the hills are made
// up; the judge is the exact best one for the two hills.
window.BookScene('two-players-excerpt', ({numbers, span, num}) => {
  const [home] = numbers('real'), [other] = numbers('other'), [width] = numbers('width'), places = numbers('rounds'), [low, high] = numbers('range'), bell = (x, m) => Math.exp(-((x - m) ** 2) / (2 * width * width)) / (width * Math.sqrt(2 * Math.PI));
  const real = (x, split) => (1 - split / 2) * bell(x, home) + split / 2 * bell(x, other), judge = (x, s) => { const a = real(x, s.split), b = bell(x, s.forger); return a / (a + b); };
  const steps = [
    {name: 'Predict', caption: 'One network forges samples, another judges them. How does the forger get better?'},
    {name: 'Judge', caption: 'The judge learns to say “real” where real data are more common than forgeries.'},
    {name: 'Forge', caption: 'The forger moves its samples to where the judge says “real”.'},
    {name: 'Again', caption: 'The judge learns again, and the forger follows again, round after round.'},
    {name: 'Equal', caption: 'When the forgeries look like the data, the judge can only say 50% everywhere.'},
    {name: 'Risk', caption: 'The data may have two groups. A forger that covers only one is still often believed.'},
    {name: 'Takeaway', caption: 'Two networks train each other: one learns to judge, the other to be believed.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, from: 60, to: 699, judge: [44, 124], floor: 298, tall: 250},
      narrow: {viewBox: [330, 330], font: 13.5, from: 46, to: 325, judge: [44, 118], floor: 302, tall: 240}
    },
    lit: {'tp-judging': [1, 3], 'tp-forging': [2, 5]},
    state(step, f) {
      // One round: the judge is right for the present place, then the forger moves toward "real".
      const last = places.length - 1, move = (a, b, from, to) => a + (b - a) * span(f, from, to), forger = step < 2 ? places[0] : step === 2 ? move(places[0], places[1], 0.15, 0.6) : step === 3 ? (f < 0.5 ? move(places[1], places[2], 0.15, 0.4) : move(places[2], places[3], 0.6, 0.85)) : places[last];
      const known = step < 2 ? places[0] : step === 2 ? places[0] : step === 3 ? (f < 0.5 ? places[1] : places[2]) : places[last];
      return {forger, known, judge: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.5) : 1, split: step === 5 ? span(f, 0.05, 0.35) : 0, arrow: step === 2 || step === 3 ? 1 : 0, asked: step === 0};
    },
    dial: {value: s => s.forger, set: (s, forger) => ({forger, known: forger, judge: 1, split: 0, arrow: 0, asked: false}), text: v => v.toFixed(1)},
    publish: s => { const at = {split: s.split, forger: s.known}; return {forger: s.forger, home: judge(home, at), here: judge(s.forger, at)}; },
    label: s => { const at = {split: s.split, forger: s.known}; return `Real data around ${home}${s.split ? ` and ${other}` : ''}, forgeries around ${s.forger.toFixed(1)}.` + (s.judge === 1 ? ` The judge says real with ${Math.round(100 * judge(s.forger, at))}% at the forgeries and ${Math.round(100 * judge(home, at))}% at the real data.` : ''); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, X = x => m.from + (x - low) / (high - low) * (m.to - m.from), [top, foot] = m.judge, J = p => foot - p * (foot - top), grid = Array.from({length: 101}, (_, i) => low + (high - low) * i / 100), at = {split: s.split, forger: s.known};
      const hill = (fn, cls, id) => pen.path(`M${num(m.from)} ${m.floor}L${grid.map(x => `${num(X(x))} ${num(m.floor - m.tall * fn(x))}`).join('L')}L${num(m.to)} ${m.floor}Z`, cls, {'data-mark': id});
      pen.text(m.from, 20, 'the judge says “real”', 'm-param m-strong', {anchor: 'start', size: m.font}); for (const [p, t] of [[1, '100%'], [0.5, '50%'], [0, '0%']]) { pen.line(m.from, J(p), m.to, J(p), p === 0.5 ? 'tp-half' : 'm-axis'); pen.text(m.from - 6, J(p) + 5, t, 'm-note', {anchor: 'end', size: wide ? 15 : 13}); }
      if (s.judge > 0) pen.path('M' + grid.slice(0, Math.max(2, Math.ceil(grid.length * s.judge))).map(x => `${num(X(x))} ${num(J(judge(x, at)))}`).join('L'), 'tp-judge', {'data-mark': 'judge'}); else if (s.asked) pen.text((m.from + m.to) / 2, J(0.5) + 11, '?', 'm-strong tp-halo', {size: 32});
      hill(x => real(x, s.split), 'tp-real-hill', 'real'); hill(x => bell(x, s.forger), 'tp-fake-hill', 'fake'); pen.line(m.from, m.floor, m.to, m.floor, 'm-axis');
      const peak = m.floor - m.tall * bell(0, 0), close = Math.abs(s.forger - home) < (wide ? 1.5 : 2.4), label = (x, text, cls, id, up = 0, anchor = 'middle') => pen.text(Math.min(Math.max(X(x), m.from + 34), m.to - 36), peak - 9 - up, text, `${cls} m-strong`, {size: m.font, anchor, value: id});
      if (s.split > 0) { pen.text(X(other), m.floor - m.tall * bell(0, 0) / 2 - 12, 'missed', 'm-loss m-strong', {size: m.font, opacity: s.split, value: 'missed'}); label(home, 'real data', 'm-target', 'real', wide ? 18 : 16); label(home, 'forgeries', 'm-pred', 'fake'); } else { label(home, 'real data', 'm-target', 'real', close ? wide ? 18 : 16 : 0); label(s.forger, 'forgeries', 'm-pred', 'fake'); }
      if (s.arrow && s.forger < home - 0.05) { const y = m.floor - 24, a = X(s.forger) + 6; pen.arrow(a, y, a + (wide ? 58 : 34), y, 'tp-arrow', {head: 10, 'data-mark': 'arrow'}); }
    }
  };
});
