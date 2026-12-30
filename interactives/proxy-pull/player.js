// A learned score as a goal: pushed gently it helps, pushed hard it leaves the tested region.
//
// Above, the learned score and the true value of an answer by its length. Below, the answers that
// the policy gives. The tracked object is that hill. All weights are the chapter's; the policy is
// the exact one at every pressure, recomputed here from the 401 candidate lengths.
window.BookScene('proxy-pull-excerpt', ({numbers, span, num}) => {
  const good = numbers('true'), fitted = numbers('learned'), [evidence] = numbers('evidence'), [middle, width] = numbers('reference'), [gentle, hard] = numbers('pressures'), [longest, many] = numbers('lengths');
  const lengths = Array.from({length: many}, (_, i) => longest * i / (many - 1)), value = (w, x) => w[0] * evidence + w[1] * x + w[2] * Math.max(x - 1, 0) ** 2, start = lengths.map(x => -0.5 * ((x - middle) / width) ** 2);
  const policy = push => { const a = lengths.map((x, i) => start[i] + push * value(fitted, x)), top = Math.max(...a), e = a.map(v => Math.exp(v - top)), sum = e.reduce((s, v) => s + v, 0); return e.map(v => v / sum); }, mean = (p, w) => p.reduce((s, v, i) => s + v * value(w, lengths[i]), 0);
  const read = push => { const p = policy(push); return {p, score: mean(p, fitted), worth: mean(p, good), length: p.reduce((s, v, i) => s + v * lengths[i], 0)}; }, begin = read(0), far = read(hard), one = v => v.toFixed(1);
  const steps = [
    {name: 'Predict', caption: 'People compared short answers, and a score was fitted. Should we push for the highest score?'},
    {name: 'Agree', caption: 'Where people compared answers, the score follows the true value closely.'},
    {name: 'Push', caption: 'Push gently toward a high score. The answers grow a little longer, and better.'},
    {name: 'Push hard', caption: `Push harder. The score climbs to ${one(far.score)}, but the true value falls to ${one(far.worth)}.`},
    {name: 'Why', caption: 'Nobody compared long answers, so the score never learned that they get worse.'},
    {name: 'Takeaway', caption: 'A score can be trusted where it was tested. Keep checking the true goal.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 338], font: 16, plot: [12, 446, 196, 54], hill: [288, 66], bars: [482, 96, 216, 84], side: 1},
      narrow: {viewBox: [330, 448], font: 13.5, plot: [6, 324, 172, 47], hill: [252, 54], bars: [6, 340, 318, 54], side: 0}
    },
    lit: {'pp-pushing': [2, 3], 'pp-scoring': [4]},
    state: (step, f) => ({push: step < 2 ? 0 : step === 2 ? gentle * span(f, 0.1, 0.7) : step === 3 ? gentle + (hard - gentle) * span(f, 0.1, 0.7) : hard, seen: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.5) : step === 2 ? 1 : step === 3 ? 1 + (longest - 1) * span(f, 0.05, 0.6) : longest, gap: step === 4 ? span(f, 0.05, 0.3) : 0, bars: step === 0 ? 0 : 1}),
    dial: {value: s => s.push, set: (s, push) => ({push, seen: longest, gap: 0, bars: 1}), text: push => `pressure ${Number(push.toFixed(1))}`},
    publish: s => { const r = read(s.push); return {push: s.push, score: r.score, worth: r.worth, length: r.length}; },
    label: s => { const r = read(s.push); return `Answers of mean length ${one(r.length)}` + (s.bars ? `, with a learned score of ${one(r.score)} and a true value of ${one(r.worth)}.` : ', a rising learned score, and a shaded region where people compared answers.'); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [x0, x1, zero, unit] = m.plot, X = x => x0 + x / longest * (x1 - x0), Y = v => zero - v * unit, [floor, tall] = m.hill, now = read(s.push);
      pen.rect(X(0), 8, X(1) - X(0), floor - 8, 'pp-tested', {rx: 3}); pen.text(X(0) + 6, 25, 'compared', 'm-note', {anchor: 'start', size: wide ? 15 : 13}); pen.text(X(0) + 6, wide ? 43 : 40, 'by people', 'm-note', {anchor: 'start', size: wide ? 15 : 13});
      const trace = (w, upto) => { const p = []; for (let x = 0; x <= upto + 1e-9; x += 0.02) { const v = value(w, x); if (v < 0) break; p.push(`${num(X(x))} ${num(Y(v))}`); } return p.length > 1 ? 'M' + p.join('L') : ''; };
      pen.line(X(0), zero, X(longest), zero, 'm-axis'); pen.path(trace(fitted, longest), 'pp-score-line', {'data-mark': 'score'}); pen.text(X(wide ? 2.62 : 2.45), Y(value(fitted, 2.6)) - (wide ? 16 : 14), 'learned score', 'm-param m-strong', {anchor: 'end', size: m.font});
      const worth = trace(good, s.seen); if (worth) pen.path(worth, 'pp-true-line', {'data-mark': 'true'}); if (s.seen > 2.4) pen.text(X(2.3) + 10, Y(value(good, 2.3)) - 2, 'true value', 'm-pred m-strong', {anchor: 'start', size: m.font}); else if (s.seen >= 1) pen.text(X(1) + 9, Y(value(good, 1)) + 20, 'true value', 'm-pred m-strong', {anchor: 'start', size: m.font});
      if (!s.bars) pen.text(X(longest) - 14, Y(value(fitted, longest)) + 44, '?', 'm-strong', {size: 32});
      if (s.gap > 0) { const x = 2, a = Y(value(fitted, x)) + 5, b = Y(value(good, x)) - 5; pen.arrow(X(x), a, X(x), a + (b - a) * s.gap, 'pp-gap', {head: 8, 'data-mark': 'gap'}); if (s.gap === 1) pen.text(X(x) + 10, (a + b) / 2 + 5, 'never seen', 'm-loss m-strong', {anchor: 'start', size: m.font}); }
      const most = Math.max(...now.p), hill = now.p.map((v, i) => `${num(X(lengths[i]))} ${num(floor - tall * v / most)}`); pen.path(`M${num(X(0))} ${floor}L${hill.join('L')}L${num(X(longest))} ${floor}Z`, 'pp-hill', {'data-mark': 'hill'}); pen.line(X(0), floor, X(longest), floor, 'm-axis');
      pen.text(X(longest) - 2, floor - tall - 6, wide ? 'answers of the model' : 'the model’s answers', 'm-input m-strong', {anchor: 'end', size: m.font}); for (let k = 0; k <= longest; k++) pen.text(X(k) + (k === 0 ? 5 : k === longest ? -5 : 0), floor + 19, String(k), 'm-note', {size: wide ? 15 : 13}); pen.text(X(longest / 2), floor + (wide ? 39 : 36), 'length of an answer', 'm-note', {size: wide ? 15 : 13});
      if (!s.bars) return; const [bx, by, long, step] = m.bars; pen.text(bx, wide ? by - 46 : by - 26, `pressure ${Number(s.push.toFixed(1))}`, 'm-strong', {anchor: 'start', size: wide ? 21 : 17, value: 'push'});
      [['learned score', now.score, begin.score, 'is-score', 'm-param'], ['true value', now.worth, begin.worth, 'is-true', 'm-pred']].forEach(([name, v, was, cls, tone], i) => { const y = by + i * step; pen.text(bx, y, name, `m-strong ${tone}`, {anchor: 'start', size: m.font}); pen.text(bx + long, y, one(v), 'm-strong', {anchor: 'end', size: wide ? 21 : 17, value: cls.slice(3)}); pen.rect(bx, y + 9, long, 18, 'pp-track', {rx: 2}); pen.rect(bx, y + 9, long * v / 2.1, 18, `pp-bar ${cls}`, {rx: 2, 'data-mark': `bar-${cls}`}); pen.line(bx + long * was / 2.1, y + 5, bx + long * was / 2.1, y + 31, 'pp-start'); });
      if (s.push > 0) pen.text(bx + long * begin.worth / 2.1, by + step + (wide ? 49 : 43), 'before the push', 'm-note', {size: wide ? 15 : 13});
    }
  };
});
