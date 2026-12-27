// Eight weights rounded to a few allowed values: fewer bits, fewer values, bigger changes.
//
// Top line, the original weights; bottom line, the allowed values. The tracked objects are
// the eight weights as they fall to the nearest allowed value. The panel's data-* attributes
// hold the chapter's eight values and its 3-bit grid; the rule is the chapter's symmetric one.
window.BookScene('quantization-grid-excerpt', ({root, numbers, span}) => {
  const values = numbers('values'), [few, many] = numbers('timelineBits').sort((a, b) => a - b), [amount] = numbers('payloadValues');
  const biggest = Math.max(...values.map(Math.abs)), top = bits => 2 ** (bits - 1) - 1, size = bits => biggest / top(bits);
  const near = v => { const low = Math.floor(v), gap = v - low; return gap > 0.5 || gap === 0.5 && low % 2 !== 0 ? low + 1 : low; };
  const snap = (v, bits) => size(bits) * near(v / size(bits)), codes = bits => 2 * top(bits) + 1, bytes = bits => amount * bits / 8 / 1e9;
  const show = v => String(Number(v.toFixed(2))).replace('-', '−'), worst = bits => Math.max(...values.map(v => Math.abs(v - snap(v, bits))));
  const steps = [
    {name: 'Predict', caption: `Eight weights, but ${few} bits allow only ${codes(few)} values. What happens to the weights?`},
    {name: 'Round', caption: 'Each weight moves to the nearest allowed value.'},
    {name: 'Collide', caption: 'Two pairs landed on the same value. They can no longer be told apart.'},
    {name: 'More bits', caption: `With ${many} bits there are ${codes(many)} values, and the weights hardly move.`},
    {name: 'Cost', caption: `The price is memory: ${bytes(many)} GB for a billion weights instead of ${bytes(few)} GB.`},
    {name: 'Takeaway', caption: 'Fewer bits save memory, but the weights lose precision.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 316], font: 15, left: 44, right: 669, from: 70, to: 184, bar: [44, 278, 400]},
      narrow: {viewBox: [330, 330], font: 13.5, left: 20, right: 310, from: 78, to: 190, bar: [20, 296, 140]}
    },
    lit: {'qg-snap': [1, 2], 'qg-size': [3, 4]},
    state: (step, f) => ({bits: step === 3 || step === 4 ? many : few, fall: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.6) : step === 3 ? span(f, 0.25, 0.6) : 1, memory: step >= 4 ? 1 : 0, pairs: step === 2 || step === 5 ? 1 : 0, mine: false}),
    dial: {value: s => s.bits, set: (s, bits) => ({...s, bits, fall: 1, memory: 1, pairs: 1, mine: true}), text: bits => `${bits} bits, ${codes(bits)} values`},
    publish: s => ({bits: s.bits, rounded: JSON.stringify(values.map(v => Number(snap(v, s.bits).toFixed(6)))), worst: worst(s.bits)}),
    label: s => `${values.length} weights between ${show(-biggest)} and ${show(biggest)}, and ${codes(s.bits)} allowed values at ${s.bits} bits.` + (s.fall === 1 ? ` The largest rounding error is ${show(worst(s.bits))}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = v => m.left + (v + biggest) / (2 * biggest) * (m.right - m.left), grid = codes(s.bits), q = top(s.bits);
      pen.text(m.left - 8, m.from - (wide ? 44 : 54), 'eight weights', 'm-param m-strong', {anchor: 'start'});
      pen.line(m.left - 8, m.from, m.right + 8, m.from, 'm-axis');
      pen.text(m.left - 8, m.to + (wide ? 56 : 56), `${grid} allowed values (${s.bits} bits)`, 'm-strong', {anchor: 'start', value: 'codes'});
      pen.line(m.left - 8, m.to, m.right + 8, m.to, 'm-axis');
      for (let i = -q; i <= q; i++) pen.line(X(i * size(s.bits)), m.to - (grid > 20 ? 5 : 10), X(i * size(s.bits)), m.to + (grid > 20 ? 5 : 10), 'qg-tick', {'stroke-width': grid > 100 ? 0.8 : 2});
      if (grid <= 7) for (let i = -q; i <= q; i++) pen.text(X(i * size(s.bits)), m.to + 30, show(i * size(s.bits)), 'm-note', {size: 13});
      const places = values.map(v => snap(v, s.bits)), shared = places.map(p => places.filter(o => Math.abs(o - p) < 1e-9).length > 1);
      values.forEach((v, i) => {
        const x = X(v), end = X(places[i]), y = m.from + (m.to - m.from) * s.fall, now = x + (end - x) * s.fall;
        pen.text(x, m.from - (wide || i % 2 ? 14 : 30), show(v), 'm-note', {size: 13});
        pen.line(x, m.from, now, y, 'qg-fall'); pen.circle(x, m.from, 5, 'qg-origin');
        pen.circle(now, y, 7, s.pairs && shared[i] ? 'qg-weight is-shared' : 'qg-weight', {'data-mark': `w-${i}`});
      });
      if (s.pairs) [...new Set(places.filter((_, i) => shared[i]).map(p => p.toFixed(6)))].forEach(p => pen.circle(X(Number(p)), m.to, 14, 'qg-pair', {'data-mark': 'pair'}));
      if (s.memory) {
        const [bx, by, full] = m.bar;
        pen.rect(bx, by, full, 18, 'qg-memory-all'); pen.rect(bx, by, full * s.bits / 8, 18, 'qg-memory', {'data-mark': 'memory'});
        pen.text(bx + full + 12, by + 14, `${bytes(s.bits)} GB${wide ? ' per billion weights' : ' per billion'}`, 'm-strong', {anchor: 'start', value: 'memory'});
      }
    }
  };
});
