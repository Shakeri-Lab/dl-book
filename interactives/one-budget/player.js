// One budget of computing: a bigger model leaves less text to read.
//
// The two colored parts are the two errors of the chapter's published fit: a model that is too
// small, and too little text. The tracked object is their sum along one fixed budget. Every number
// is computed from the constants in data-*.
window.BookScene('one-budget-excerpt', ({numbers, span, num}) => {
  const [floor, A, B, alpha, beta] = numbers('fit'), [budget] = numbers('budget'), [least, most] = numbers('range'), [small, big, chosen] = numbers('models');
  const text = n => budget / (6 * n * 1e9), model = n => A / (n * 1e9) ** alpha, reading = n => B / text(n) ** beta, all = n => model(n) + reading(n), best = ((alpha * A) / (beta * B)) ** (1 / (alpha + beta)) * (budget / 6) ** (beta / (alpha + beta)) / 1e9, log = Math.log10;
  const two = v => String(Number(v.toPrecision(2))), size = n => `${two(n)} billion`, words = n => `${two(text(n) / 1e12)} trillion`;
  const steps = [
    {name: 'Predict', caption: 'One budget: a big model with little text, or a small one with much?'},
    {name: 'Small model', caption: `${size(small)} weights can read ${words(small)} tokens. The model is too small to use them.`},
    {name: 'Big model', caption: `${size(big)} weights leave only ${words(big)} tokens. The model has read too little.`},
    {name: 'Between', caption: `The two errors together are smallest near ${size(best)} weights and ${words(best)} tokens.`},
    {name: 'Flat', caption: `The valley is flat: with ${size(chosen)} weights the error is only ${(all(chosen) - all(best)).toFixed(3)} higher.`},
    {name: 'Takeaway', caption: 'A model and its text have to grow together. One of them alone wastes the budget.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 338], font: 16, plot: [14, 476, 268, 640], ticks: [4, 10, 30, 100, 300], notes: [500, 60, 30], bar: 26},
      narrow: {viewBox: [330, 392], font: 13.5, plot: [6, 324, 222, 560], ticks: [4, 10, 30, 100, 300], notes: [6, 296, 24], bar: 18}
    },
    lit: {'ob-small': [1], 'ob-little': [2], 'ob-both': [3, 4]},
    state: (step, f) => ({at: step < 2 ? log(small) : step === 2 ? log(big) : step === 3 ? log(big) + (log(best) - log(big)) * span(f, 0.35, 0.8) : step === 4 ? log(best) + (log(chosen) - log(best)) * span(f, 0.05, 0.5) : log(best), bars: step === 0 ? 0 : step === 1 ? 1 : 2, first: step === 1 ? span(f, 0.05, 0.35) : 1, second: step === 2 ? span(f, 0.05, 0.35) : 1, land: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.3) : 1, ghost: step === 4, asked: step === 0}),
    dial: {value: s => s.at, set: (s, at) => ({at, bars: 0, first: 1, second: 1, land: 1, ghost: false, asked: false}), text: at => `${size(10 ** at)} weights`},
    publish: s => ({at: s.at, weights: 10 ** s.at, error: all(10 ** s.at)}),
    label: s => s.asked ? 'An axis from a small model with much text to a big model with little text.' : `${size(10 ** s.at)} weights and ${words(10 ** s.at)} tokens. Error from the model ${model(10 ** s.at).toFixed(3)}, from the text ${reading(10 ** s.at).toFixed(3)}, together ${all(10 ** s.at).toFixed(3)}.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [x0, x1, base, unit] = m.plot, X = n => x0 + (log(n) - log(least)) / (log(most) - log(least)) * (x1 - x0), Y = v => base - v * unit, n = 10 ** s.at, grid = Array.from({length: 61}, (_, i) => least * (most / least) ** (i / 60));
      pen.line(x0, base, x1, base, 'm-axis'); for (const t of m.ticks) { pen.line(num(X(t)), base, num(X(t)), base + 5, 'm-axis'); pen.text(Math.max(X(t), x0 + 6), base + 21, String(t), 'm-note', {size: wide ? 15 : 13}); } pen.text((x0 + x1) / 2, base + (wide ? 44 : 42), 'billion weights', 'm-note', {size: wide ? 15 : 13});
      const edge = (fn, back) => (back ? [...grid].reverse() : grid).map(g => `${num(X(g))} ${num(Y(fn(g)))}`).join('L');
      if (s.land > 0) { pen.path(`M${num(x0)} ${base}L${edge(model)}L${num(x1)} ${base}Z`, 'ob-model', {opacity: s.land}); pen.path(`M${edge(all)}L${edge(model, true)}Z`, 'ob-text', {opacity: s.land}); pen.path(`M${edge(all)}`, 'ob-sum', {opacity: s.land, 'data-mark': 'sum'}); }
      const bar = (g, grown, id) => { const w = m.bar, x = Math.min(Math.max(X(g) - w / 2, x0), x1 - w); pen.rect(num(x), num(Y(model(g) * grown)), w, num(model(g) * grown * unit), 'ob-model is-bar', {'data-mark': `model-${id}`}); pen.rect(num(x), num(Y(all(g) * grown)), w, num(reading(g) * grown * unit), 'ob-text is-bar', {'data-mark': `text-${id}`}); };
      if (s.land < 1) { if (s.bars > 0) bar(small, s.first, 'small'); if (s.bars > 1) bar(big, s.second, 'big'); }
      const left = X(small) + (wide ? 34 : 24); if (s.bars > 0 || s.land > 0) { const on = s.land > 0; pen.text(on ? x0 + 12 : left, Y(on ? 0.05 : 0.1), 'model too small', `m-strong${on ? '' : ' m-param'}`, {anchor: 'start', size: m.font}); } if (s.bars > 1 || s.land > 0) pen.text(s.land > 0 ? x1 - 10 : X(big) - (wide ? 20 : 14), Y(0.15), 'too little text', `m-strong${s.land > 0 ? '' : ' m-input'}`, {anchor: 'end', size: m.font});
      if (s.asked) { pen.text(x0 + 4, base - 30, wide ? 'small model, much text' : 'small, much text', 'm-strong', {anchor: 'start', size: m.font}); pen.text(x1 - 4, base - 30, wide ? 'big model, little text' : 'big, little text', 'm-strong', {anchor: 'end', size: m.font}); pen.text((x0 + x1) / 2, base - 96, '?', 'm-strong', {size: 36}); return; }
      if (s.ghost) pen.circle(num(X(best)), num(Y(all(best))), wide ? 6 : 5, 'ob-dot is-old', {'data-mark': 'best'}); if (s.land > 0) { pen.line(num(X(n)), base, num(X(n)), num(Y(all(n))), 'ob-now', {opacity: s.land}); pen.circle(num(X(n)), num(Y(all(n))), wide ? 8 : 6.5, 'ob-dot', {opacity: s.land, 'data-mark': 'now'}); }
      const [nx, ny, pitch] = m.notes, line = (i, name, value, cls, key) => { const y = ny + i * pitch * (wide ? 2.1 : 1); pen.text(nx, y, name, 'm-note', {anchor: 'start', size: wide ? 15 : 13.5}); pen.text(wide ? nx : m.viewBox[0] - 6, wide ? y + 25 : y, value, `${cls} m-strong`, {anchor: wide ? 'start' : 'end', size: wide ? 21 : 15.5, value: key}); };
      line(0, 'model', `${size(n)} weights`, 'm-param', 'weights'); line(1, 'text', `${words(n)} tokens`, 'm-input', 'tokens'); line(2, 'error above the floor', all(n).toFixed(3), 'm-strong', 'error');
    }
  };
});
