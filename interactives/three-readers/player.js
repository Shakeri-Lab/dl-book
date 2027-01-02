// Three pretraining families: what each model may read while it guesses the same word.
//
// One sentence in three rows. The tracked object is the set of words that may be read for the chosen
// word: all others for BERT, the earlier ones for GPT, and for T5 the rest of the text and the part
// of the missing piece that is already written.
window.BookScene('three-readers-excerpt', ({root, numbers, span, num}) => {
  const words = root.dataset.words.split(' '), [usual] = numbers('word'), size = words.length, piece = i => Math.floor(i / 2), kinds = ['BERT', 'GPT', 'T5'];
  const role = (kind, i, j) => kind === 0 ? (i === j ? 'guess' : 'read') : kind === 1 ? (i === j ? 'guess' : j < i ? 'read' : 'closed') : i === j ? 'guess' : piece(j) !== piece(i) ? 'read' : j < i ? 'written' : 'closed', count = (kind, i, what) => words.filter((_, j) => what.includes(role(kind, i, j))).length, graded = (kind, i, j) => kind === 1 || (kind === 0 ? i === j : piece(i) === piece(j)), marks = (kind, i) => words.filter((_, j) => graded(kind, i, j)).length, plural = n => `${n} ${n === 1 ? 'word' : 'words'}`, sum = (kind, i) => count(kind, i, ['read', 'written']), w = usual - 1;
  const steps = [
    {name: 'Predict', caption: `Three models guess the same word, “${words[w]}”. Which other words may each of them read?`},
    {name: 'BERT', caption: `BERT hides the word and reads on both sides: all ${sum(0, w)} others.`},
    {name: 'GPT', caption: `GPT reads only what comes before: ${plural(sum(1, w))}. The rest is still to come.`},
    {name: 'T5', caption: 'T5 loses a whole piece. It reads the rest and writes the piece word by word.'},
    {name: 'Graded', caption: `GPT learns from all ${size} guesses at once. The others are graded only on hidden words.`},
    {name: 'Takeaway', caption: 'What a model may read fits its later use: understanding, continuing or rewriting text.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, left: 118, cell: 98, tall: 42, rows: [40, 134, 228], note: 0},
      narrow: {viewBox: [330, 396], font: 13.5, left: 4, cell: 54, tall: 38, rows: [44, 164, 284], note: 1}
    },
    lit: {'tr-gpt': [2], 'tr-bert': [1]},
    state: (step, f) => ({w, seen: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : step === 2 ? 1 + span(f, 0.05, 0.4) : step === 3 ? 2 + span(f, 0.05, 0.4) : 3, grade: step === 4 ? 1 : 0, focus: step >= 1 && step <= 3 ? step - 1 : -1, asked: step === 0}),
    dial: {value: s => s.w + 1, set: (s, n) => ({w: Math.round(n) - 1, seen: 3, grade: 0, focus: -1, asked: false}), text: n => `“${words[Math.round(n) - 1]}”`},
    publish: s => ({word: s.w + 1, bert: sum(0, s.w), gpt: sum(1, s.w), t5: sum(2, s.w)}),
    label: s => s.asked ? `The sentence “${words.join(' ')}” with one word to guess.` : `To guess “${words[s.w]}”, ${kinds.slice(0, Math.ceil(s.seen)).map((k, i) => `${k} reads ${plural(sum(i, s.w))}`).join(', ')}.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, big = wide ? 20 : 17, X = j => m.left + j * m.cell;
      kinds.forEach((kind, k) => {
        const y = m.rows[k], on = Math.max(0, Math.min(1, s.seen - k)), dim = s.focus >= 0 && k !== s.focus && on > 0 ? 0.45 : 1; pen.text(wide ? 12 : X(0), wide ? y + 20 : y - 12, kind, 'm-strong', {anchor: 'start', size: big, opacity: dim});
        if (on > 0.9) { if (!s.grade) { const text = `reads ${sum(k, s.w)}`; pen.text(wide ? 12 : X(size) - 4, wide ? y + 42 : y - 12, text, 'm-input m-strong', {anchor: wide ? 'start' : 'end', size: m.font, opacity: dim, value: `reads-${k}`}); } else pen.text(wide ? 12 : X(size) - 4, wide ? y + 42 : y - 12, `graded: ${marks(k, s.w)}`, 'm-param m-strong', {anchor: wide ? 'start' : 'end', size: m.font, value: `graded-${k}`}); }
        words.forEach((word, j) => { const what = on === 0 ? 'plain' : role(k, s.w, j), late = on > 0 && on < (Math.abs(j - s.w) + 1) / (size + 1) ? 'plain' : what, x = X(j); pen.rect(x, y, m.cell - 5, m.tall, `tr-box is-${late}`, {rx: 5, opacity: dim, 'data-mark': `${k}-${j + 1}`}); if (late === 'guess') pen.line(x + m.cell * 0.22, y + m.tall * 0.68, x + m.cell * 0.72, y + m.tall * 0.68, 'tr-blank', {opacity: dim}); const text = late === 'guess' ? '' : on === 0 && j === s.w ? (s.asked ? '?' : word) : late === 'closed' && k === 2 ? '' : word; if (text) pen.text(x + (m.cell - 5) / 2, y + m.tall / 2 + 6, text, late === 'read' ? 'm-input m-strong' : late === 'written' ? 'm-pred m-strong' : text === '?' ? 'm-param m-strong' : late === 'closed' ? 'tr-off' : 'm-note', {size: text === '?' ? big + 2 : wide ? 16.5 : 14, opacity: dim});
          if (s.grade && graded(k, s.w, j)) pen.line(x + 4, y + m.tall + 8, x + m.cell - 9, y + m.tall + 8, 'tr-grade', {'data-mark': `grade-${k}-${j + 1}`}); });
        // A bracket names the missing piece of T5.
        if (k === 2 && on === 1) { const p = piece(s.w) * 2, a = X(p), b = X(p + 2) - 5, low = y + m.tall + (s.grade ? 14 : 8); pen.path(`M${a} ${low}v6h${b - a}v-6`, 'tr-piece', {opacity: dim, 'data-mark': 'piece'}); pen.text((a + b) / 2, low + (wide ? 22 : 20), 'missing piece', 'm-note', {size: m.font, opacity: dim}); }
      });
    }
  };
});
