// Why scores are divided by the root of the width: long vectors make large scores by length alone.
//
// One random query meets sixteen random keys. The tracked objects are the sixteen scores on a
// line and the sixteen weights that softmax makes of them. All numbers come from a declared seed;
// a width uses the first coordinates of the same vectors.
window.BookScene('long-dot-excerpt', ({numbers, span, clamp01, num}) => {
  const [seed] = numbers('seed'), widths = numbers('widths'), [many] = numbers('keys'), [reach] = numbers('reach'), longest = widths[widths.length - 1];
  let word = seed; const uniform = () => { word = word + 0x6D2B79F5 | 0; let t = Math.imul(word ^ word >>> 15, 1 | word); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, normal = () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
  const query = Array.from({length: longest}, normal), keys = Array.from({length: many}, () => Array.from({length: longest}, normal)), table = widths.map(d => keys.map(k => { let sum = 0; for (let i = 0; i < d; i++) sum += query[i] * k[i]; return sum; }));
  const mix = at => { const i = Math.min(widths.length - 1, Math.floor(at - 1 + 1e-9)), t = at - 1 - i; return t < 1e-9 ? table[i] : table[i].map((v, k) => v + (table[i + 1][k] - v) * t); }, soft = v => { const top = Math.max(...v), e = v.map(x => Math.exp(x - top)), sum = e.reduce((a, b) => a + b, 0); return e.map(x => x / sum); };
  const widthAt = at => widths[Math.round(at) - 1], typical = v => Math.sqrt(v.reduce((a, b) => a + b * b, 0) / v.length), size = v => v < 9.95 ? v.toFixed(1) : v.toFixed(0), share = w => w > 0.995 ? 'over 99%' : `${Math.round(100 * w)}%`, last = widths.length, root = Math.sqrt(longest);
  const steps = [
    {name: 'Predict', caption: `One query meets ${many} random keys of ${widths[0]} numbers. What changes with ${longest} numbers?`},
    {name: 'Short', caption: `The scores stay near 0. The best key takes ${share(Math.max(...soft(table[0])))}, the others share the rest.`},
    {name: 'Long', caption: `With ${longest} numbers the scores spread much wider. A typical one is ${size(typical(table[last - 1]))}.`},
    {name: 'Softmax', caption: 'Softmax magnifies the gaps. One random key now takes nearly all the weight.'},
    {name: 'Divide', caption: `Divide every score by √${longest}, about ${Math.round(root)}. The gaps are small again, and many keys count.`},
    {name: 'Takeaway', caption: 'Long vectors give large scores by length alone. Dividing by √d removes this effect.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, panels: [[14, 0], [376, 0]], across: 323, line: 82, bars: [290, 128], ticks: [-60, -30, 0, 30, 60], r: 5.5},
      narrow: {viewBox: [330, 472], font: 13.5, panels: [[6, 0], [6, 234]], across: 318, line: 66, bars: [210, 82], ticks: [-60, -30, 0, 30, 60], r: 4.8}
    },
    lit: {'ld-spreading': [2, 3], 'ld-dividing': [4]},
    state: (step, f) => ({at: step < 2 ? 1 : step === 2 ? 1 + (last - 1) * span(f, 0.05, 0.7) : last, bars: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : step === 2 ? 1 - span(f, 0, 0.08) : step === 3 ? span(f, 0.05, 0.45) : 1, right: step < 4 ? 0 : step === 4 ? span(f, 0.05, 0.3) : 1, shrunk: step < 4 ? 0 : step === 4 ? span(f, 0.3, 0.7) : 1, asked: step === 0}),
    dial: {value: s => Math.round(s.at), set: (s, at) => ({at, bars: 1, right: 1, shrunk: 1, asked: false}), text: at => `${widthAt(at)} numbers`},
    publish: s => { const raw = mix(s.at), cool = raw.map(v => v / Math.sqrt(widthAt(s.at))); return {pick: Math.round(s.at), typical: typical(raw), top: Math.max(...soft(raw)), cooled: Math.max(...soft(cool))}; },
    label: s => { const raw = mix(s.at), d = widthAt(s.at); return `${many} scores of keys with ${d} numbers. A typical score is ${size(typical(raw))}.` + (s.bars === 1 ? ` The largest weight is ${share(Math.max(...soft(raw)))}.` : '') + (s.shrunk === 1 ? ` After dividing by the root of ${d} it is ${share(Math.max(...soft(raw.map(v => v / Math.sqrt(d)))))}.` : ''); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, raw = mix(s.at), d = widthAt(s.at), top = raw.indexOf(Math.max(...raw));
      const panel = ([x0, y0], scores, name, kind, seen, grown, usual = typical(scores)) => {
        const X = v => x0 + m.across / 2 + v / reach * (m.across / 2 - 8), y = y0 + m.line, base = y0 + m.bars[0], w = m.across / many, weights = soft(scores);
        pen.text(x0, y0 + 24, name, 'm-strong', {anchor: 'start', size: wide ? 18 : 15, opacity: seen, value: `name-${kind}`}); pen.text(x0 + m.across, y0 + 24, `typical ${size(usual)}`, 'm-param m-strong', {anchor: 'end', size: m.font, opacity: seen, value: `typical-${kind}`});
        pen.line(x0, y, x0 + m.across, y, 'm-axis', {opacity: seen}); for (const t of m.ticks) { pen.line(num(X(t)), y, num(X(t)), y + 5, 'm-axis', {opacity: seen}); pen.text(X(t), y + 21, String(t).replace('-', '−'), 'm-note', {size: wide ? 15 : 13, opacity: seen}); }
        scores.forEach((v, i) => { if (i !== top) pen.circle(num(X(v)), y - m.r - 2, m.r, 'ld-dot', {opacity: seen, 'data-mark': `${kind}-dot-${i}`}); }); pen.circle(num(X(scores[top])), y - m.r - 2, m.r + 0.8, 'ld-dot is-top', {opacity: seen, 'data-mark': `${kind}-dot-${top}`});
        pen.line(x0, base, x0 + m.across, base, 'm-axis', {opacity: seen}); pen.text(x0, base + 21, `weights of the ${many} keys`, 'm-note', {anchor: 'start', size: wide ? 15 : 13, opacity: seen});
        if (grown > 0) { weights.forEach((v, i) => { const h = v * m.bars[1] * grown; pen.rect(num(x0 + i * w + 1.5), num(base - h), num(w - 3), num(h), `ld-bar${i === top ? ' is-top' : ''}`, {'data-mark': `${kind}-bar-${i}`, opacity: seen}); }); const h = weights[top] * m.bars[1] * grown, right = top > many / 2; pen.text(x0 + top * w + (right ? w : 0), base - h - 8, share(weights[top]), 'm-pred m-strong', {anchor: right ? 'end' : 'start', size: m.font, opacity: Math.min(seen, grown), value: `top-${kind}`}); }
      };
      panel(m.panels[0], raw, `scores, d = ${d}`, 'raw', 1, s.bars, typical(table[Math.round(s.at) - 1])); if (s.asked) pen.text(m.panels[0][0] + m.across / 2, m.panels[0][1] + m.bars[0] - m.bars[1] / 2 + 12, '?', 'm-strong', {size: 34});
      if (s.right > 0) panel(m.panels[1], raw.map(v => v / (1 + (Math.sqrt(d) - 1) * s.shrunk)), `divided by √${d}`, 'cool', s.right, s.shrunk < 1 ? clamp01((s.shrunk - 0.5) * 2) : 1);
    }
  };
});
