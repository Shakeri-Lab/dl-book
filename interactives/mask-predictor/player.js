// Which guesses are graded: each guess is a hop to the next word, and it counts by where it lands.
//
// One row of words (one column on a phone) and one hop from every word to the next. The tracked
// object is the hop from the last word of the prompt to the first word of the answer. The panel's
// data-* attributes mirror the audit's first sequence and its mask.
window.BookScene('mask-predictor-excerpt', ({root, numbers, span, clamp01, num}) => {
  const names = root.dataset.tokenLabels.split('|'), words = numbers('tokensA').map(id => names[id]), answer = numbers('maskA').map(Boolean), hops = words.slice(1).map((_, i) => i), graded = i => answer[i + 1], first = answer.indexOf(true), edge = first - 1, last = answer.lastIndexOf(true);
  const quote = i => `“${words[i]}”`;
  const steps = [
    {name: 'Predict', caption: `${quote(edge)} ends the prompt. Is the guess made at that word graded?`},
    {name: 'Guess', caption: 'At every word, the model guesses the next one.'},
    {name: 'Grade', caption: 'A guess is graded when it lands on a word of the answer.'},
    {name: 'Border', caption: `So the guess made at ${quote(edge)} is graded. It must say ${quote(first)}.`},
    {name: 'Test', caption: 'Change all the other guesses, and the score stays the same.'},
    {name: 'Takeaway', caption: 'A guess counts by the word it lands on, one word ahead.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 256], font: 17, start: 57, pitch: 100, w: 88, h: 46, base: 158, bulge: 62, inset: 12, r: 14, shake: 7},
      narrow: {viewBox: [330, 366], font: 15, start: 24, pitch: 48, w: 92, h: 34, base: 146, bulge: 38, inset: 5, r: 11, shake: 3.5}
    },
    lit: {'mp-on': [2, 3, 5]},
    state: (step, f) => ({hop: step === 0 ? 0 : step === 1 ? clamp01((f - 0.05) / 0.75) * hops.length : hops.length, grade: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.5) : 1, changed: step === 4 ? span(f, 0.1, 0.4) : 0, focus: step === 3 ? span(f, 0.05, 0.4) : 0}),
    publish: s => ({scored: s.grade === 1 ? hops.filter(graded).join(' ') : ''}),
    label: s => `The words ${words.join(' ')}.` + (s.hop === hops.length ? ' A hop leads from every word to the next.' : '') + (s.grade === 1 ? ` Graded are the hops that land on ${words.filter((_, i) => answer[i]).join(', ')}.` : ''),
    picture(s, m, pen, step) {
      // `along` runs over the words, `out` away from them: up on a wide page, right on a phone.
      const wide = m.viewBox[0] > 600, at = i => m.start + i * m.pitch, side = wide ? m.base - m.h / 2 : m.base + m.w / 2, spot = (along, out) => wide ? [along, side - 5 - out] : [side + 5 + out, along];
      [['prompt', 0, edge, 'm-input'], ['answer', first, last, 'm-target']].forEach(([name, a, b, cls]) => {
        if (wide) { pen.line(at(a) - 42, m.base + 38, at(b) + 42, m.base + 38, `mp-brace ${cls}`); pen.text((at(a) + at(b)) / 2, m.base + 60, name, `m-strong ${cls}`, {size: m.font}); }
        else { pen.line(88, at(a) - 15, 88, at(b) + 15, `mp-brace ${cls}`); pen.text(78, (at(a) + at(b)) / 2 + 5, name, `m-strong ${cls}`, {anchor: 'end', size: m.font}); }
      });
      words.forEach((word, i) => {
        const x = wide ? at(i) : m.base, y = wide ? m.base : at(i), asked = step === 0 && i === edge || s.focus > 0 && (i === edge || i === first);
        pen.rect(x - m.w / 2, y - m.h / 2, m.w, m.h, `mp-tile ${answer[i] ? 'is-answer' : word === '[PAD]' ? 'is-pad' : 'is-prompt'}${asked ? ' is-asked' : ''}`, {rx: 6, 'data-mark': `word-${i}`}); pen.text(x, y + 6, word, word === '[PAD]' ? 'm-note' : `m-strong ${answer[i] ? 'm-target' : 'm-input'}`, {size: word === '[PAD]' ? m.font - 2 : m.font});
      });
      hops.forEach(i => {
        const grown = clamp01(s.hop - i); if (!grown) return;
        const yes = graded(i) && s.grade > 0.5, no = !graded(i) && s.grade > 0.5, star = s.focus > 0 && i === edge, from = at(i) + m.inset, to = at(i + 1) - m.inset, middle = (from + to) / 2, reach = (to - from) / 2;
        const point = t => { const shake = !graded(i) && s.changed ? m.shake * s.changed * Math.sin(6 * Math.PI * t) : 0; return spot(middle - reach * Math.cos(Math.PI * t), m.bulge * Math.sin(Math.PI * t) + shake); };
        const n = 24, points = Array.from({length: n + 1}, (_, k) => point(0.86 * grown * k / n)), tip = point(grown), cls = yes ? 'is-graded' : no ? 'is-off' : '';
        pen.path('M' + points.map(p => p.map(num).join(' ')).join('L'), `mp-hop ${cls}${star ? ' is-star' : ''}`, {'data-mark': `hop-${i}`}); pen.arrow(points[n][0], points[n][1], tip[0], tip[1], `mp-tip ${cls}`, {head: star ? 15 : 12, 'data-mark': `tip-${i}`});
        if (s.grade < 1) return;
        const [x, y] = spot(middle, m.bulge); if (yes) { pen.circle(x, y, m.r, 'mp-mark', {'data-mark': `graded-${i}`}); pen.path(`M${num(x - 0.42 * m.r)} ${num(y)}l${num(0.32 * m.r)} ${num(0.36 * m.r)} ${num(0.56 * m.r)} -${num(0.7 * m.r)}`, 'mp-check'); }
        pen.text(wide ? x : x + (yes ? m.r + 7 : 9), wide ? y - (yes ? m.r + 9 : 12) : y + 5, yes ? 'graded' : s.changed === 1 ? 'changed' : 'not graded', yes ? 'm-loss m-strong' : 'm-note', {anchor: wide ? 'middle' : 'start', size: wide ? 15 : 13.5, value: `verdict-${i}`});
      });
      if (step === 4 && s.changed === 1) pen.text(wide ? (at(edge) + at(last)) / 2 : 165, wide ? 18 : 356, 'score: unchanged', 'm-pred m-strong', {size: m.font, value: 'score'});
    }
  };
});
