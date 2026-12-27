// One bowl, one start, eight steps: the learning rate decides whether the ball arrives.
//
// The tracked object is the ball. Each hop is the learning rate times the slope, and the list
// on the right keeps the result of every rate tried. The panel's data-* attributes hold the
// bowl, the start and the rates; every landing is computed here.
window.BookScene('step-length-excerpt', ({root, numbers, clamp01}) => {
  const [start] = numbers('start'), [low] = numbers('minimum'), [bend] = numbers('curvature'), [count] = numbers('steps'), rates = numbers('rates'), [w0, w1] = numbers('window');
  const limit = 2 / bend, loss = w => bend / 2 * (w - low) ** 2, top = loss(w1);
  const walk = rate => { const list = [start]; for (let k = 0; k < count; k++) list.push(list[k] - rate * bend * (list[k] - low)); return list; };
  const show = v => String(Number(v.toPrecision(2))), order = [rates[0], rates[1], rates[2], limit];
  const words = {[rates[0]]: 'slow', [rates[1]]: 'arrives', [rates[2]]: 'flies away', [limit]: 'bounces'};
  const steps = [
    {name: 'Predict', caption: 'Three learning rates, one bowl, one start. Is the largest rate the fastest?'},
    {name: 'Small', caption: `At ${rates[0]}, eight steps barely move the ball.`},
    {name: 'Middle', caption: `At ${rates[1]}, the same eight steps bring it to the bottom.`},
    {name: 'Large', caption: `At ${rates[2]}, every step jumps across the bottom and lands higher.`},
    {name: 'Limit', caption: `At ${limit}, the limit for this bowl, it bounces between the same two heights.`},
    {name: 'Takeaway', caption: 'Too small is slow. Too large never arrives.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 15, box: [16, 40, 470, 246], list: [512, 74, 42], col: 66},
      narrow: {viewBox: [330, 440], font: 13.5, box: [10, 34, 310, 204], list: [24, 306, 28], col: 74}
    },
    lit: {'sl-rate': [1, 2, 3, 4]},
    state: (step, f) => ({rate: step === 5 ? rates[1] : order[Math.max(0, step - 1)], hops: step === 0 ? 0 : step === 5 ? count : count * clamp01((f - 0.08) / 0.75), done: step === 0 ? 0 : step === 5 ? 4 : step - 1 + (f >= 0.83 ? 1 : 0), mine: null, last: step === 5}),
    dial: {value: s => s.rate, set: (s, rate) => ({...s, rate, mine: rate, hops: count, last: false}), text: rate => { const end = loss(walk(rate)[count]); return `rate ${Number(rate.toFixed(3))}, loss ${show(end)} after ${count} steps`; }},
    publish: s => ({rate: s.rate, hops: Math.floor(s.hops + 1e-9), loss: loss(walk(s.rate)[Math.floor(s.hops + 1e-9)])}),
    label: (s, step) => step === 0 && s.mine === null ? 'A ball on the left side of a bowl.' : `Learning rate ${Number(s.rate.toFixed(3))}: after ${Math.floor(s.hops + 1e-9)} steps the loss is ${show(loss(walk(s.rate)[Math.floor(s.hops + 1e-9)]))}.`,
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [bx, by, bw, bh] = m.box, X = w => bx + (w - w0) / (w1 - w0) * bw, Y = v => by + bh - v / top * bh;
      const d = []; for (let i = 0; i <= 120; i++) { const w = w0 + (w1 - w0) * i / 120; d.push(`${X(w).toFixed(1)} ${Y(loss(w)).toFixed(1)}`); }
      pen.path('M' + d.join('L'), 'sl-bowl');
      pen.text(X(low), by + bh + 22, 'lowest loss', 'm-note'); pen.line(X(low), by + bh + 2, X(low), by + bh + 8, 'm-axis');
      const draw = (rate, hops, quiet) => {
        const list = walk(rate), whole = Math.floor(hops + 1e-9), rest = hops - whole; let out = false;
        for (let k = 0; k <= whole && k <= count && !out; k++) {
          const inside = w => w >= w0 && w <= w1;
          if (k > 0) {
            // A hop moves sideways by rate times slope, then the ball sits on the bowl again.
            const from = [X(list[k - 1]), Y(loss(list[k - 1]))], w = Math.max(w0, Math.min(w1, list[k])), to = [X(w), Y(Math.min(top, loss(list[k])))];
            pen.line(...from, ...to, 'sl-hop', {opacity: quiet});
            if (!inside(list[k])) { out = true; pen.text(to[0] + (list[k] > w1 ? -8 : 8), by - 10, 'off the chart', 'sl-out m-strong', {anchor: list[k] > w1 ? 'end' : 'start', value: 'out', opacity: quiet}); break; }
          }
          if (k < whole || quiet < 1) pen.circle(X(list[k]), Y(loss(list[k])), 3.4, 'sl-mark', {opacity: quiet});
        }
        if (out) return;
        const k = Math.min(whole, count), next = list[Math.min(k + 1, count)], w = list[k] + (next - list[k]) * rest, on = Math.max(w0, Math.min(w1, w));
        const flat = loss(list[k]) + (Math.min(top, loss(next)) - loss(list[k])) * rest;
        if (rest > 0 && w === on) pen.line(X(list[k]), Y(loss(list[k])), X(on), Y(flat), 'sl-hop');
        if (w === on) pen.circle(X(on), Y(rest > 0 ? flat : loss(on)), 8, 'sl-ball', {'data-mark': 'ball'});
      };
      draw(s.rate, s.hops, 1);
      if (s.hops > 0) pen.text(X(low), by - 10, `rate ${Number(s.rate.toFixed(3))}`, 'm-strong', {size: wide ? 18 : 16, value: 'rate'});
      if (s.hops === 0) pen.text(X(start) - 14, Y(loss(start)) + 4, 'start', 'm-param m-strong', {anchor: 'end'});
      const [lx, ly, gap] = m.list, right = wide ? 697 : 306;
      pen.text(lx, ly - gap + 8, 'rate', 'm-strong', {anchor: 'start'}); pen.text(right, ly - gap + 8, `loss after ${count} steps`, 'm-strong', {anchor: 'end'});
      order.forEach((rate, i) => {
        if (i >= s.done) return;
        const now = s.mine === null && !s.last && rate === s.rate;
        pen.text(lx, ly + i * gap, String(rate), now ? 'm-strong' : '', {anchor: 'start', value: `rate-${i}`});
        pen.text(lx + m.col, ly + i * gap, words[rate], i === 1 ? 'm-pred m-strong' : 'sl-out m-strong', {anchor: 'start'});
        pen.text(right, ly + i * gap, show(loss(walk(rate)[count])), 'm-strong', {anchor: 'end', value: `loss-${i}`});
        pen.line(lx, ly + i * gap + (wide ? 12 : 8), right, ly + i * gap + (wide ? 12 : 8), 'sl-rule');
      });
    }
  };
});
