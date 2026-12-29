// Contrastive training on one circle: given pairs are pulled together, all others pushed apart.
//
// Three pictures and three captions are directions, drawn as marks on a circle. They move by
// gradient steps on the chapter's symmetric loss, first with the right pairs, then with mixed-up
// ones. The tracked object is picture A. The starting angles are made up; the motion is computed.
window.BookScene('pair-pull-excerpt', ({numbers, span, num}) => {
  const turn = Math.PI / 180, start = [numbers('pictures').map(v => v * turn), numbers('captions').map(v => v * turn)], [tau] = numbers('temperature'), [rate] = numbers('rate'), [count] = numbers('steps'), mixed = numbers('mixed'), right = start[0].map((_, i) => i), many = right.length;
  const softmax = list => { const top = Math.max(...list), e = list.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); };
  // One gradient step. mate[i] is the caption given to picture i.
  const move = ([p, c], mate) => { const rows = p.map(x => softmax(c.map(y => Math.cos(x - y) / tau))), cols = c.map(y => softmax(p.map(x => Math.cos(x - y) / tau))), gp = p.map(() => 0), gc = c.map(() => 0); for (let i = 0; i < many; i++) for (let j = 0; j < many; j++) { const hit = mate[i] === j ? 1 : 0, force = (rows[i][j] + cols[j][i] - 2 * hit) / (2 * many * tau) * -Math.sin(p[i] - c[j]); gp[i] += force; gc[j] -= force; } return [p.map((x, i) => x - rate * gp[i]), c.map((y, j) => y - rate * gc[j])]; };
  const run = mate => { const path = [start]; for (let k = 0; k < count; k++) path.push(move(path[k], mate)); return path; }, runs = [run(right), run(mixed)];
  const place = (path, k) => { const n = Math.min(count - 1, Math.floor(k)), r = k - n; return path[n].map((list, side) => list.map((v, i) => v + (path[n + 1][side][i] - v) * r)); };
  const nearest = ([p, c], i) => { const s = c.map(y => Math.cos(p[i] - y)); return s.indexOf(Math.max(...s)); }, hits = marks => right.filter(i => nearest(marks, i) === i).length, big = 'ABC', small = 'abc', wrong = nearest(start, 0), fixed = v => v.toFixed(2).replace('-', '−');
  const steps = [
    {name: 'Predict', caption: 'Pictures and captions become points on one circle. How can matching ones meet?'},
    {name: 'Compare', caption: `Compare picture A with every caption. A wrong one, ${small[wrong]}, is the closest.`},
    {name: 'Pull and push', caption: `Training pulls A and its own caption a together, and pushes ${small[wrong]} away.`},
    {name: 'Train', caption: 'Repeat this for all three pairs. The matching ones meet.'},
    {name: 'Mixed-up pairs', caption: 'Start again with the pairs mixed up. Now the wrong ones meet.'},
    {name: 'Takeaway', caption: 'What we pair is what we teach. Training never checks the meaning.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 350], font: 16, center: [214, 176], R: 128, off: 17, r: 15, side: [430, 62], two: [[184, 178], [529, 178]], R2: 104},
      narrow: {viewBox: [330, 400], font: 13.5, center: [165, 140], R: 100, off: 15, r: 13, side: [30, 288], two: [[84, 118], [246, 118]], R2: 58}
    },
    lit: {'pp-comparing': [1], 'pp-pulling': [2, 3, 4]},
    state: (step, f) => ({which: step === 4 || step === 5 ? 1 : 0, k: step < 3 ? 0 : step === 5 ? count : count * span(f, 0.12, 0.85) ** 2.2, rays: step === 1 ? span(f, 0.05, 0.5) : step === 2 ? 1 : 0, pull: step === 2 ? span(f, 0.1, 0.5) : 0, both: step === 5 ? 1 : 0}),
    publish: s => ({hits: hits(place(runs[s.which], s.k)), k: s.k, angles: JSON.stringify(place(runs[s.which], s.k))}),
    label: s => s.both ? 'Two circles. With the right pairs, every picture sits beside its own caption. With mixed-up pairs, every picture sits beside a wrong one.' : `Three pictures and three captions on a circle, ${s.which ? 'trained with mixed-up pairs' : 'trained with the right pairs'}. ${hits(place(runs[s.which], s.k))} of 3 pictures are closest to their own caption.`,
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600;
      const circle = (marks, [cx, cy], R, name) => {
        const at = (angle, r) => [cx + r * Math.cos(angle), cy - r * Math.sin(angle)]; pen.circle(cx, cy, R, 'pp-circle');
        if (s.rays > 0) marks[1].forEach((angle, j) => { const a = at(marks[0][0], R + m.off), b = at(angle, R - m.off); pen.line(a[0], a[1], a[0] + (b[0] - a[0]) * s.rays, a[1] + (b[1] - a[1]) * s.rays, `pp-ray${j === wrong ? ' is-near' : ''}`, {opacity: step === 2 ? 0.25 : 1}); });
        // The first moves of picture A, its caption, and the wrong caption, taken from the run itself.
        if (s.pull > 0) { const later = place(runs[0], 4); [[0, 0, 'is-pull'], [1, 0, 'is-pull'], [1, wrong, 'is-push']].forEach(([side, i, cls]) => { const from = marks[side][i], way = Math.sign(later[side][i] - from), r = side ? R - m.off : R + m.off, lead = (m.r + 4) / r, reach = 0.5 * s.pull, points = []; for (let t = 0; t <= 12; t++) points.push(at(from + way * (lead + reach * t / 12), r)); pen.path('M' + points.map(p => p.map(num).join(' ')).join('L'), `pp-move ${cls}`); const [e, g] = [points[12], at(from + way * (lead + reach + 0.12), r)]; pen.arrow(e[0], e[1], g[0], g[1], `pp-tip ${cls}`, {head: 16, 'data-mark': `move-${side ? small[i] : big[i]}`}); }); }
        marks.forEach((list, side) => list.forEach((angle, i) => { const [x, y] = at(angle, side ? R - m.off : R + m.off), r = name ? m.r - (wide ? 1 : 2) : m.r, text = side ? small[i] : big[i]; if (side) pen.circle(x, y, r, `pp-mark is-${i}`, {'data-mark': `${name}${text}`}); else pen.rect(x - r, y - r, 2 * r, 2 * r, `pp-mark is-${i}`, {rx: 4, 'data-mark': `${name}${text}`}); pen.text(x, y + (side ? 5 : 6), text, 'pp-letter m-strong', {size: wide ? 18 : 15}); }));
      };
      if (s.both) { runs.forEach((path, w) => { const [cx, cy] = m.two[w]; circle(path[count], [cx, cy], m.R2, w ? 'mixed-' : 'right-'); const y = wide ? cy : cy + 128; pen.text(cx, y - 4, w ? 'mixed-up pairs' : 'right pairs', 'm-strong', {size: wide ? 16 : 14.5}); pen.text(cx, y + 22, `${hits(path[count])} of 3`, `m-strong ${w ? 'm-loss' : 'm-pred'}`, {size: wide ? 22 : 21, value: w ? 'hits-mixed' : 'hits-right'}); }); pen.text(wide ? 356 : 165, wide ? 340 : 302, 'pictures closest to their own caption', 'm-note', {size: wide ? 15 : 13.5}); return; }
      const marks = place(runs[s.which], s.k); circle(marks, m.center, m.R, '');
      const [x, y] = m.side, line = wide ? 30 : 24; pen.rect(x, y - 13, 18, 18, 'pp-key', {rx: 3}); pen.text(x + 28, y + 2, 'picture', 'm-strong', {anchor: 'start'}); const cx = wide ? x + 124 : x + 116; pen.circle(cx, y - 4, 9.5, 'pp-key'); pen.text(cx + 19, y + 2, 'caption', 'm-strong', {anchor: 'start'});
      if (step === 1 || step === 2) marks[1].forEach((angle, j) => { const yy = y + line * (j + 1.7); pen.text(x, yy, `A and ${small[j]}`, j === wrong ? 'm-strong' : 'm-note', {anchor: 'start', size: m.font + 1}); if (s.rays === 1) { pen.text(x + (wide ? 134 : 124), yy, fixed(Math.cos(marks[0][0] - angle)), j === wrong ? 'm-strong' : 'm-note', {anchor: 'end', size: m.font + 1, value: `score-${j}`}); if (j === wrong) pen.text(x + (wide ? 150 : 140), yy, 'closest', 'm-strong m-loss', {anchor: 'start'}); if (j === 0) pen.text(x + (wide ? 150 : 140), yy, 'its own', 'm-note', {anchor: 'start'}); } });
      else pen.text(x, y + line * 1.7, step === 0 ? 'same letter, same pair' : `pairs given: ${right.map(i => `${big[i]}${small[s.which ? mixed[i] : i]}`).join(', ')}`, s.which ? 'm-strong m-loss' : 'm-note', {anchor: 'start', size: m.font + (wide ? 0.5 : 0)});
      if (step === 0 || step >= 3) { const yy = y + line * (wide ? 3.6 : 3.2); pen.text(x, yy, wide ? 'closest to its own caption' : 'closest to its own caption:', 'm-note', {anchor: 'start'}); pen.text(wide ? x : x + 190, wide ? yy + 38 : yy + 2, `${hits(marks)} of 3`, 'm-strong', {anchor: 'start', size: wide ? 30 : 19, value: 'hits'}); }
    }
  };
});
