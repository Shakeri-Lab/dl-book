// BERT's masked words: which guesses are graded.
//
// One sentence as word tiles, a copy of the chosen words above it, and one guess under every
// tile. The tracked object is the set of chosen words; it alone decides which guesses are
// graded. The panel's data-* attributes mirror the chapter's rows of positions.
window.BookScene('bert-ledger-excerpt', ({root, numbers, span}) => {
  const tokens = root.dataset.tokens.trim().split(/\s+/), spots = numbers('eligible'), chosen = numbers('selected'), hidden = numbers('maskSites'), swapped = numbers('randomSites'), swap = root.dataset.randomReplacement;
  const read = i => hidden.includes(i) ? '[MASK]' : swapped.includes(i) ? swap : tokens[i], kept = chosen.find(i => !hidden.includes(i) && !swapped.includes(i)), quote = `“${tokens[kept]}”`;
  const steps = [
    {name: 'Predict', caption: `${quote} will be chosen but left unchanged. Will its guess still be graded?`},
    {name: 'Choose', caption: 'Choose four words, and keep a copy of them as the answers.'},
    {name: 'Change', caption: `Hide two of them, swap one, and leave ${quote} as it is.`},
    {name: 'Guess', caption: 'BERT reads the changed sentence and guesses a word at every position.'},
    {name: 'Grade', caption: `Only the four chosen guesses are graded, ${quote} among them.`},
    {name: 'Takeaway', caption: 'Being chosen decides what is graded. Being changed does not.'}
  ];
  return {
    steps, shown: 4,
    modes: {
      wide: {viewBox: [713, 268], font: 17, first: 90, pitch: 77, w: 71, h: 42, rows: [48, 126, 208], r: 15},
      narrow: {viewBox: [330, 356], font: 14.5, first: 34, pitch: 40, w: 92, h: 32, rows: [54, 170, 282], r: 13}
    },
    lit: {'bl-chosen': [4, 5]},
    state: (step, f) => ({key: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.6) : 1, change: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.5) : 1, guess: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1, grade: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.5) : 1}),
    publish: s => ({graded: s.grade === 1 ? chosen.join(' ') : '', reads: JSON.stringify(spots.map(i => s.change > 0.5 ? read(i) : tokens[i]))}),
    label: s => `BERT reads: ${spots.map(i => s.change > 0.5 ? read(i) : tokens[i]).join(' ')}.` + (s.key === 1 ? ` Answers kept: ${chosen.map(i => tokens[i]).join(', ')}.` : '') + (s.grade === 1 ? ' Only the guesses at those four places are graded.' : ''),
    picture(s, m, pen, step) {
      // One geometry for both layouts: words run across on a wide page and down on a phone.
      const wide = m.viewBox[0] > 600, along = i => m.first + spots.indexOf(i) * m.pitch + m.pitch / 2, spot = (i, row) => wide ? [along(i), m.rows[row]] : [m.rows[row], along(i)];
      [['answers', s.key], ['BERT reads', 1], ['guesses', s.guess]].forEach(([name, on], row) => { if (on > 0) pen.text(wide ? 4 : m.rows[row], wide ? m.rows[row] + 5 : 20, name, 'm-note', {anchor: wide ? 'start' : 'middle', size: wide ? 15.5 : 14}); });
      const tile = (x, y, word, cls, text, extra = {}) => { pen.rect(x - m.w / 2, y - m.h / 2, m.w, m.h, `bl-tile ${cls}`, {rx: 6, ...extra}); pen.text(x, y + 6, word, `m-strong ${text}`, {size: word.length > 5 ? m.font - 1.5 : m.font, value: extra['data-mark']}); };
      for (const i of spots) {
        const [x, y] = spot(i, 1), mine = chosen.includes(i), now = s.change > 0.5 ? read(i) : tokens[i], moved = now !== tokens[i];
        if (mine && s.key > 0) { const [kx, ky] = spot(i, 0); tile(x + (kx - x) * s.key, y + (ky - y) * s.key, tokens[i], 'is-answer', 'm-target', {'data-mark': `key-${i}`}); }
        tile(x, y, now, `${moved ? 'is-changed' : ''}${step === 0 && i === kept ? ' is-asked' : ''}`, moved ? 'bl-changed-text' : 'm-input', {'data-mark': `input-${i}`});
        if (s.guess <= 0) continue;
        const [gx, gy] = spot(i, 2), graded = mine && s.grade > 0.5, quiet = !mine ? 1 - 0.72 * s.grade : 1, a = wide ? [x, y + m.h / 2 + 4] : [x + m.w / 2 + 4, y], b = wide ? [gx, gy - m.r - 5] : [gx - m.r - 5, gy];
        pen.arrow(a[0], a[1], a[0] + (b[0] - a[0]) * s.guess, a[1] + (b[1] - a[1]) * s.guess, graded ? 'bl-pass is-graded' : 'bl-pass', {opacity: quiet, head: 9}); if (s.guess < 1) continue;
        pen.circle(gx, gy, m.r, graded ? 'bl-guess is-graded' : 'bl-guess', {opacity: quiet, 'data-mark': `${graded ? 'graded' : 'guess'}-${i}`});
        if (graded) pen.path(`M${gx - 6} ${gy}l4.5 5 8 -10`, 'bl-check'); else pen.text(gx, gy + 6, '?', 'bl-ask m-strong', {opacity: quiet, size: 16});
        if (graded && wide) pen.text(gx, gy + m.r + 20, 'graded', 'm-loss m-strong', {size: 15});
      }
    }
  };
});
