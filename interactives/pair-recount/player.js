// Byte pair encoding: every merge changes the counts, so every round counts again.
//
// One picture: the four corpus words as letter tiles, and beside them the counts of the
// pairs that matter. Letters never move; a merge joins neighboring tiles into one piece, so
// the eye can follow the tracked pair w+e lose its largest occurrence when newest's e joins
// es. All counts come from the chapter's own loop, run here on the panel's data-* corpus.
window.BookScene('pair-recount-excerpt', ({root, numbers, span}) => {
  const marker = root.dataset.endMarker, budget = Number(root.dataset.merges);
  const freq = numbers('frequencies'), words = root.dataset.words.split(' ').map(w => [...w, marker]);
  const [tracked, rival] = [root.dataset.tracked, root.dataset.rival].map(pair => pair.split(' '));
  const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  // Each round: the pieces it counts, the counts, and the pair it merges.
  const rounds = [];
  let pieces = words.map(letters => letters.map((text, at) => ({text, at, size: 1})));
  for (let round = 0; round < budget; round++) {
    const counts = new Map();
    pieces.forEach((row, w) => row.slice(1).forEach((right, i) => {
      const key = `${row[i].text} ${right.text}`; counts.set(key, (counts.get(key) || 0) + freq[w]);
    }));
    const top = Math.max(...counts.values());
    const pair = [...counts].filter(([, n]) => n === top).map(([key]) => key.split(' ')).reduce((a, b) => less(a, b) ? a : b);
    rounds.push({pieces, counts, pair, top});
    pieces = pieces.map(row => {
      const next = [];
      for (let i = 0; i < row.length; i++) {
        const join = row[i + 1] && row[i].text === pair[0] && row[i + 1].text === pair[1];
        next.push(join ? {text: pair.join(''), at: row[i].at, size: row[i].size + row[i + 1].size} : row[i]);
        if (join) i++;
      }
      return next;
    });
  }
  rounds.push({pieces, counts: null, pair: null, top: null});
  const count = (round, pair) => rounds[round].counts?.get(pair.join(' ')) || 0;
  const html = text => text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const name = pair => html(pair.join('+'));
  const steps = [
    {name: 'Predict', caption: 'The most common pair merges first. Will w+e (8) merge before l+o (7)?'},
    {name: 'Merge 1', caption: 'e+s appears 9 times, the most of all, so it becomes one piece.'},
    {name: 'Recount', caption: 'Count again. In “newest”, e now belongs to es: w+e drops from 8 to 2.'},
    {name: 'Merges 2 and 3', caption: 'The next two merges, also at 9, build the ending est&lt;/w&gt;.'},
    {name: 'Merge 4', caption: 'Count again. l+o leads with 7, so it merges. w+e is still at 2.'},
    {name: 'Merge 5', caption: 'One more merge joins lo and w. Now “low” is a single piece.'},
    {name: 'Takeaway', caption: 'Every merge changes the counts, so the loop counts again before each one.'}
  ];
  return {
    steps, shown: 0,
    modes: {
      wide: {viewBox: [713, 322], font: 15, name: 4, x: 92, w: 38, y: 42, row: 62, h: 32, board: {x: 410, y: 62, label: 84, unit: 20, row: 50}, chips: {x: 92, y: 306}},
      narrow: {viewBox: [330, 426], font: 14, name: 2, x: 70, w: 36, y: 40, row: 56, h: 29, board: {x: 2, y: 286, label: 78, unit: 21, row: 34}, chips: {x: 58, y: 408}}
    },
    lit: {'pr-again': [2, 4, 6]},
    state(step, f) {
      // merged: how many merges are complete; join: progress of the one under way; seen: the
      // round whose counts the board shows; drop: progress of the board from one round to the next.
      const s = {merged: 0, join: 0, seen: 0, drop: 1, win: false};
      if (step === 1) { s.win = true; s.join = span(f, 0.35, 0.8); }
      if (step === 2) { s.merged = 1; s.seen = 1; s.drop = span(f, 0.15, 0.7); }
      if (step === 3) { s.win = true; s.merged = f < 0.5 ? 1 : 2; s.join = f < 0.5 ? span(f, 0.12, 0.45) : span(f, 0.62, 0.95); s.seen = s.merged; }
      if (step === 4) { s.merged = 3; s.seen = 3; s.win = f > 0.25; s.join = span(f, 0.45, 0.85); }
      if (step === 5) { s.merged = 4; s.seen = 4; s.win = true; s.join = span(f, 0.35, 0.8); }
      if (step === 6) { s.merged = 5; s.seen = 5; s.drop = span(f, 0.05, 0.3); }
      if (s.join === 1) { s.merged += 1; s.join = 0; s.win = false; }
      return s;
    },
    publish: s => ({merged: s.merged, round: s.seen + 1, pieces: rounds[s.merged].pieces.map(row => row.map(p => p.text).join('|')).join(' ')}),
    label: s => rounds[s.merged].pieces.map((row, w) => `${root.dataset.words.split(' ')[w]}, ${freq[w]} times: ${row.map(p => html(p.text)).join(', ')}`).join('; ')
      + `. ${s.merged} of ${budget} merges made.`,
    picture(s, m, pen, step) {
      const now = rounds[s.merged], x = at => m.x + at * m.w, gap = 4;
      const active = now.pair && s.win ? now.pair : null;
      now.pieces.forEach((row, w) => {
        const y = m.y + w * m.row, mid = y + m.h / 2 + 5;
        pen.text(m.name, mid, `${freq[w]} ×`, 'm-strong m-input', {anchor: 'start'});
        // Arcs join the letters of the two pairs we follow; each carries its word's count.
        row.slice(1).forEach((right, i) => {
          const left = row[i], which = [tracked, rival].findIndex(p => p[0] === left.text && p[1] === right.text);
          if (which < 0) return;
          const from = x(left.at + left.size / 2), to = x(right.at + right.size / 2), cls = which ? 'pr-rival' : 'pr-tracked';
          pen.path(`M${from} ${y - 3}C${from} ${y - 15} ${to} ${y - 15} ${to} ${y - 3}`, cls, {'data-mark': `arc-${which}-${w}`});
          pen.text((from + to) / 2, y - 17, `${freq[w]}`, `m-strong ${cls}-text`, {size: 13});
        });
        row.forEach((piece, i) => {
          const joins = active && row[i + 1] && piece.text === active[0] && row[i + 1].text === active[1];
          const joined = active && row[i - 1] && row[i - 1].text === active[0] && piece.text === active[1];
          const hot = joins || joined, close = s.join * gap / 2 * (hot ? 1 : 0);
          const left = x(piece.at) + gap / 2 - (joined ? close : 0), right = x(piece.at + piece.size) - gap / 2 + (joins ? close : 0);
          pen.rect(left, y, right - left, m.h, `pr-tile${hot ? ' is-hot' : ''}${piece.size > 1 ? ' is-merged' : ''}`, {rx: 5, 'data-mark': `piece-${w}-${piece.at}`});
          pen.text((left + right) / 2, mid, html(piece.text), `m-input${piece.size > 1 ? ' m-strong' : ''}`, {size: piece.text === marker ? 13 : m.font});
        });
      });
      // The board: the leading pair of this round, then the two pairs we follow.
      const b = m.board, shown = rounds[Math.min(s.seen, budget - 1)];
      const rows = [{pair: step === 0 ? null : s.seen === 2 && step === 3 ? rounds[2].pair : shown.pair, cls: 'pr-top'}, {pair: tracked, cls: 'pr-tracked'}, {pair: rival, cls: 'pr-rival'}];
      if (step === 2) rows[0].pair = rounds[1].pair;
      pen.text(b.x, b.y - 18, s.seen >= budget ? 'after the last merge' : `counts, round ${s.seen + 1}`, 'm-note', {anchor: 'start', size: 13.5});
      rows.forEach(({pair, cls}, i) => {
        const y = b.y + i * b.row;
        if (!pair || (i === 0 && (pair.join() === rival.join() || s.seen >= budget))) return;
        const value = s.seen >= budget ? 0 : count(s.seen, pair), before = s.seen > 0 ? count(s.seen - 1, pair) : value;
        const length = i === 0 ? value : before + (value - before) * s.drop;
        const wins = s.win && active && pair.join() === active.join();
        pen.text(b.x, y + 16, name(pair), `m-strong ${cls}-text`, {anchor: 'start'});
        if (i === 1 && s.seen > 0) pen.rect(b.x + b.label, y, count(0, pair) * b.unit, 22, 'pr-was', {rx: 4});
        pen.rect(b.x + b.label, y, length * b.unit, 22, `${cls}-bar${wins ? ' is-next' : ''}`, {rx: 4, 'data-mark': `count-${i}`});
        const label = value === 0 ? (i === 2 ? 'merged' : 'gone') : String(value);
        pen.text(b.x + b.label + (i === 1 && s.seen > 0 ? count(0, pair) : Math.max(length, 0)) * b.unit + 9, y + 16, label, 'm-strong', {anchor: 'start', value: `count-${i}`});
      });
      // The merges made so far, in order.
      if (s.merged > 0) {
        pen.text(m.name, m.chips.y, 'merged', 'm-note', {anchor: 'start', size: 13.5});
        pen.text(m.chips.x, m.chips.y, rounds.slice(0, s.merged).map(r => name(r.pair)).join(m.viewBox[0] > 600 ? '   →   ' : ' → '), 'm-strong', {anchor: 'start', size: m.viewBox[0] > 600 ? 14.5 : 12.5, value: 'merges', 'xml:space': 'preserve'});
      }
    }
  };
});
