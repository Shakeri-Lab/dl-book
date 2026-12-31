// The causal mask: every word reads itself and the words before it, and never its own answer.
//
// A table of attention weights, one row per reading word, drawn as shades. At the end of each row
// stands the word that row has to guess. The tracked object is one row, "the": it spends half of
// its reading on its own answer until the mask removes that part. The four rows of weights are made
// up; the rescaled rows are computed here.
window.BookScene('look-back-excerpt', ({root, span}) => {
  const words = root.dataset.tokens.split(' '), rows = root.dataset.weights.split(';').map(r => r.trim().split(/\s+/).map(Number)), n = words.length, kept = rows.map((r, i) => r.slice(0, i + 1).reduce((x, y) => x + y, 0)), after = rows.map((r, i) => r.map((w, j) => j <= i ? w / kept[i] : 0)), percent = w => `${Math.round(100 * w)}%`, quote = w => `“${w}”`, own = 2, first = 0;
  const steps = [
    {name: 'Predict', caption: 'Every word here must guess the next one. May it read the words that follow?'},
    {name: 'Answers', caption: `No. ${quote(words[own])} must guess ${quote(words[own + 1])}, and half of what it reads is ${quote(words[own + 1])}.`},
    {name: 'Mask', caption: 'So every weight on a later word is removed.'},
    {name: 'Rescale', caption: `What ${quote(words[own])} has left, ${percent(kept[own])}, is scaled up to 100% again.`},
    {name: 'Look back', caption: `Every row works this way. ${quote(words[first])} can only read itself.`},
    {name: 'Takeaway', caption: 'All positions can train at once, and none of them sees its answer.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 318], font: 17, x: 112, y: 62, w: 96, h: 54, goal: 634, num: 21},
      narrow: {viewBox: [330, 318], font: 14, x: 46, y: 62, w: 51, h: 54, goal: 290, num: 16}
    },
    lit: {'lb-cutting': [2], 'lb-scaling': [3]},
    state: (step, f) => ({answer: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : 1, cut: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.55) : 1, scale: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1}),
    publish: s => ({rows: JSON.stringify(rows.map((r, i) => r.map((w, j) => j > i ? w * (1 - s.cut) : w + (after[i][j] - w) * s.scale)))}),
    label: s => (s.scale === 1 ? 'Every row adds up to 100% over the word itself and the words before it.' : s.cut === 1 ? 'The weights on later words are removed.' : 'A table of attention weights in which every word reads all four words.') + (s.answer === 1 ? ` The words to guess are ${words.slice(1).join(', ')}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = j => m.x + j * m.w, Y = i => m.y + i * m.h, asked = step > 0, row0 = step === 4 ? first : own;
      pen.text(m.x + n * m.w / 2, 18, 'reads', 'm-note', {size: wide ? 16 : 13.5}); words.forEach((w, j) => pen.text(X(j) + m.w / 2, m.y - 13, w, 'm-input m-strong', {size: m.font}));
      if (s.answer > 0) pen.text(m.goal, 18, wide ? 'must guess' : 'guesses', 'm-note', {size: wide ? 16 : 13.5});
      rows.forEach((row, i) => {
        // Numbers appear only in the row that the sentence talks about, and stay there.
        const told = asked && (i === own || step >= 4 && i === first), here = asked && step < 5 && i === row0; pen.text(m.x - 12, Y(i) + m.h / 2 + 6, words[i], here || !asked || step === 5 ? 'm-strong' : 'm-note', {anchor: 'end', size: m.font});
        row.forEach((w, j) => {
          const ahead = j > i, v = ahead ? w : w + (after[i][j] - w) * s.scale, gone = ahead ? s.cut : 0; pen.rect(X(j) + 1.5, Y(i) + 1.5, m.w - 3, m.h - 3, ahead && s.cut === 1 ? 'lb-cell is-cut' : 'lb-cell', {rx: 4});
          if (gone < 1) pen.rect(X(j) + 1.5, Y(i) + 1.5, m.w - 3, m.h - 3, 'lb-tint', {rx: 4, opacity: ((0.08 + 0.72 * v) * (1 - gone)).toFixed(3), 'data-mark': `cell-${i}-${j}`});
          if (told && gone < 1) pen.text(X(j) + m.w / 2, Y(i) + m.h / 2 + 7, percent(v), 'm-strong', {size: m.num, opacity: 1 - gone, value: `w-${i}-${j}`});
        });
        const goal = words[i + 1]; if (s.answer > 0) pen.text(m.goal, Y(i) + m.h / 2 + 6, goal || '…', goal ? here ? 'm-target m-strong' : 'm-target' : 'm-note', {size: m.font, opacity: s.answer, value: `goal-${i}`});
      });
      // While the table is still open, each row's answer stands in the row itself, one step ahead.
      if (step === 1 && s.answer === 1) for (let i = 0; i < n - 1; i++) pen.rect(X(i + 1) + 3, Y(i) + 3, m.w - 6, m.h - 6, i === own ? 'lb-answer is-own' : 'lb-answer', {rx: 5, 'data-mark': `answer-${i}`});
      if (step >= 2) { let d = `M${X(1)} ${Y(0)}`; for (let i = 0; i < n - 1; i++) d += `V${Y(i + 1)}H${X(Math.min(n, i + 2))}`; pen.path(d, 'lb-stairs', {'data-mark': 'stairs'}); }
      if (asked && step < 5) pen.rect(X(0) - 2, Y(row0) - 1, n * m.w + 4, m.h + 2, 'lb-follow', {rx: 6, 'data-mark': 'follow', 'data-row': row0});
    }
  };
});
