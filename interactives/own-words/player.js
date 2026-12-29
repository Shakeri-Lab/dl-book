// Teacher forcing: in training the decoder reads the true text, in use it reads its own.
//
// One recorded error of the chapter's trained model. The upper lane is what the model wrote in
// use, one character at a time, each read back before the next. The lower lane is training on
// the same date. The tracked object is the first wrong character. All text is in data-*.
window.BookScene('own-words-excerpt', ({root, span, clamp01}) => {
  const truth = [...root.dataset.truth], wrote = [...root.dataset.wrote], n = truth.length, slip = truth.findIndex((c, i) => c !== wrote[i]), day = [8, 9], part = (list, [a, b]) => list.slice(a, b + 1).join('');
  const steps = [
    {name: 'Predict', caption: 'A model writes a date, character by character. What does it read after a mistake?'},
    {name: 'In use', caption: 'In use, it reads back every character it has written. So far all is right.'},
    {name: 'Mistake', caption: `Then it writes ${wrote[slip]} instead of ${truth[slip]}, and reads this back as well.`},
    {name: 'Go on', caption: `The rest is built on the mistake. The day is wrong too: ${part(wrote, day)} instead of ${part(truth, day)}.`},
    {name: 'Training', caption: `In training, the same mistake is corrected at once: the next input is the true ${truth[slip]}.`},
    {name: 'Takeaway', caption: 'Trained on true text only, the model never practiced going on after its own mistakes.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 316], font: 20, x: 150, pitch: 57, w: 48, h: 46, use: 104, train: 246},
      narrow: {viewBox: [330, 344], font: 16.5, x: 20, pitch: 32, w: 28, h: 36, use: 116, train: 270}
    },
    lit: {'ow-using': [1, 2, 3], 'ow-training': [4]},
    state: (step, f) => ({wrote: step === 0 ? 0 : step === 1 ? slip * clamp01((f - 0.05) / 0.75) : step === 2 ? slip + span(f, 0.05, 0.35) : step === 3 ? slip + 1 + (n - slip - 1) * clamp01((f - 0.05) / 0.65) : n, train: step < 4 ? 0 : step === 4 ? n * clamp01((f - 0.05) / 0.75) : n}),
    publish: s => ({wrote: wrote.slice(0, Math.floor(s.wrote + 1e-9)).join(''), inputs: truth.slice(0, Math.floor(s.train + 1e-9)).join('')}),
    label: s => `The true date is ${truth.join('')}.` + (s.wrote >= 1 ? ` In use the model has written ${wrote.slice(0, Math.floor(s.wrote + 1e-9)).join('')}.` : '') + (s.train === n ? ` In training it reads ${truth.join('')}, whatever it guesses.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = i => m.x + i * m.pitch, small = wide ? 15.5 : 13.5;
      const lane = (name, note, y, cls) => { if (wide) { pen.text(4, y - 2, name, `m-strong ${cls}`, {anchor: 'start', size: 17}); pen.text(4, y + 17, note, 'm-note', {anchor: 'start', size: 13}); } else pen.text(4, y - (name === 'in use' ? 70 : 74), `${name}: ${note}`, `m-strong ${cls}`, {anchor: 'start', size: 14}); };
      const tile = (i, y, c, cls, id) => { pen.rect(X(i) - m.w / 2, y - m.h / 2, m.w, m.h, `ow-tile ${cls}`, {rx: 5, 'data-mark': id}); pen.text(X(i), y + m.font * 0.35, c, `m-strong ${cls === 'is-wrong' ? 'm-loss' : cls === 'is-true' ? 'm-target' : 'm-input'}`, {size: m.font, value: id}); };
      // A hop below the row: the character just written is the next thing read.
      const hop = (i, y, cls) => { const a = X(i) + 5, b = X(i + 1) - 5, top = y + m.h / 2 + 4, deep = wide ? 17 : 13; pen.path(`M${a} ${top}C${a} ${top + deep} ${b} ${top + deep} ${b} ${top + 5}`, `ow-hop ${cls}`); pen.path(`M${b - 4.5} ${top + 6}L${b} ${top}L${b + 4.5} ${top + 6}Z`, `ow-tip ${cls}`); };
      truth.forEach((c, i) => pen.text(X(i), m.use - m.h / 2 - 14, c, 'm-target', {size: small})); if (wide) pen.text(4, m.use - m.h / 2 - 14, 'true date', 'm-note', {anchor: 'start', size: 14}); else pen.text(4, m.use - m.h / 2 - 34, 'true date', 'm-note', {anchor: 'start', size: 13});
      lane('in use', wide ? 'reads its own text' : 'reads its own text', m.use, 'm-input');
      for (let i = 0; i < n; i++) {
        const shown = clamp01(s.wrote - i); if (shown < 0.5) { pen.rect(X(i) - m.w / 2, m.use - m.h / 2, m.w, m.h, 'ow-slot', {rx: 5}); if (step === 0 && i === slip) pen.text(X(i), m.use + 8, '?', 'm-strong', {size: 24}); continue; }
        tile(i, m.use, wrote[i], wrote[i] !== truth[i] ? 'is-wrong' : 'is-right', `use-${i}`); if (i < n - 1 && (s.wrote >= i + 1 && (s.wrote > i + 1 || step >= 2 || i < slip - 1))) hop(i, m.use, i >= slip ? 'is-wrong' : '');
      }
      if (step === 2 || step === 3) { const a = X(slip) - m.w / 2 - 4, b = (step === 3 ? X(n - 1) : X(slip)) + m.w / 2 + 4, y = m.use + m.h / 2 + (wide ? 30 : 26); if (s.wrote >= slip + 1) { pen.line(a, y, b, y, 'ow-brace'); pen.text(step === 3 ? (a + b) / 2 : (a + b) / 2, y + 20, step === 3 ? 'built on the mistake' : 'mistake', 'm-loss m-strong', {size: small}); } }
      if (s.train > 0) {
        lane('in training', wide ? 'reads the true text' : 'reads the true text', m.train, 'm-target');
        for (let i = 0; i < n; i++) { if (s.train < i + 0.5) { pen.rect(X(i) - m.w / 2, m.train - m.h / 2, m.w, m.h, 'ow-slot', {rx: 5}); continue; } tile(i, m.train, truth[i], 'is-true', `train-${i}`); if (i < n - 1 && s.train >= i + 1) hop(i, m.train, 'is-true'); if (i === slip) { const y = m.train - m.h / 2 - 16; pen.text(X(i), y, wrote[slip], 'm-loss m-strong', {size: m.font - 2, value: 'guess'}); pen.line(X(i) - 10, y - 1, X(i) + 10, y - 11, 'ow-cross'); pen.text(X(i) + 16, y - 1, 'corrected', 'm-loss m-strong', {anchor: 'start', size: small}); } }
      }
    }
  };
});
