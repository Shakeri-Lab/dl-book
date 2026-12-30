// Sinusoidal position: four clock hands of different speed mark every place in a text.
//
// Each hand is one sine and cosine pair of the chapter's width-8 code: straight up at place 0,
// turning clockwise by a fixed angle per place. The tracked object is the set of hands at the
// current place. All angles are computed from the data-* attributes.
window.BookScene('clock-hands-excerpt', ({numbers, span, clamp01, num}) => {
  const [width] = numbers('width'), [base] = numbers('base'), [again] = numbers('repeat'), [shift] = numbers('shift'), [from] = numbers('from'), many = width / 2, speed = Array.from({length: many}, (_, j) => base ** (-2 * j / width)), degrees = (i, j) => i * speed[j] * 180 / Math.PI, per = ['57°', '5.7°', '0.57°', '0.057°'];
  const steps = [
    {name: 'Predict', caption: 'Attention reads all words at once. How can each place get its own mark?'},
    {name: 'One hand', caption: 'Give each place a clock hand. Every step turns it by the same angle.'},
    {name: 'Repeat', caption: `After ${again} steps the hand is almost back. Places 0 and ${again} look alike.`},
    {name: 'Slower hands', caption: `Add three slower hands. They tell place ${again} from place 0.`},
    {name: 'Distance', caption: `Move on by ${shift} places, and each hand turns by the same angle, from anywhere.`},
    {name: 'Takeaway', caption: 'The hands together mark every place, and equal distances are equal turns.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 306], font: 16, at: [[92, 176], [268, 176], [444, 176], [620, 176]], r: 68, title: [356, 34], names: 98, alone: [356, 176]},
      narrow: {viewBox: [330, 420], font: 13.5, at: [[84, 136], [246, 136], [84, 314], [246, 314]], r: 56, title: [165, 28], names: 80, alone: [165, 220]}
    },
    lit: {'ch-turning': [1, 2, 4], 'ch-slowing': [3]},
    state(step, f) {
      // pos: the current place; ghost: the place the dashed hands remember.
      if (step === 4) { const second = f >= 0.5, t = second ? span(f, 0.58, 0.85) : span(f, 0.08, 0.35), a = second ? again : from; return {pos: a + shift * t, ghost: a, hands: many, arc: 1, places: 0}; }
      return {pos: step === 0 ? 0 : step === 1 ? 6 * clamp01((f - 0.05) / 0.75) : step === 2 ? 6 + (again - 6) * span(f, 0.05, 0.75) : step === 3 ? again : again + shift, ghost: step === 2 || step === 3 ? 0 : -1, hands: step === 0 ? 0 : step < 3 ? 1 : step === 3 ? 1 + (many - 1) * span(f, 0.05, 0.6) : many, arc: 0, places: step === 0 ? 1 : 0};
    },
    dial: {value: s => s.pos, set: (s, pos) => ({pos, ghost: -1, hands: many, arc: 0, places: 0}), text: pos => `place ${Math.round(pos)}`},
    publish: s => ({pos: s.pos, hands: Math.floor(s.hands + 1e-9), turns: JSON.stringify(speed.map((_, j) => degrees(s.pos, j) % 360))}),
    label: s => s.places ? 'A row of places in a text, each waiting for a mark.' : `Place ${Math.round(s.pos)} on ${Math.round(s.hands)} clock ${Math.round(s.hands) === 1 ? 'face' : 'faces'}. The first hand stands at ${Math.round(degrees(s.pos, 0) % 360)} degrees.`,
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [tx, ty] = m.title;
      if (s.places) { const n = wide ? 6 : 5, w = wide ? 78 : 50, gap = 14, x0 = (m.viewBox[0] - n * w - (n - 1) * gap) / 2, y = wide ? 104 : 130; for (let i = 0; i < n; i++) { const x = x0 + i * (w + gap), last = i === n - 1; pen.rect(x, y, w, 52, last ? 'ch-place is-last' : 'ch-place', {rx: 6}); pen.text(x + w / 2, y + 33, last ? '…' : 'word', last ? 'm-note' : 'm-input m-strong', {size: wide ? 17 : 14}); if (!last) { pen.text(x + w / 2, y - 14, `place ${i}`, 'm-note', {size: wide ? 15 : 13.2}); pen.text(x + w / 2, y + 88, '?', 'm-strong', {size: 28}); } } return; }
      const whole = Math.round(s.pos); pen.text(tx, ty, `place ${whole}`, 'm-strong', {size: wide ? 25 : 21, value: 'place'});
      const hand = (cx, cy, r, turn, cls, id) => pen.line(cx, cy, num(cx + r * Math.sin(turn)), num(cy - r * Math.cos(turn)), cls, {'data-mark': id});
      m.at.forEach((spot, j) => {
        // The first hand stands in the middle until the others join it.
        const aside = j ? 1 : clamp01(2 * (s.hands - 1)), [cx, cy] = spot.map((v, k) => m.alone[k] + (v - m.alone[k]) * aside);
        const seen = clamp01(s.hands - j); if (!seen) return; const turn = s.pos * speed[j], r = m.r; pen.circle(cx, cy, r, 'ch-face', {opacity: seen}); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; pen.line(num(cx + (r - 7) * Math.sin(a)), num(cy - (r - 7) * Math.cos(a)), num(cx + (r - 1) * Math.sin(a)), num(cy - (r - 1) * Math.cos(a)), 'ch-tick', {opacity: seen}); }
        if (s.arc) { const a0 = s.ghost * speed[j], a1 = turn, n = 30, inner = r * 0.56, pts = Array.from({length: n + 1}, (_, k) => { const a = a0 + (a1 - a0) * k / n; return `${num(cx + inner * Math.sin(a))} ${num(cy - inner * Math.cos(a))}`; }); if (a1 > a0) { pen.path(`M${cx} ${cy}L${pts.join('L')}Z`, 'ch-wedge', {'data-mark': `wedge-${j}`}); } }
        if (s.ghost >= 0 && seen === 1) hand(cx, cy, r - 10, s.ghost * speed[j], 'ch-hand is-ghost', `ghost-${j}`); if (seen === 1) hand(cx, cy, r - 10, turn, 'ch-hand', `hand-${j}`); pen.circle(cx, cy, 5, 'ch-hub', {opacity: seen});
        const y = cy + m.names; pen.text(cx, y, s.arc && s.pos >= s.ghost + shift - 1e-9 ? `turned ${num(Number((shift * speed[j] * 180 / Math.PI).toPrecision(j ? 2 : 3)))}°` : `${per[j]} per step`, s.arc ? 'm-strong m-param' : 'm-note', {size: m.font, opacity: seen, value: `turn-${j}`});
        if (step === 3 && s.ghost === 0 && s.hands === many) pen.text(cx, y + (wide ? 22 : 18), ['alike', 'different', 'a little', 'barely'][j], `m-strong ${j === 0 ? 'm-loss' : 'm-pred'}`, {size: m.font, value: `verdict-${j}`});
      });
      if (s.arc) pen.text(tx + (wide ? 96 : 0), ty + (wide ? 0 : 20), `from place ${s.ghost}`, 'm-note', {anchor: wide ? 'start' : 'middle', size: m.font, value: 'from'}); else if (s.ghost === 0) pen.text(tx + (wide ? 96 : 0), ty + (wide ? 0 : 20), 'dashed: place 0', 'm-note', {anchor: wide ? 'start' : 'middle', size: m.font});
    }
  };
});
