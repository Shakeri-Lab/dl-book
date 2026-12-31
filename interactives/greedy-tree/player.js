// Greedy search keeps the best next word; beam search keeps two candidates and wins here.
//
// One tree, read left to right. A path is as thick as its probability so far, and what other words
// take leaves it as a gray branch. The tracked objects are the two paths: A starts thick and loses
// much, B starts thinner and loses little. The panel's data-fixture holds the chapter's six
// probabilities; the products and the lost shares are computed here.
window.BookScene('greedy-tree-excerpt', ({root, span, ease, num}) => {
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
    {name: 'Compare', caption: `B starts thinner but loses little. The sentence B y ends at ${show(rows[1].total[2])}.`},
    {name: 'Takeaway', caption: 'The likeliest first word does not always start the likeliest sentence.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 316], font: 16, wide: true, along: [72, 232, 412, 584], across: [88, 236], mid: 162, scale: 80, radius: 24, trunk: 16},
      narrow: {viewBox: [330, 444], font: 14, wide: false, along: [64, 160, 270, 374], across: [84, 246], mid: 165, scale: 74, radius: 21, trunk: 28}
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
      // Coordinates run along the reading direction and across it; a phone reads the tree downwards.
      const at = (u, v) => m.wide ? [u, v] : [v, u], point = (u, v) => at(u, v).map(num).join(' '), reach = [s.a, s.b], S = m.scale;
      // A ribbon from [u1, edges a1..b1] to [u2, edges a2..b2], drawn up to the fraction `done`.
      const ribbon = (u1, a1, b1, u2, a2, b2, done, cls, rest) => { const one = [], two = []; for (let i = 0; i <= 14; i++) { const t = done * i / 14, k = ease(t), u = u1 + (u2 - u1) * t; one.push(point(u, a1 + (a2 - a1) * k)); two.unshift(point(u, b1 + (b2 - b1) * k)); } pen.path(`M${one.join('L')}L${two.join('L')}Z`, cls, rest); };
      const nodes = [], notes = [];
      pen.path(`M${point(m.trunk, m.mid - S / 2)}L${point(m.along[0], m.mid - S / 2)}L${point(m.along[0], m.mid + S / 2)}L${point(m.trunk, m.mid + S / 2)}Z`, 'gt-trunk');
      rows.forEach((row, r) => {
        const v = m.across[r], out = r ? 1 : -1;
        for (let c = 0; c < 3; c++) {
          const known = c === 0 || (r === 0 ? step >= 1 : step >= 3); if (!known) continue;
          const u1 = m.along[c], u2 = m.along[c + 1], done = Math.max(0, Math.min(1, reach[r] - c)), wide = row.total[c] * S, before = (c ? row.total[c - 1] : 1) * S;
          // The kept part leaves on the inner side; what other words take turns away on the outer side.
          const from = c === 0 ? r ? [m.mid + S / 2 - wide, m.mid + S / 2] : [m.mid - S / 2, m.mid - S / 2 + wide] : r ? [v - before / 2, v - before / 2 + wide] : [v + before / 2 - wide, v + before / 2];
          if (c > 0) { const lost = before - wide, edge = v + out * before / 2, far = edge + out * (m.wide ? 16 : 26); ribbon(u1, r ? edge - lost : edge, r ? edge : edge + lost, u1 + (m.wide ? 88 : 62), r ? far - lost : far, r ? far : far + lost, 1, 'gt-lost', {'data-mark': `lost-${r}-${c}`, 'data-wide': num(lost)}); }
          ribbon(u1, ...from, u2, v - wide / 2, v + wide / 2, 1, 'gt-band');
          if (done > 0) ribbon(u1, ...from, u2, v - wide / 2, v + wide / 2, done, `gt-band is-${r}`, {'data-mark': `band-${r}-${c}`, 'data-wide': num(wide)});
          const mid = c ? [(u1 + u2) / 2, v] : [(u1 + u2) / 2 + 2, ((from[0] + from[1]) / 2 + v) / 2], [tx, ty] = at(...mid);
          if (m.wide) notes.push([tx, ty + 6, show(row.p[c]), done >= 0.6 ? 'gt-on m-strong' : 'm-strong', {size: 17, value: `p-${r}-${c}`}]);
          else { const [ax, ay] = at(mid[0], mid[1] - out * (wide / 2 + (c ? 9 : 12))); notes.push(c ? [ax, ay + 5, show(row.p[c]), 'm-strong', {anchor: r ? 'end' : 'start', size: 15, value: `p-${r}-${c}`}] : [tx + 3 * out, ty + 4, show(row.p[c]), done >= 0.6 ? 'gt-on m-strong' : 'm-strong', {size: 13.6, value: `p-${r}-${c}`}]); }
          nodes.push([u2, v, row.words[c], done === 1 ? r : -1]);
          if (c === 2 && done === 1) { const best = r === s.winner, [x, y] = at(u2, v); notes.push([m.wide ? x + m.radius + 12 : x, m.wide ? y + 8 : y + m.radius + 24, show(row.total[2]), best ? `m-strong gt-text-${r}` : 'm-note', {anchor: m.wide ? 'start' : 'middle', size: best ? 24 : 19, value: `total-${r}-2`}]); }
        }
      });
      nodes.push([m.along[0], m.mid, 'start', -1]);
      for (const [u, v, word, r] of nodes) { const [x, y] = at(u, v); pen.circle(x, y, m.radius, `gt-node${r < 0 ? '' : ` is-kept is-${r}`}`); pen.text(x, y + (word.length > 1 ? 5 : 7), word, r < 0 ? 'm-note m-strong' : 'm-strong', {size: word.length > 1 ? 14 : 20}); }
      notes.forEach(note => pen.text(...note));
      const mode = step === 0 ? '' : step < 3 ? 'greedy: one candidate' : 'beam: two candidates'; if (m.wide) { if (mode) pen.text(14, 26, mode, 'm-strong', {anchor: 'start', size: 17}); pen.text(14, 304, 'thickness: probability so far', 'm-note', {anchor: 'start', size: 15}); if (mode) pen.text(m.along[1] + 98, 38, 'other words', 'm-note', {anchor: 'start', size: 15}); }
      else { if (mode) pen.text(165, 17, mode, 'm-strong', {size: 15}); pen.text(165, 438, 'thickness: probability so far', 'm-note', {size: 13.5}); }
    }
  };
});
