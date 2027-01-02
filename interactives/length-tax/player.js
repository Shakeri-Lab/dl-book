// Length normalization: every token costs something, so a raw score favors short answers.
//
// Three finished answers of a beam search. The tracked object is the cost of each answer, the sum of
// minus the logarithms of its chances, and then this sum divided by a power of its length. Sentences
// and chances are made up; the rule is the chapter's.
window.BookScene('length-tax-excerpt', ({root, numbers, span, clamp01, num}) => {
  const answers = JSON.parse(root.dataset.answers), [mild, strong] = numbers('powers'), costs = answers.map(a => a.chances.map(p => -Math.log(p))), total = costs.map(c => c.reduce((s, v) => s + v, 0)), cost = (i, power) => total[i] / costs[i].length ** power, winner = power => answers.reduce((w, _, i) => cost(i, power) < cost(w, power) ? i : w, 0), two = v => v.toFixed(2);
  const steps = [
    {name: 'Predict', caption: 'A beam search has found three complete answers. Which one will it choose?'},
    {name: 'Costs', caption: 'Every token costs something, because none is certain. The costs add up.'},
    {name: 'Shortest', caption: 'The lowest sum wins: the shortest answer, although its tokens are the least certain.'},
    {name: 'Divide', caption: `Divide each sum by a power of the length. With ${mild} the full sentence wins.`},
    {name: 'Too much', caption: `With ${strong} the division goes too far, and the answer that repeats itself wins.`},
    {name: 'Takeaway', caption: 'A raw score favors short answers. Dividing by a power of the length corrects this.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, rows: [44, 142, 240], from: 10, to: 610, bar: 26, drop: 14},
      narrow: {viewBox: [330, 372], font: 13.5, rows: [22, 130, 250], from: 4, to: 274, bar: 20, drop: 12}
    },
    lit: {'lt-sum': [1, 2], 'lt-power': [3, 4]},
    state: (step, f) => ({grow: step === 0 ? 0 : step === 1 ? clamp01((f - 0.05) / 0.8) : 1, power: step < 3 ? 0 : step === 3 ? mild * span(f, 0.1, 0.7) : step === 4 ? mild + (strong - mild) * span(f, 0.08, 0.65) : mild, crown: step < 2 ? 0 : 1, asked: step === 0}),
    dial: {value: s => s.power, set: (s, power) => ({grow: 1, power, crown: 1, asked: false}), text: p => `power ${p.toFixed(1)}`},
    publish: s => ({power: num(s.power), costs: answers.map((_, i) => cost(i, s.power).toFixed(6)).join(' '), winner: winner(s.power)}),
    label: s => s.asked ? 'Three answers of different length.' : answers.map((a, i) => `${a.words.length} tokens cost ${two(cost(i, s.power))}`).join(', ') + (s.crown ? `. The answer with ${answers[winner(s.power)].words.length} tokens wins.` : '.'),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, w = winner(s.power), widest = Math.max(...total) * 1.02, long = m.to - m.from;
      answers.forEach((a, i) => {
        // The sentence stands above its bar; on a phone a long one takes two lines.
        const y = m.rows[i], won = s.crown && i === w, limit = wide ? 99 : 8, lines = []; for (let k = 0; k < a.words.length; k += limit) lines.push(a.words.slice(k, k + limit).join(' ')); lines.forEach((line, k) => pen.text(m.from, y + k * 18, line, won ? 'm-strong' : 'm-note', {anchor: 'start', size: m.font})); const top = y + (lines.length - 1) * 18 + m.drop, scale = long / widest / costs[i].length ** s.power; if (won) pen.rect(m.from - 3, top - 3, long + 6, m.bar + 6, 'lt-win', {rx: 4, 'data-mark': 'win'}); pen.rect(m.from, top, long, m.bar, 'lt-track', {rx: 3});
        if (s.asked) { if (i === 1) pen.text(m.from + long / 2, top + m.bar / 2 + 12, '?', 'm-strong', {size: 32}); return; }
        let x = m.from; const shown = s.grow * costs[i].length; costs[i].forEach((c, k) => { const part = clamp01(shown - k); if (part <= 0) return; pen.rect(x, top, Math.max(0.5, c * scale * part - (c * scale > 4 ? 1.4 : 0.3)), m.bar, `lt-word is-${k % 2}`, {'data-mark': `word-${i}-${k}`}); x += c * scale * part; }); pen.text(m.viewBox[0] - (wide ? 8 : 4), top + m.bar / 2 + 7, two(s.grow === 1 ? cost(i, s.power) : costs[i].reduce((sum, c, k) => sum + c * clamp01(shown - k), 0)), `${won ? 'm-pred' : ''} m-strong`, {anchor: 'end', size: wide ? 22 : 18, value: `cost-${i}`}); if (s.crown) pen.text(m.from, top + m.bar + (wide ? 19 : 16), `${costs[i].length} tokens, ${two(total[i] / costs[i].length)} each on average`, 'm-note', {anchor: 'start', size: m.font, value: `each-${i}`});
      });
    }
  };
});
