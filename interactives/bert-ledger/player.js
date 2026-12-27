// The BERT masking ledger: which positions are read, which are graded.
//
// One picture: the sentence in columns, one column per position (one row per position on a
// phone). An answer key keeps a copy of every chosen word, the input row is what BERT reads,
// and a mark under a column means its prediction enters the loss. The tracked object is the
// answer-key copy, which leaves the sentence before anything is changed and comes back down
// to be compared. The rail's data-* attributes mirror the chapter's Boolean rows.
window.BookScene('bert-ledger-excerpt', ({root, span, num}) => {
  const words = root.dataset.tokens.trim().split(/\s+/);
  const row = name => { const at = new Set(root.dataset[name].trim().split(/\s+/).map(Number)); return words.map((_, i) => at.has(i)); };
  const chosen = row('selected'), masked = row('maskSites'), swapped = row('randomSites');
  const pads = words.map(word => word === '[PAD]');
  const read = words.map((word, i) => masked[i] ? '[MASK]' : swapped[i] ? root.dataset.randomReplacement : word);
  const kept = chosen.findIndex((bit, i) => bit && !masked[i] && !swapped[i]);
  const same = words.findIndex((word, i) => word === root.dataset.randomReplacement && !chosen[i]);
  const steps = [
    {name: 'Predict', caption: '“today” will stay exactly as it is. Can its prediction still be graded?'},
    {name: 'Choose', caption: 'Choose four positions, and keep a copy of their words as the answer key.'},
    {name: 'Change', caption: 'Now change the input: hide two, swap one, and leave “today” alone.'},
    {name: 'Read', caption: 'BERT reads the changed sentence and predicts a word at each position.'},
    {name: 'Grade', caption: 'Only the four chosen predictions are compared with the answer key.'},
    {name: 'Compare', caption: '“today” counts because it was chosen. “bank” at position 3 was not.'},
    {name: 'Takeaway', caption: 'Being chosen decides what is graded. Being changed does not.'}
  ];
  return {
    steps, shown: 4,
    modes: {
      wide: {viewBox: [713, 338], font: 14, cell: 52, at: i => 88 + 52 * i + 26, key: 58, input: 150, guess: 238, loss: 304},
      narrow: {viewBox: [330, 494], font: 13, cell: 34, at: i => 70 + 34 * i + 17, key: 82, input: 170, guess: 243, loss: 298}
    },
    lit: {'bl-chosen': [4, 5, 6]},
    state(step, f) {
      return {
        key: step === 0 ? 0 : step === 1 ? span(f, 0.15, 0.6) : 1,
        change: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.5) : 1,
        guess: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.6) : 1,
        loss: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.6) : 1,
        focus: step === 5 ? [kept, same] : step === 0 ? [kept] : []
      };
    },
    publish: s => ({graded: s.loss === 1 ? chosen.map((bit, i) => bit ? i : '').filter(String).join(' ') : '',
      reads: JSON.stringify(s.change > 0.5 ? read : words)}),
    label: s => `Twelve positions: ${(s.change > 0.5 ? read : words).join(', ')}.`
      + (s.key > 0 ? ` Answer key kept at positions ${chosen.map((bit, i) => bit ? i : '').filter(String).join(', ')}.` : '')
      + (s.loss === 1 ? ' Only those predictions are graded.' : ''),
    picture(s, m, pen, step) {
      const flat = m.viewBox[0] > 600;
      // One geometry for both layouts: `along` runs over the positions, `across` over the rows.
      const place = (i, level) => flat ? [m.at(i), level] : [level, m.at(i)];
      const w = flat ? m.cell - 3 : 82, h = flat ? 34 : 26;
      const heads = [['answer key', m.key, s.key > 0], ['BERT reads', m.input, true], ['predicts', m.guess, s.guess > 0], ['graded', m.loss, s.loss > 0]];
      for (const [name, level, on] of heads) if (on) {
        if (flat) pen.text(4, level + 5, name, 'm-note', {anchor: 'start', size: 14});
        else pen.text(level, 40, name, 'm-note', {size: 12.5});
      }
      words.forEach((word, i) => {
        const dim = step === 5 && !s.focus.includes(i) ? 0.25 : pads[i] ? 0.5 : 1;
        const [ix, iy] = place(i, m.input);
        if (s.focus.includes(i)) {
          const [x0, y0] = place(i, m.input);
          if (flat) pen.rect(x0 - m.cell / 2, 6, m.cell, (step === 5 ? m.loss + 24 : m.input + 26) - 6, 'bl-focus', {rx: 6});
          else pen.rect(4, y0 - m.cell / 2, (step === 5 ? 322 : m.input + 48) - 4, m.cell, 'bl-focus', {rx: 6});
        }
        if (flat) pen.text(ix, 24, String(i), 'm-note', {size: 13, opacity: dim}); else pen.text(16, iy + 5, String(i), 'm-note', {size: 12.5, opacity: dim});
        const now = s.change > 0.5 ? read[i] : word, altered = now !== word;
        pen.rect(ix - w / 2, iy - h / 2, w, h, `bl-input${altered ? ' is-changed' : ''}`, {rx: 4, opacity: dim, 'data-mark': `input-${i}`});
        const flip = altered || (s.change > 0 && read[i] !== word) ? Math.abs(1 - 2 * s.change) : 1;
        pen.text(ix, iy + 5, now, `${altered && now !== '[MASK]' ? 'm-strong ' : ''}m-input`, {opacity: dim * flip, size: now.length > 5 && flat ? m.font - 1 : m.font, value: `input-${i}`});
        if (chosen[i] && s.key > 0) {
          const [kx, ky] = place(i, m.key), x = ix + (kx - ix) * s.key, y = iy + (ky - iy) * s.key;
          pen.rect(x - w / 2, y - h / 2, w, h, 'bl-key', {rx: 4, opacity: dim, 'data-mark': `key-${i}`});
          pen.text(x, y + 5, word, 'm-target m-strong', {opacity: dim, value: `key-${i}`});
        }
        if (!pads[i] && s.guess > 0) {
          const [gx, gy] = place(i, m.guess), r = flat ? 11 : 9;
          const from = flat ? [ix, iy + h / 2 + 4] : [ix + w / 2 + 3, iy], to = flat ? [gx, gy - r - 4] : [gx - r - 3, gy];
          pen.arrow(from[0], from[1], from[0] + (to[0] - from[0]) * s.guess, from[1] + (to[1] - from[1]) * s.guess, 'bl-pass', {opacity: dim, head: 7});
          if (s.guess === 1) pen.circle(gx, gy, r, 'bl-guess', {opacity: dim, 'data-mark': `guess-${i}`});
        }
        if (chosen[i] && s.loss > 0) {
          const [gx, gy] = place(i, m.guess), [lx, ly] = place(i, m.loss), r = flat ? 11 : 9;
          const from = flat ? [gx, gy + r + 3] : [gx + r + 2, gy], to = flat ? [lx, ly - 15] : [lx - 14, ly];
          pen.arrow(from[0], from[1], from[0] + (to[0] - from[0]) * s.loss, from[1] + (to[1] - from[1]) * s.loss, 'bl-graded', {opacity: dim, head: 7});
          if (s.loss === 1) {
            pen.circle(lx, ly, 12, 'bl-loss', {opacity: dim, 'data-mark': `loss-${i}`});
            pen.path(`M${num(lx - 5)} ${num(ly)}l4 4 7 -8`, 'bl-check', {opacity: dim});
          }
        }
      });
    }
  };
});
