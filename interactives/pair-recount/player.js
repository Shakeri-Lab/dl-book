// Byte pair encoding: a merge takes letters away from other pairs, so the counts change.
//
// Four words as letter tiles, and the counts of the two pairs the question asks about. The
// tracked object is the pair w+e, which loses the e of "newest" to the first merge. All
// counts come from the chapter's own loop, run here on the panel's data-* words.
window.BookScene('pair-recount-excerpt', ({root, numbers, span}) => {
  const marker = root.dataset.endMarker, budget = Number(root.dataset.merges), freq = numbers('frequencies'), plain = root.dataset.words.split(' '), [tracked, rival] = [root.dataset.tracked, root.dataset.rival].map(pair => pair.split(' '));
  const less = (a, b) => a[0] < b[0] || a[0] === b[0] && a[1] < b[1], rounds = [];
  let pieces = plain.map(word => [...word, marker].map((text, at) => ({text, at, size: 1})));
  for (let round = 0; round < budget; round++) {
    const counts = new Map(); pieces.forEach((row, w) => row.slice(1).forEach((right, i) => { const key = `${row[i].text} ${right.text}`; counts.set(key, (counts.get(key) || 0) + freq[w]); }));
    const top = Math.max(...counts.values()), pair = [...counts].filter(([, n]) => n === top).map(([key]) => key.split(' ')).reduce((a, b) => less(a, b) ? a : b); rounds.push({pieces, counts, pair, top});
    pieces = pieces.map(row => { const next = []; for (let i = 0; i < row.length; i++) { const join = row[i + 1] && row[i].text === pair[0] && row[i + 1].text === pair[1]; next.push(join ? {text: pair.join(''), at: row[i].at, size: row[i].size + row[i + 1].size} : row[i]); if (join) i++; } return next; });
  }
  rounds.push({pieces, counts: null, pair: null, top: null});
  const count = (round, pair) => rounds[round].counts?.get(pair.join(' ')) || 0, tidy = text => text === marker ? 'end' : text.replace(marker, ''), name = pair => pair.map(tidy).join('+'), [we, lo] = [tracked, rival].map(pair => count(0, pair));
  const steps = [
    {name: 'Predict', caption: `The most common pair merges first. Will w+e (${we}) merge before l+o (${lo})?`},
    {name: 'First merge', caption: `Another pair is even more common: ${name(rounds[0].pair)} appears ${rounds[0].top} times and merges first.`},
    {name: 'Count again', caption: `Now “newest” has lost its loose e. w+e drops from ${we} to ${count(1, tracked)}.`},
    {name: 'Two more', caption: `Two more merges finish the ending “est”. Now l+o leads with ${count(3, rival)}.`},
    {name: 'Takeaway', caption: 'l+o merges and w+e does not. Every merge changes the counts, so count again.'}
  ];
  return {
    steps, shown: 0,
    modes: {
      wide: {viewBox: [713, 316], font: 18, name: 6, x: 62, w: 44, y: 34, row: 72, h: 42, board: {x: 420, y: 40, label: 58, unit: 23}},
      narrow: {viewBox: [330, 440], font: 16, name: 2, x: 42, w: 40, y: 30, row: 62, h: 36, board: {x: 4, y: 300, label: 52, unit: 28}}
    },
    lit: {'pr-again': [2, 4]},
    // merged: merges done; join: progress of the one under way; seen: the round whose counts are shown.
    state(step, f) {
      const s = {merged: 0, join: 0, seen: 0, drop: 1, hot: false};
      if (step === 1) { s.hot = true; s.join = span(f, 0.3, 0.7); }
      if (step === 2) { s.merged = 1; s.seen = 1; s.drop = span(f, 0.15, 0.6); }
      if (step === 3) { const second = f >= 0.42; s.hot = f < 0.85; s.merged = second ? 2 : 1; s.join = second ? span(f, 0.5, 0.8) : span(f, 0.08, 0.38); s.seen = 1; if (f >= 0.85) { s.merged = 3; s.join = 0; s.seen = 3; } }
      if (step === 4) { s.merged = 3; s.seen = 3; s.hot = true; s.join = span(f, 0.1, 0.45); }
      if (s.join === 1) { s.merged += 1; s.join = 0; s.hot = false; }
      return s;
    },
    publish: s => ({merged: s.merged, round: s.seen + 1, pieces: rounds[s.merged].pieces.map(row => row.map(p => p.text).join('|')).join(' ')}),
    label: s => rounds[s.merged].pieces.map((row, w) => `${plain[w]}, ${freq[w]} times: ${row.map(p => tidy(p.text)).join(', ')}`).join('; ') + `. w+e counts ${count(s.seen, tracked)} and l+o counts ${count(s.seen, rival)}.`,
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, now = rounds[s.merged], X = at => m.x + at * m.w, gap = 4, active = now.pair && s.hot ? now.pair : null, shine = [[1, 1, 1, 0.3], [0.3, 0.3, 1, 1], [0.3, 1, 1, 0.3], [1, 1, 1, 1], [1, 1, 0.3, 0.3]][step];
      now.pieces.forEach((row, w) => {
        const y = m.y + w * m.row, opacity = shine[w]; pen.text(m.name, y + m.h / 2 + 6, `${freq[w]} ×`, 'm-strong', {anchor: 'start', opacity, size: wide ? 17 : 15});
        row.forEach((piece, i) => {
          const joins = active && row[i + 1] && piece.text === active[0] && row[i + 1].text === active[1], joined = active && row[i - 1] && row[i - 1].text === active[0] && piece.text === active[1], close = s.join * gap / 2 * (joins || joined ? 1 : 0), left = X(piece.at) + gap / 2 - (joined ? close : 0), right = X(piece.at + piece.size) - gap / 2 + (joins ? close : 0), end = piece.text === marker;
          pen.rect(left, y, right - left, m.h, `pr-tile${joins || joined ? ' is-hot' : ''}${piece.size > 1 ? ' is-merged' : ''}${end ? ' is-end' : ''}`, {rx: 6, opacity, 'data-mark': `piece-${w}-${piece.at}`}); pen.text((left + right) / 2, y + m.h / 2 + 6, tidy(piece.text), end ? 'm-note' : 'm-strong', {size: end ? 13 : m.font, opacity});
        });
        // A bracket under every place where one of the two pairs still stands side by side.
        row.slice(1).forEach((right, i) => { const left = row[i], which = [tracked, rival].findIndex(p => p[0] === left.text && p[1] === right.text); if (which < 0 || which === 1 && step === 1) return; const a = X(left.at) + 6, b = X(right.at + right.size) - 6, cls = which ? 'pr-rival' : 'pr-tracked'; pen.path(`M${a} ${y + m.h + 4}v6H${b}v-6`, cls, {opacity, 'data-mark': `pair-${which}-${w}`}); });
      });
      const b = m.board, lead = rounds[s.seen]; pen.text(b.x, b.y, step && s.merged > s.seen ? 'just merged' : 'most common', 'm-note', {anchor: 'start', size: wide ? 16 : 14}); pen.text(b.x + (wide ? 116 : 100), b.y, step === 0 ? '?' : `${name(lead.pair)}, ${lead.top}`, 'm-strong', {anchor: 'start', size: wide ? 20 : 17, value: 'lead'});
      [[tracked, 'pr-tracked', 'w+e'], [rival, 'pr-rival', 'l+o']].forEach(([pair, cls, title], i) => {
        const y = b.y + (wide ? 44 : 26) + i * (wide ? 66 : 52), value = count(s.seen, pair), old = s.seen ? count(0, pair) : value, length = old + (value - old) * s.drop, gone = i === 1 && s.merged >= 4;
        pen.text(b.x, y + 24, title, `m-strong ${cls}-text`, {anchor: 'start', size: wide ? 21 : 18}); if (value !== old || i === 0) pen.rect(b.x + b.label, y, old * b.unit, 34, 'pr-was', {rx: 4}); pen.rect(b.x + b.label, y, length * b.unit, 34, `${cls}-bar`, {rx: 4, 'data-mark': `count-${i}`});
        pen.text(b.x + b.label + 12, y + 24, gone ? 'merged' : String(s.drop === 1 ? value : Math.round(length)), 'pr-on m-strong', {anchor: 'start', size: 19, value: `count-${i}`}); if (i === 0 && s.seen && s.drop === 1) pen.text(b.x + b.label + value * b.unit + 12, y + 23, `was ${old}`, 'm-note', {anchor: 'start', size: wide ? 16 : 14});
      });
    }
  };
});
