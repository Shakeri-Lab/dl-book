// The memory of fine-tuning: few trained weights do not mean little memory.
//
// Three ways to fine-tune one model, and what each of them keeps in memory. The tracked objects are
// the blocks of this bill. Model, rank and text length are made up; the share of stored activations is
// a rough count that the panel states, and all sizes are computed from these numbers.
window.BookScene('memory-bill-excerpt', ({numbers, span, num}) => {
  const [weights] = numbers('weights'), [layers, width] = numbers('shape'), [rank, tables] = numbers('rank'), [bytes, small] = numbers('bytes'), [kept] = numbers('kept'), [usual, long] = numbers('tokens'), GB = 1e9, thin = layers * tables * 2 * width * rank, acts = n => n * layers * width * kept * bytes / GB, ways = n => [{name: 'full fine-tuning', parts: [weights * bytes / GB, weights * bytes / GB, 2 * weights * bytes / GB, acts(n)]}, {name: 'LoRA', parts: [weights * bytes / GB, thin * 2 * bytes / GB, 2 * thin * bytes / GB, acts(n)]}, {name: 'QLoRA', parts: [weights * small / GB, thin * 2 * bytes / GB, 2 * thin * bytes / GB, acts(n)]}], sum = list => list.reduce((a, b) => a + b, 0), show = v => v >= 10 ? v.toFixed(0) : v.toFixed(1), share = `${(100 * thin / weights).toFixed(1)}%`, count = n => Math.round(n).toLocaleString('en-US');
  const steps = [
    {name: 'Predict', caption: `LoRA trains only ${share} of the weights. Does fine-tuning now need ${share} of the memory?`},
    {name: 'Full', caption: 'Full fine-tuning stores the weights, a gradient for each, and two running averages for Adam.'},
    {name: 'LoRA', caption: 'With LoRA gradients and averages almost vanish. The frozen weights still have to be there.'},
    {name: 'QLoRA', caption: 'QLoRA stores the frozen weights in 4 bits. Now that block shrinks as well.'},
    {name: 'Long texts', caption: 'The values kept for the backward pass grow with the text, in all three ways.'},
    {name: 'Takeaway', caption: 'Few trained weights save gradients and averages. Look at the whole bill before choosing.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, rows: [60, 146, 232], bar: 40, from: 10, to: 620, legend: [10, 308, 178]},
      narrow: {viewBox: [330, 366], font: 13.5, rows: [34, 118, 202], bar: 34, from: 4, to: 268, legend: [4, 318, 160]}
    },
    lit: {'mb-few': [1, 2], 'mb-base': [3], 'mb-kept': [4]},
    state: (step, f) => ({n: step < 4 ? usual : step === 4 ? usual + (long - usual) * span(f, 0.12, 0.7) : usual, a: step === 0 ? 0 : step === 1 ? 4 * span(f, 0.05, 0.75) : 4, b: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.6) : 1, c: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1, asked: step === 0}),
    dial: {value: s => s.n, set: (s, n) => ({n, a: 4, b: 1, c: 1, asked: false}), text: n => `${count(n)} tokens`},
    publish: s => ({tokens: num(s.n), bills: ways(s.n).map(w => w.parts.map(p => p.toFixed(6)).join(' ')).join(' | ')}),
    label: s => s.asked ? `A model with ${weights / 1e9} billion weights.` : `With texts of ${count(s.n)} tokens full fine-tuning needs ${show(sum(ways(s.n)[0].parts))} gigabytes` + (s.b === 1 ? `, LoRA ${show(sum(ways(s.n)[1].parts))}` : '') + (s.c === 1 ? ` and QLoRA ${show(sum(ways(s.n)[2].parts))}` : '') + '.',
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, all = ways(s.n), full = sum(ways(long)[0].parts) * 1.01, scale = (m.to - m.from) / full, kinds = ['weights', 'gradients', 'averages', 'activations'], tones = ['m-input', 'm-loss', 'm-target', 'm-pred'];
      // LoRA starts from the full bill and loses two blocks; QLoRA starts from LoRA and shrinks the first.
      const mix = (from, to, t) => from.map((v, i) => v + (to[i] - v) * t), bills = [all[0].parts.map((v, i) => v * Math.max(0, Math.min(1, s.a - i))), s.b > 0 ? mix(all[0].parts, all[1].parts, s.b) : null, s.c > 0 ? mix(all[1].parts, all[2].parts, s.c) : null];
      bills.forEach((parts, k) => { const y = m.rows[k]; if (k === 0 || parts) pen.text(m.from, y - 9, all[k].name, 'm-strong', {anchor: 'start', size: wide ? 17 : 14.5}); if (s.asked) { if (k === 0) { pen.rect(m.from, y, all[0].parts[0] * scale, m.bar, 'mb-part is-0'); pen.text(m.from + all[0].parts[0] * scale + (wide ? 50 : 34), y + m.bar / 2 + 12, '?', 'm-strong', {size: 34}); } return; } if (!parts) return; let x = m.from; parts.forEach((v, i) => { const w = v * scale; if (w > 0.05) pen.rect(x, y, Math.max(0.8, w - 1), m.bar, `mb-part is-${i}`, {'data-mark': `part-${k}-${i}`}); if (w > (wide ? 44 : 30)) pen.text(x + w / 2, y + m.bar / 2 + 6, show(v), 'mb-on m-strong', {size: wide ? 17 : 14.5, value: `part-${k}-${i}`}); x += w; }); pen.text(Math.min(x + 10, m.viewBox[0] - (wide ? 76 : 56)), y + m.bar / 2 + 7, `${show(sum(parts))} GB`, 'm-strong', {anchor: 'start', size: wide ? 21 : 17, value: `sum-${k}`}); });
      const [lx, ly, pitch] = m.legend; kinds.forEach((word, i) => { const x = lx + (wide ? i : i % 2) * pitch, y = ly + (wide ? 0 : Math.floor(i / 2) * 26); pen.rect(x, y - 12, 15, 15, `mb-part is-${i}`, {rx: 2}); pen.text(x + 22, y + 1, word, `${tones[i]} m-strong`, {anchor: 'start', size: m.font}); });
    }
  };
});
