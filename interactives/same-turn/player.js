// Rotary positions: a place turns the query or the key, and their score sees only the difference.
//
// Two words stand in a row of places, and their arrows stand in a circle. The tracked object is the
// wedge between the two arrows. The directions of the arrows and the speed of 20 degrees for each
// place are made up; the score is the dot product of the two turned arrows of length 1.
window.BookScene('same-turn-excerpt', ({root, numbers, span, num}) => {
  const [ask, answer] = root.dataset.words.split(' '), [qa, ka] = numbers('angles'), [speed] = numbers('speed'), [start, gap] = numbers('places'), [both, one] = numbers('moves'), [many] = numbers('row'), rad = a => a * Math.PI / 180, quote = w => `“${w}”`;
  const between = d => ka - qa + d * speed, score = d => Math.cos(rad(between(d))), show = v => v.toFixed(2).replace('-', '−'), deg = v => `${Math.round(v)}°`;
  const steps = [
    {name: 'Predict', caption: `${quote(answer)} stands ${gap} places after ${quote(ask)}. Should their score depend on where they stand?`},
    {name: 'Turn', caption: `Turn each arrow by its place: ${deg(speed)} for every step along the row.`},
    {name: 'Score', caption: `The score comes from the angle between the arrows: ${deg(between(gap))} gives ${show(score(gap))}.`},
    {name: 'Move both', caption: `Move both words on by ${both}. Both arrows turn alike, and the score stays the same.`},
    {name: 'Move one', caption: `Move only ${quote(answer)} on by ${one}. The angle grows, and the score falls to ${show(score(gap + one))}.`},
    {name: 'Takeaway', caption: 'Places turn the arrows. The score feels only the distance between the words.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, row: [12, 38, 49, 30], center: [190, 222], radius: 98, notes: [400, 152, 32], bar: [400, 268, 290, 24]},
      narrow: {viewBox: [330, 440], font: 13.5, row: [4, 36, 23, 26], center: [165, 206], radius: 90, notes: [10, 326, 24], bar: [10, 411, 250, 20]}
    },
    lit: {'st-turning': [1], 'st-distance': [3, 4, 5]},
    state: (step, f) => ({at: step < 3 ? start : step === 3 ? start + both * span(f, 0.1, 0.7) : start + both, gap: step < 4 ? gap : step === 4 ? gap + one * span(f, 0.1, 0.6) : gap + one * (1 - span(f, 0.05, 0.4)), turned: step === 0 ? 0 : step === 1 ? span(f, 0.15, 0.75) : 1, scored: step < 2 ? 0 : 1, ghost: step === 1 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.at, set: (s, at) => ({at: Math.round(at), gap, turned: 1, scored: 1, ghost: 0, asked: false}), text: v => `places ${Math.round(v)} and ${Math.round(v) + gap}`},
    publish: s => ({at: s.at, gap: s.gap, score: score(s.gap)}),
    label: s => `${quote(ask)} at place ${num(s.at)} and ${quote(answer)} at place ${num(s.at + s.gap)}.` + (s.scored ? ` The angle between their arrows is ${deg(between(s.gap))} and the score is ${show(score(s.gap))}.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [x0, y0, w, h] = m.row, [cx, cy] = m.center, r = m.radius, first = s.at, last = s.at + s.gap, Q = qa + s.turned * first * speed, K = ka + s.turned * last * speed, tip = (a, l) => [cx + l * Math.cos(rad(a)), cy - l * Math.sin(rad(a))], still = Number.isInteger(num(first) * 1) && Number.isInteger(num(last) * 1);
      for (let p = 0; p < many; p++) { pen.rect(x0 + p * w + 1, y0, w - 2, h, 'st-place', {rx: 4}); pen.text(x0 + (p + 0.5) * w, y0 + h / 2 + 5, String(p), 'm-note', {size: wide ? 15 : 13.2}); }
      [[first, ask, 'is-q', 'm-param'], [last, answer, 'is-k', 'm-input']].forEach(([p, word, cls, tone], i) => { pen.rect(x0 + p * w + 1, y0, w - 2, h, `st-word ${cls}`, {rx: 4, 'data-mark': `word-${i}`}); pen.text(Math.max(20, Math.min(m.viewBox[0] - 20, x0 + (p + 0.5) * w)), y0 - 9, word, `${tone} m-strong`, {size: m.font, value: `name-${i}`}); });
      const a = x0 + (first + 0.5) * w, b = x0 + (last + 0.5) * w, low = y0 + h + 8; pen.path(`M${num(a)} ${y0 + h + 2}V${low + 4}H${num(b)}V${y0 + h + 2}`, 'st-bracket'); if (still) pen.text((a + b) / 2, low + (wide ? 22 : 20), `${Math.round(s.gap)} apart`, 'm-strong', {size: m.font, value: 'apart'});
      pen.circle(cx, cy, r, 'st-dial');
      if (s.scored) { const sweep = K - Q, [sx, sy] = tip(Q, r * 0.44), [ex, ey] = tip(K, r * 0.44); pen.path(`M${cx} ${cy}L${num(sx)} ${num(sy)}A${num(r * 0.44)} ${num(r * 0.44)} 0 ${sweep > 180 ? 1 : 0} 0 ${num(ex)} ${num(ey)}Z`, 'st-wedge', {'data-mark': 'wedge'}); }
      // While the arrows turn, dashed lines keep the directions they came from.
      if (s.ghost) for (const [from, now, cls, l] of [[qa, Q, 'is-q', 0.5], [ka, K, 'is-k', 0.68]]) { pen.line(cx, cy, ...tip(from, r - 4), `st-ghost ${cls}`); const [sx, sy] = tip(from, r * l), [ex, ey] = tip(now, r * l); if (now - from > 1) pen.path(`M${num(sx)} ${num(sy)}A${num(r * l)} ${num(r * l)} 0 0 0 ${num(ex)} ${num(ey)}`, `st-arc ${cls}`); }
      [[Q, 'is-q', 'query'], [K, 'is-k', 'key']].forEach(([angle, cls, id]) => { const [x, y] = tip(angle, r - 2); pen.arrow(cx, cy, x, y, `st-arrow ${cls}`, {head: wide ? 17 : 15, 'data-mark': id, 'data-angle': num(angle)}); }); pen.circle(cx, cy, 5, 'st-hub');
      if (s.asked) return;
      const [nx, ny, line] = m.notes, col = wide ? 200 : 168, note = (i, name, value, cls, id) => { const y = ny + i * line; pen.text(nx, y, name, cls, {anchor: 'start', size: wide ? 17 : 14.5}); pen.text(nx + col, y, value, `${cls} m-strong`, {anchor: 'start', size: wide ? 19 : 15.5, value: id}); };
      note(0, `${ask} turned by`, deg(s.turned * first * speed), 'm-param', 'turn-q'); note(1, `${answer} turned by`, deg(s.turned * last * speed), 'm-input', 'turn-k');
      if (s.scored) { note(2, 'angle between', deg(between(s.gap)), 'm-strong', 'between'); const [bx, by, long, tall] = m.bar, v = score(s.gap); pen.text(bx, by - 9 + (wide ? 0 : 1), 'score', 'm-pred m-strong', {anchor: 'start', size: wide ? 17 : 14.5}); pen.rect(bx, by, long, tall, 'st-track', {rx: 3}); pen.rect(bx, by, long * Math.max(0, v), tall, 'st-score', {rx: 3, 'data-mark': 'score'}); pen.text(bx + long * Math.max(0, v) + 10, by + tall / 2 + 7, show(v), 'm-pred m-strong', {anchor: 'start', size: wide ? 21 : 17, value: 'score'}); }
    }
  };
});
