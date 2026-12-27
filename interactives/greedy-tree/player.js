// Greedy search keeps the best next word; beam search keeps two candidates and wins here.
//
// One tree, read left to right. The tracked objects are the running products under the kept
// words. The panel's data-fixture holds the chapter's six probabilities; the products and
// the omitted "other" shares are computed here.
window.BookScene('greedy-tree-excerpt', ({root, span}) => {
  const {root: first, next, eos} = JSON.parse(root.dataset.fixture);
  const show = v => String(Number(v.toFixed(3)));
  const rows = [
    {words: ['A', 'x', 'end'], p: [first[0], next[0], eos[0]]},
    {words: ['B', 'y', 'end'], p: [first[1], next[1], eos[1]]}
  ].map(row => ({...row, total: row.p.map((_, i) => row.p.slice(0, i + 1).reduce((a, b) => a * b, 1))}));
  const steps = [
    {name: 'Predict', caption: `Word A is likelier than word B. Does the best sentence start with A?`},
    {name: 'Greedy', caption: 'Greedy search keeps only the likeliest next word at every step.'},
    {name: 'Greedy total', caption: `Its sentence, A x, has probability ${rows[0].p.map(show).join(' × ')} = ${show(rows[0].total[2])}.`},
    {name: 'Beam', caption: 'Beam search with width two keeps both candidates alive.'},
    {name: 'Compare', caption: `The sentence B y reaches ${show(rows[1].total[2])}. It started behind and finishes ahead.`},
    {name: 'Takeaway', caption: 'The likeliest first word does not always start the likeliest sentence.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 320], font: 16, wide: true},
      narrow: {viewBox: [330, 440], font: 14, wide: false}
    },
    lit: {'gt-chain': [2, 4]},
    state: (step, f) => ({
      a: step === 0 ? 0 : step === 1 ? [0, 1, 2].reduce((sum, i) => sum + span(f, 0.05 + 0.28 * i, 0.25 + 0.28 * i), 0) : 3,
      b: step < 3 ? 0 : step === 3 ? 0.001 + 1.999 * span(f, 0.1, 0.75) : step === 4 ? 2 + span(f, 0.05, 0.35) : 3,
      winner: step >= 4 ? 1 : 0
    }),
    publish: s => ({greedy: s.a === 3 ? rows[0].total[2] : 'none', beam: s.b === 3 ? rows[1].total[2] : 'none'}),
    label: s => `A tree of next words. A has probability ${first[0]}, B has ${first[1]}.` + (s.a === 3 ? ` The sentence A x reaches ${show(rows[0].total[2])}.` : '') + (s.b === 3 ? ` The sentence B y reaches ${show(rows[1].total[2])}.` : ''),
    picture(s, m, pen, step) {
      const at = m.wide ? (r, c) => [[70, 160], [230, r ? 250 : 74], [410, r ? 250 : 74], [580, r ? 250 : 74]][c] : (r, c) => [[165, 30], [r ? 246 : 84, 124], [r ? 246 : 84, 236], [r ? 246 : 84, 348]][c];
      const radius = m.wide ? 25 : 22, reach = [s.a, s.b], known = [true, true];
      rows.forEach((row, r) => {
        for (let c = 0; c < 3; c++) {
          const [x1, y1] = at(r, c), [x2, y2] = at(r, c + 1), far = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / far, uy = (y2 - y1) / far;
          const visible = c === 0 || reach[r] > 0 && (step >= 3 || r === 0) || r === 0 && step >= 1;
          if (!visible) continue;
          const from = [x1 + ux * (radius + 3), y1 + uy * (radius + 3)], to = [x2 - ux * (radius + 3), y2 - uy * (radius + 3)], done = Math.max(0, Math.min(1, reach[r] - c));
          pen.line(...from, ...to, 'gt-edge');
          if (done > 0) pen.line(...from, from[0] + (to[0] - from[0]) * done, from[1] + (to[1] - from[1]) * done, `gt-edge is-kept is-${r}`);
          const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
          pen.text(mid[0] + (m.wide ? (c ? 0 : -8) : (c ? 10 : r ? 16 : -16)), mid[1] + (m.wide ? (c ? -10 : r ? 26 : -12) : 5), show(row.p[c]), 'm-pred m-strong', {anchor: m.wide ? 'middle' : c ? 'start' : r ? 'start' : 'end', value: `p-${r}-${c}`});
          pen.circle(x2, y2, radius, `gt-node${done === 1 ? ` is-kept is-${r}` : ''}`);
          pen.text(x2, y2 + 5, row.words[c], done === 1 ? 'm-strong' : 'm-note', {size: c === 2 ? 14 : 18});
          if (c < 2 && (r === 0 ? step >= 1 : step >= 3)) {
            // What was not kept: one stub for all other next words.
            const other = 1 - row.p[c + 1], dir = r ? 1 : -1;
            if (m.wide) { pen.line(x2 + 20, y2 + dir * 18, x2 + 62, y2 + dir * 40, 'gt-stub'); pen.text(x2 + 68, y2 + dir * 46 + 4, `other ${show(other)}`, 'm-note', {anchor: 'start', size: 13}); }
          }
          if (done === 1) {
            const best = r === s.winner && c === 2;
            if (m.wide) pen.text(x2 + (c === 2 ? radius + 10 : 0), c === 2 ? y2 + 7 : y2 + (r ? -radius - 10 : radius + 22), c === 2 ? show(row.total[c]) : `so far ${show(row.total[c])}`, best ? `m-strong gt-text-${r}` : 'm-note', {anchor: c === 2 ? 'start' : 'middle', size: c === 2 ? 20 : 14, value: `total-${r}-${c}`});
            else pen.text(x2 + (c === 2 ? 0 : r ? radius + 6 : -radius - 6), c === 2 ? y2 + radius + 26 : y2 + 5, show(row.total[c]), best ? `m-strong gt-text-${r}` : 'm-note', {anchor: c === 2 ? 'middle' : r ? 'start' : 'end', size: c === 2 ? 20 : 13, value: `total-${r}-${c}`});
          }
        }
      });
      const [sx, sy] = at(0, 0); pen.circle(sx, sy, radius, 'gt-node'); pen.text(sx, sy + 5, 'start', 'm-input', {size: 14});
      if (s.a > 0) { const [x, y] = at(0, 1); if (m.wide) pen.text(14, 34, step < 3 ? 'greedy: one candidate' : 'beam: two candidates', 'm-strong', {anchor: 'start'}); else pen.text(165, 430, step < 3 ? 'greedy: one candidate' : 'beam: two candidates', 'm-strong'); }
    }
  };
});
