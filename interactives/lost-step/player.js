// Rounding: a step smaller than half the gap between stored numbers disappears.
//
// Two rulers show the numbers near 1 that can be stored in 16 and in 32 bits. The tracked object
// is the weight on each ruler. Every step is computed and rounded here by the rule "nearest, ties
// to even", with 11 significant bits and, for 32 bits, by the browser's own rounding.
window.BookScene('lost-step-excerpt', ({numbers, span, clamp01, num}) => {
  const [first] = numbers('weight'), [small] = numbers('step'), [times] = numbers('times'), [bits] = numbers('bits'), [low, high] = numbers('window');
  const gapAt = x => 2 ** (Math.floor(Math.log2(x)) - bits + 1), half = v => { const k = Math.floor(v), r = v - k; return r > 0.5 || (r === 0.5 && k % 2) ? k + 1 : k; }, store = x => { const g = gapAt(x); return half(x / g) * g; }, below = first - gapAt(first) / 2;
  const walk = (step, keep) => { const at = [first]; for (let i = 0; i < times; i++) at.push(keep(at[i] - step)); return at; }, short = v => String(Number(v.toFixed(5))), trim = v => String(Number(v.toFixed(4)));
  const steps = [
    {name: 'Predict', caption: `A weight of ${first} takes three small steps down, ${small} each. Where does it end?`},
    {name: 'Gaps', caption: `In 16 bits only some numbers can be stored. Below 1, the next is ${trim(below)}.`},
    {name: 'One step', caption: 'The step ends closer to 1 than to the next number. Rounding returns it to 1.'},
    {name: 'Three steps', caption: 'Three steps, and three times back to 1. The weight has not moved.'},
    {name: '32 bits', caption: `In 32 bits the numbers lie close together. The same steps reach ${trim(first - times * small)}.`},
    {name: 'Takeaway', caption: 'A step smaller than half a gap is lost. Keep the weights in more bits.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 340], font: 16, from: 14, to: 699, lanes: [112, 286], up: 84, hop: 34, r: 8, labels: [0, 1, 2, 3]},
      narrow: {viewBox: [330, 344], font: 13.5, from: 6, to: 324, lanes: [118, 290], up: 88, hop: 28, r: 6.5, labels: [0, 1, 2, 3]}
    },
    lit: {'ls-spacing': [1], 'ls-stepping': [2, 3, 4]},
    state: (step, f) => ({step: small, marks: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : 1, zone: step < 2 ? 0 : step === 2 ? span(f, 0.45, 0.6) : 1, coarse: step < 2 ? 0 : step === 2 ? clamp01((f - 0.05) / 0.8) : step === 3 ? 1 + (times - 1) * clamp01((f - 0.05) / 0.75) : times, fine: step < 4 ? 0 : step === 4 ? times * clamp01((f - 0.05) / 0.75) : times, other: step === 0 || step === 4 || step === 5 ? 1 : 0.35, asked: step === 0}),
    dial: {value: s => s.step, set: (s, step) => ({step, marks: 1, zone: 1, coarse: times, fine: times, other: 1, asked: false}), text: step => `steps of ${short(step)}`},
    publish: s => ({size: s.step, coarse: walk(s.step, store)[Math.floor(s.coarse + 1e-9)], fine: walk(s.step, Math.fround)[Math.floor(s.fine + 1e-9)], taken: Math.floor(s.coarse + 1e-9)}),
    label: s => s.asked ? 'Two rulers with a weight at 1: one for 16 bits and one for 32 bits.' : `Stored in 16 bits the weight is ${trim(walk(s.step, store)[Math.floor(s.coarse + 1e-9)])} after ${Math.floor(s.coarse + 1e-9)} steps of ${short(s.step)}.` + (s.fine >= times ? ` Stored in 32 bits it is ${trim(walk(s.step, Math.fround)[times])}.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, X = x => m.from + (x - low) / (high - low) * (m.to - m.from), grid = []; for (let x = first; x > low; x = store(x - gapAt(x) * 0.5000001)) grid.push(x);
      const lane = (y, name, path, taken, keep, dim, coarse) => {
        const done = Math.min(times, Math.floor(taken + 1e-9)), t = taken - done, at = path[done], next = done < times ? at - s.step : at;
        pen.text(m.from, y - m.up, name, 'm-strong', {anchor: 'start', size: m.font, opacity: dim});
        if (coarse && s.zone > 0) { const a = first - gapAt(first - 1e-9) / 2; pen.rect(X(a), y - 11, X(high) - X(a), 22, 'ls-zone', {opacity: s.zone, 'data-mark': 'zone'}); }
        pen.line(m.from, y, m.to, y, coarse ? 'm-axis' : 'ls-dense', {opacity: dim});
        if (coarse && s.marks > 0) grid.forEach((x, i) => { pen.line(num(X(x)), y - 11, num(X(x)), y + 11, 'ls-mark', {opacity: s.marks, 'data-mark': `grid-${i}`}); if (m.labels.includes(i)) pen.text(Math.max(X(x), m.from + 23), y + 31, i ? x.toFixed(4) : '1', 'm-note', {size: wide ? 15 : 13, opacity: s.marks, value: `grid-${i}`}); });
        if (!coarse) for (const x of [0, 1, 2, 3].map(k => first - k * 5 * small)) if (x > low) { pen.line(num(X(x)), y - 5, num(X(x)), y + 11, 'ls-tick', {opacity: dim}); pen.text(X(x), y + 31, x === first ? '1' : x.toFixed(4), 'm-note', {size: wide ? 15 : 13, opacity: dim}); }
        // A finished step: a thin hop to where it ends, and a thick one to where it is stored.
        const hop = (a, b, cls, rise, mark, part = 1) => { const n = 16, p = Array.from({length: n + 1}, (_, k) => { const u = part * k / n; return `${num(X(a) + (X(b) - X(a)) * u)} ${num(y - 12 - 4 * rise * u * (1 - u))}`; }); pen.path('M' + p.join('L'), cls, {'data-mark': mark}); };
        const lift = (a, b) => Math.min(m.hop, 1.9 * Math.abs(X(b) - X(a)));
        for (let i = 0; i < done; i++) { const end = path[i] - s.step; hop(path[i], end, 'ls-hop', m.hop * 0.62, `hop-${coarse ? 'a' : 'b'}-${i}`); if (coarse) hop(end, path[i + 1], 'ls-round', lift(end, path[i + 1]), `round-${i}`); }
        let spot = at; if (done < times && t > 0) { const go = coarse ? clamp01(t / 0.4) : t, back = coarse ? clamp01((t - 0.6) / 0.3) : 0; hop(at, next, 'ls-hop', m.hop * 0.62, 'hop-now', go); spot = at - s.step * go; if (back > 0) { hop(next, keep(next), 'ls-round', lift(next, keep(next)), 'round-now', back); spot = next + (keep(next) - next) * back; } }
        pen.circle(num(X(spot)), y, m.r, `ls-weight ${coarse ? 'is-coarse' : 'is-fine'}`, {opacity: dim, 'data-mark': coarse ? 'weight-a' : 'weight-b'});
        if (s.asked) pen.text(X(first - 7 * small), y - 20, '?', 'm-strong', {size: 28}); else if (done) pen.text(m.to, y - m.up, `after ${done} ${done === 1 ? 'step' : 'steps'}: ${trim(at)}`, `m-strong ${at === first ? 'm-loss' : 'm-pred'}`, {anchor: 'end', size: wide ? 19 : 15, value: coarse ? 'coarse' : 'fine'});
      };
      lane(m.lanes[0], 'stored in 16 bits', walk(s.step, store), s.coarse, store, 1, true); lane(m.lanes[1], 'stored in 32 bits', walk(s.step, Math.fround), s.fine, Math.fround, s.other, false);
      if (s.zone > 0) pen.text(m.to, m.lanes[0] + (wide ? 51 : 52), wide ? 'the shaded part is stored as 1' : 'shaded: stored as 1', 'm-param', {anchor: 'end', size: wide ? 15 : 13, opacity: s.zone});
    }
  };
});
