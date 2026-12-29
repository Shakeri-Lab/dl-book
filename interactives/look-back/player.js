// The causal mask: every word reads itself and the words before it, and never its own answer.
//
// A table of attention weights, one row per reading word. At the end of each row stands the word
// that row has to guess. The tracked object is the part of the table to the right of the
// diagonal. The four rows of weights are made up; the rescaled rows are computed here.
window.BookScene('look-back-excerpt', ({root, span}) => {
  const words = root.dataset.tokens.split(' '), rows = root.dataset.weights.split(';').map(r => r.trim().split(/\s+/).map(Number)), n = words.length, kept = rows.map((r, i) => r.slice(0, i + 1).reduce((x, y) => x + y, 0)), after = rows.map((r, i) => r.map((w, j) => j <= i ? w / kept[i] : 0)), percent = w => `${Math.round(100 * w)}%`, quote = w => `“${w}”`;
  const steps = [
    {name: 'Predict', caption: 'Every word here must guess the next one. May it read the words that follow?'},
    {name: 'Answers', caption: `No. ${quote(words[0])} must guess ${quote(words[1])}, and reading ahead would show it the answer.`},
    {name: 'Mask', caption: 'So all the weights on later words are removed.'},
    {name: 'Rescale', caption: 'What is left in each row is scaled up until it adds to 100% again.'},
    {name: 'Look back', caption: `${quote(words[2])} now reads ${quote(words[0])}, ${quote(words[1])} and itself. ${quote(words[0])} can only read itself.`},
    {name: 'Takeaway', caption: 'All positions can train at once, and none of them sees its answer.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 318], font: 17, x: 112, y: 62, w: 96, h: 54, goal: 634, num: 18},
      narrow: {viewBox: [330, 318], font: 14, x: 46, y: 62, w: 51, h: 54, goal: 290, num: 15}
    },
    lit: {'lb-cutting': [2], 'lb-scaling': [3]},
    state: (step, f) => ({answer: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : 1, cut: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.55) : 1, scale: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1}),
    publish: s => ({rows: JSON.stringify(rows.map((r, i) => r.map((w, j) => j > i ? w * (1 - s.cut) : w + (after[i][j] - w) * s.scale)))}),
    label: s => (s.scale === 1 ? 'Every row adds up to 100% over the word itself and the words before it.' : s.cut === 1 ? 'The weights on later words are removed.' : 'A table of attention weights in which every word reads all four words.') + (s.answer === 1 ? ` The words to guess are ${words.slice(1).join(', ')}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = j => m.x + j * m.w, Y = i => m.y + i * m.h, right = X(n);
      pen.text(m.x + n * m.w / 2, 18, 'reads', 'm-note', {size: wide ? 15 : 13}); words.forEach((w, j) => pen.text(X(j) + m.w / 2, m.y - 13, w, 'm-input m-strong', {size: m.font}));
      if (s.answer > 0) pen.text(m.goal, 18, wide ? 'must guess' : 'guesses', 'm-note', {size: wide ? 15 : 13});
      rows.forEach((row, i) => {
        const faint = step === 4 && i !== 2 && i !== 0 ? 0.35 : 1; pen.text(m.x - 12, Y(i) + m.h / 2 + 6, words[i], 'm-strong', {anchor: 'end', size: m.font, opacity: faint});
        row.forEach((w, j) => {
          const ahead = j > i, v = ahead ? w : w + (after[i][j] - w) * s.scale, gone = ahead ? s.cut : 0; pen.rect(X(j) + 1.5, Y(i) + 1.5, m.w - 3, m.h - 3, ahead && s.cut === 1 ? 'lb-cell is-cut' : 'lb-cell', {rx: 4, opacity: faint});
          if (gone < 1) pen.rect(X(j) + 1.5, Y(i) + 1.5, m.w - 3, m.h - 3, 'lb-tint', {rx: 4, opacity: ((0.08 + 0.72 * v) * (1 - gone) * faint).toFixed(3), 'data-mark': `cell-${i}-${j}`});
          if (ahead && s.cut === 1) pen.line(X(j) + 10, Y(i) + m.h - 10, X(j) + m.w - 10, Y(i) + 10, 'lb-strike', {opacity: faint}); else pen.text(X(j) + m.w / 2, Y(i) + m.h / 2 + (wide && step === 1 && s.answer === 1 && j === i + 1 ? -2 : 6), percent(v), 'm-strong', {size: m.num, opacity: (1 - gone) * faint, value: `w-${i}-${j}`});
        });
        const goal = words[i + 1]; if (s.answer > 0) pen.text(m.goal, Y(i) + m.h / 2 + 6, goal || '…', goal ? 'm-target m-strong' : 'm-note', {size: m.font, opacity: s.answer * faint, value: `goal-${i}`});
      });
      // While the table is still open, each row's answer stands in the row itself, one step ahead.
      if (step === 1 && s.answer === 1) for (let i = 0; i < n - 1; i++) { pen.rect(X(i + 1) + 2, Y(i) + 2, m.w - 4, m.h - 4, 'lb-answer', {rx: 5, 'data-mark': `answer-${i}`}); if (wide) pen.text(X(i + 1) + m.w / 2, Y(i) + m.h - 7, 'answer', 'm-target', {size: 13}); }
      if (step >= 2) { let d = `M${X(1)} ${Y(0)}`; for (let i = 0; i < n - 1; i++) d += `V${Y(i + 1)}H${X(Math.min(n, i + 2))}`; pen.path(d, 'lb-stairs', {'data-mark': 'stairs'}); }
      if (s.scale === 1 && step === 3) rows.forEach((_, i) => pen.text(right + (wide ? 16 : 12), Y(i) + m.h / 2 + 5, wide ? '= 100%' : '', 'm-pred m-strong', {anchor: 'start', size: 14, value: `sum-${i}`}));
    }
  };
});
