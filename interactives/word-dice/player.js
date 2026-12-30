// Temperature: the same learned chances, picked from more timidly or more boldly.
//
// Five next words with their chances as bars, and twenty picks as balls under them. The tracked
// object is the set of chances. The chances at temperature 1 are declared; every other
// temperature divides their logarithms, and the picks reuse twenty fixed random numbers.
window.BookScene('word-dice-excerpt', ({root, numbers, span, clamp01, num}) => {
  const words = root.dataset.words.split(' '), chances = numbers('chances'), [cold, hot] = numbers('heats'), [seed] = numbers('seed'), [tries] = numbers('tries'), opening = root.dataset.opening, count = ['no', 'one', 'two', 'three', 'four', 'five'];
  let word = seed; const uniform = () => { word = word + 0x6D2B79F5 | 0; let t = Math.imul(word ^ word >>> 15, 1 | word); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, luck = Array.from({length: tries}, uniform);
  const at = heat => { const e = chances.map(p => Math.exp((Math.log(p) - Math.log(chances[0])) / heat)), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); }, pick = (p, u) => { let k = 0, edge = p[0]; while (u >= edge && k < p.length - 1) edge += p[++k]; return k; }, picks = (heat, n) => { const p = at(heat); return luck.slice(0, n).map(u => pick(p, u)); }, kinds = heat => new Set(picks(heat, tries)).size, percent = p => p < 0.005 ? 'under 1%' : `${Math.round(100 * p)}%`, tidy = h => String(Number(h.toFixed(1)));
  const steps = [
    {name: 'Predict', caption: `“${opening} …” Must a model always write its likeliest word?`},
    {name: 'Sample', caption: `Sampling picks words by their chances. Twenty tries give ${count[kinds(1)]} different endings.`},
    {name: 'Cold', caption: `Cool it to temperature ${cold}. The likeliest word takes ${percent(at(cold)[0])}, and the endings repeat.`},
    {name: 'Hot', caption: `Heat it to ${hot}. The chances move closer together, and all ${count[kinds(hot)]} endings appear.`},
    {name: 'Order', caption: 'The order of the words never changes. Only the gaps between them do.'},
    {name: 'Takeaway', caption: 'Temperature sets how boldly a model picks. What it has learned stays the same.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 340], font: 17, x: 12, col: 138, base: 206, tall: 144, bar: 74, balls: [246, 5, 15.4, 6.6], top: 24},
      narrow: {viewBox: [330, 354], font: 14, x: 2, col: 65.2, base: 226, tall: 146, bar: 42, balls: [262, 5, 11.6, 5], top: 22}
    },
    lit: {'wd-heating': [2, 3, 4]},
    state: (step, f) => { const move = (a, b) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * span(f, 0.05, 0.6)); return {heat: step < 2 ? 1 : step === 2 ? move(1, cold) : step === 3 ? move(cold, hot) : step === 4 ? move(hot, 1) : 1, tries: step === 0 ? 0 : step === 1 ? Math.floor(tries * clamp01((f - 0.05) / 0.75) + 1e-9) : tries, asked: step === 0}; },
    dial: {value: s => s.heat, set: (s, heat) => ({heat, tries, asked: false}), text: tidy},
    publish: s => ({heat: s.heat, picked: s.tries, chance: JSON.stringify(at(s.heat).map(p => Number(p.toFixed(6))))}),
    label: s => { const p = at(s.heat), got = words.map((_, i) => picks(s.heat, s.tries).filter(k => k === i).length); return `Chances of five next words at temperature ${tidy(s.heat)}: ${words.map((w, i) => `${w} ${percent(p[i])}`).join(', ')}.` + (s.tries === tries ? ` Twenty picks: ${words.map((w, i) => `${w} ${got[i]}`).join(', ')}.` : ''); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, p = at(s.heat), mid = i => m.x + m.col * (i + 0.5), piles = words.map(() => 0), [by, across, step, r] = m.balls;
      pen.text(m.x + 2, m.top, `“${opening} …”`, 'm-input m-strong', {anchor: 'start', size: wide ? 19 : 14.5}); pen.text(m.viewBox[0] - m.x - 2, m.top + (wide ? 0 : 24), `temperature ${tidy(s.heat)}`, 'm-param m-strong', {anchor: 'end', size: wide ? 19 : 15, value: 'heat'});
      pen.line(m.x, m.base, m.viewBox[0] - m.x, m.base, 'm-axis');
      words.forEach((w, i) => { const h = p[i] * m.tall; pen.rect(num(mid(i) - m.bar / 2), num(m.base - h), m.bar, num(h), `wd-bar${i ? '' : ' is-first'}`, {rx: Math.min(3, h / 2), 'data-mark': `bar-${i}`}); pen.text(mid(i), m.base - h - 7, percent(p[i]).replace('under ', '<'), 'm-strong', {size: wide ? 16 : 13, value: `chance-${i}`}); pen.text(mid(i), m.base + 21, w, 'm-strong', {size: m.font}); });
      picks(s.heat, s.tries).forEach((k, n) => { const j = piles[k]++, x = mid(k) + ((j % across) - (across - 1) / 2) * step, y = by + Math.floor(j / across) * step; pen.circle(num(x), num(y), r, 'wd-ball', {'data-mark': `ball-${n}`}); });
      if (s.asked) pen.text(m.viewBox[0] / 2, by + 34, '?', 'm-strong', {size: 32}); else pen.text(m.viewBox[0] / 2, m.viewBox[1] - 8, `${s.tries} ${s.tries === 1 ? 'pick' : 'picks'}`, 'm-note', {size: wide ? 15 : 13, value: 'picks'});
    }
  };
});
