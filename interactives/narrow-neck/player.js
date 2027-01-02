// The 1 × 1 bottleneck: squeeze the maps before the costly window.
//
// Two ways from 256 maps to 128. The tracked object is the neck, the number of maps in between, and
// with it the number of weights. Sizes and counts are those of the chapter's Inception branch.
window.BookScene('narrow-neck-excerpt', ({numbers, span, clamp01, num}) => {
  const [into, out] = numbers('maps'), [side] = numbers('window'), [usual] = numbers('neck'), window2 = side * side, direct = window2 * into * out, first = n => into * n, second = n => window2 * n * out, total = n => first(n) + second(n), count = n => Math.round(n).toLocaleString('en-US'), saved = n => `${Math.abs(100 * (1 - total(n) / direct)).toFixed(1)}%`;
  const steps = [
    {name: 'Predict', caption: `A layer turns ${into} maps into ${out}, with ${side}\u00a0×\u00a0${side} windows. Are fewer weights possible?`},
    {name: 'Direct', caption: `Every output map has a ${side}\u00a0×\u00a0${side} slice for every input map: ${count(direct)} weights.`},
    {name: 'Squeeze', caption: `First mix the maps down to ${usual}, pixel by pixel. That costs only ${count(first(usual))} weights.`},
    {name: 'Window', caption: `The costly windows now read ${usual} maps in place of ${into}: ${count(second(usual))} weights.`},
    {name: 'Sum', caption: `Together ${count(total(usual))}, which is ${saved(usual)} less, with the same maps going in and coming out.`},
    {name: 'Takeaway', caption: 'Squeeze the maps before the costly window. What passes the neck has to be enough.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, rows: [88, 234], left: [24, 166, 308], tall: 112, bar: [392, 700], stack: 18, alone: [182, 73]},
      narrow: {viewBox: [330, 404], font: 13.5, rows: [72, 260], left: [10, 158, 306], tall: 84, bar: [6, 322], stack: 14, alone: [0, 88]}
    },
    lit: {'nn-one': [2], 'nn-two': [3]},
    state: (step, f) => ({n: usual, a: step === 0 ? 0 : step === 1 ? span(f, 0.16, 0.62) : 1, aside: step === 0 ? 0 : step === 1 ? span(f, 0, 0.12) : 1, up: step < 2 ? 0 : step === 2 ? span(f, 0, 0.12) : 1, b: step < 2 ? 0 : step === 2 ? span(f, 0.16, 0.62) : 1, c: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1, sum: step >= 4 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.n, set: (s, n) => ({n: Math.round(n), aside: 1, up: 1, a: 1, b: 1, c: 1, sum: 1, asked: false}), text: n => `${Math.round(n)} maps`},
    publish: s => ({neck: s.n, direct, first: first(s.n), second: second(s.n), total: total(s.n)}),
    label: s => s.asked ? `${into} maps going in and ${out} coming out.` : `The direct way needs ${count(direct)} weights` + (s.c === 1 ? `, the way through a neck of ${s.n} maps ${count(total(s.n))}.` : '.'),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [x0, xn, x1] = m.left.map(x => x + m.alone[0] * (1 - s.aside)), H = n => Math.max(2, n / into * m.tall), stack = (x, y, n, cls, id) => pen.rect(x, y - H(n) / 2, m.stack, H(n), `nn-stack ${cls}`, {rx: 2, 'data-mark': id}), flow = (xa, na, xb, nb, y, cls, t) => { if (t <= 0) return; const a = xa + m.stack, b = a + (xb - a) * t, hb = H(na) + (H(nb) - H(na)) * t; pen.path(`M${num(a)} ${num(y - H(na) / 2)}L${num(b)} ${num(y - hb / 2)}L${num(b)} ${num(y + hb / 2)}L${num(a)} ${num(y + H(na) / 2)}Z`, `nn-flow ${cls}`); }, name = (x, y, n, tone) => pen.text(x + m.stack / 2, y - m.tall / 2 - (wide ? 9 : 7), String(n), `${tone} m-strong`, {size: wide ? 17 : 14.5}), word = (x, y, text, cls) => pen.text(x, y, text, cls, {size: m.font});
      const ya = m.rows[0] + m.alone[1] * (1 - s.up), yb = m.rows[1], mid = (x0 + m.stack + x1) / 2; flow(x0, into, x1, out, ya, 'is-wide', s.a); stack(x0, ya, into, 'is-in', 'in-0'); stack(x1, ya, out, 'is-out', 'out-0'); name(x0, ya, into, 'm-input'); name(x1, ya, out, 'm-pred'); if (s.asked) { pen.text(mid, ya + 12, '?', 'm-strong', {size: 34}); return; } if (s.a > 0.5) word(mid, ya + 5, `${side} × ${side}`, 'm-strong');
      if (s.b > 0) { flow(x0, into, xn, s.n, yb, 'is-thin', s.b); if (s.c > 0) flow(xn, s.n, x1, out, yb, 'is-wide', s.c); stack(x0, yb, into, 'is-in', 'in-1'); if (s.b === 1) { stack(xn, yb, s.n, 'is-neck', 'neck'); name(xn, yb + (into - s.n) / into * m.tall / 2, s.n, 'm-param'); } stack(x1, yb, out, 'is-out', 'out-1'); name(x0, yb, into, 'm-input'); name(x1, yb, out, 'm-pred'); const low = yb + m.tall / 2 + (wide ? 22 : 18); if (s.b > 0.5) word((x0 + xn) / 2 + m.stack / 2, low, '1 × 1', 'm-strong'); if (s.c > 0.5) word((xn + x1) / 2 + m.stack / 2, low, `${side} × ${side}`, 'm-strong'); }
      // The weights of each way as bars on one scale.
      const [b0, b1] = m.bar, W = v => v / Math.max(direct, total(into)) * (b1 - b0), thick = wide ? 26 : 18, place = y => wide ? y - thick / 2 : y + m.tall / 2 + (y === yb ? 48 : 30), say = (y, text, id) => pen.text(b0, place(y) - 8, text, 'm-strong', {anchor: 'start', size: wide ? 20 : 17, value: id});
      say(ya, `${count(direct * s.a)} weights`, 'direct'); pen.rect(b0, place(ya), b1 - b0, thick, 'nn-track', {rx: 3}); pen.rect(b0, place(ya), W(direct * s.a), thick, 'nn-bar is-wide', {'data-mark': 'bar-direct'}); if (s.b > 0) { const p = first(s.n) * s.b, q = second(s.n) * s.c; say(yb, `${count(p + q)} weights`, 'neck'); pen.rect(b0, place(yb), b1 - b0, thick, 'nn-track', {rx: 3}); pen.rect(b0, place(yb), W(p), thick, 'nn-bar is-thin', {'data-mark': 'bar-first'}); pen.rect(b0 + W(p), place(yb), W(q), thick, 'nn-bar is-wide', {'data-mark': 'bar-second'}); if (s.sum) pen.text(b1, place(yb) - 8, `${saved(s.n)} ${total(s.n) <= direct ? 'less' : 'more'}`, `${total(s.n) <= direct ? 'm-pred' : 'm-loss'} m-strong`, {anchor: 'end', size: wide ? 20 : 17, value: 'saved'}); }
    }
  };
});
