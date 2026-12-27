// A dot product is large when two vectors point the same way, or when one of them is long.
//
// The tracked object is the shadow of x on the line of the template w. The panel's data-*
// attributes hold made-up lengths and angles; every shadow and score is computed here.
window.BookScene('template-score-excerpt', ({numbers, span}) => {
  const [w] = numbers('templateNorm'), [short] = numbers('inputNorm'), [near, right, wide_] = numbers('angles'), [long, longAngle] = numbers('longInput');
  const rad = a => a * Math.PI / 180, shadow = (x, a) => a === 90 ? 0 : x * Math.cos(rad(a)), score = (x, a) => w * shadow(x, a), show = v => v.toFixed(1).replace('-', '−').replace('−0.0', '0.0');
  const tried = [[short, near], [short, right], [short, wide_], [long, longAngle]];
  const steps = [
    {name: 'Predict', caption: 'A dot product scores how well input x matches template w. What makes it big?'},
    {name: 'Good match', caption: `They point almost the same way. The shadow of x is long: score ${show(score(...tried[0]))}.`},
    {name: 'Right angle', caption: 'At a right angle x casts no shadow on w. The score is 0.'},
    {name: 'Opposite', caption: `Beyond that, the shadow falls behind w. The score is negative: ${show(score(...tried[2]))}.`},
    {name: 'Longer input', caption: `A longer x with a worse match scores ${show(score(...tried[3]))}, more than the good match.`},
    {name: 'Takeaway', caption: 'A high score can mean a good match, a long vector, or both.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 320], font: 15, origin: [232, 262], unit: 56, table: [486, 76, 42]},
      narrow: {viewBox: [330, 414], font: 13.5, origin: [164, 200], unit: 39, table: [14, 276, 28]}
    },
    lit: {'ts-turn': [2, 3], 'ts-grow': [4]},
    state: (step, f) => {
      const t = span(f, 0.1, 0.7), angle = step < 2 ? near : step === 2 ? near + (right - near) * t : step === 3 ? right + (wide_ - right) * t : step === 4 ? wide_ + (longAngle - wide_) * span(f, 0.05, 0.4) : longAngle;
      return {angle, size: step < 4 ? short : step === 4 ? short + (long - short) * span(f, 0.45, 0.8) : long, shade: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.6) : 1, rows: step === 0 ? 0 : step === 5 ? 4 : step - 1 + (f >= 0.8 ? 1 : 0), mine: false};
    },
    dial: {value: s => s.angle, set: (s, angle) => ({...s, angle, shade: 1, mine: true}), text: angle => `${Math.round(angle)}°`},
    publish: s => ({angle: s.angle, size: s.size, score: score(s.size, s.angle)}),
    label: s => `Input x of length ${show(s.size)} at ${Math.round(s.angle)} degrees from the template w.` + (s.shade ? ` The score is ${show(score(s.size, s.angle))}.` : ''),
    picture(s, m, pen, step) {
      const [ox, oy] = m.origin, u = m.unit, wide = m.viewBox[0] > 600, tip = [ox + s.size * Math.cos(rad(s.angle)) * u, oy - s.size * Math.sin(rad(s.angle)) * u], foot = ox + shadow(s.size, s.angle) * u;
      const reach = wide ? 216 : 154;
      pen.line(ox - reach, oy, ox + reach, oy, 'ts-line');
      if (s.shade) { pen.line(ox, oy, ox + (foot - ox) * s.shade, oy, `ts-shadow${foot < ox ? ' is-negative' : ''}`, {'data-mark': 'shadow'}); pen.line(...tip, tip[0] + (foot - tip[0]) * s.shade, tip[1] + (oy - tip[1]) * s.shade, 'ts-drop'); }
      pen.arrow(ox, oy, ox + w * u, oy, 'ts-w', {head: 14}); pen.text(ox + 14, oy + 28, 'w', 'm-param m-strong', {size: 19});
      const r = 30, a = rad(s.angle); pen.path(`M${ox + r} ${oy}A${r} ${r} 0 0 0 ${(ox + r * Math.cos(a)).toFixed(1)} ${(oy - r * Math.sin(a)).toFixed(1)}`, 'ts-angle');
      // A narrow angle has no room between the arrows, so its label sits just above x.
      const place = s.angle < 45 ? a + 0.44 : a / 2, away = s.angle < 45 ? 42 : r + 18;
      pen.text(ox + away * Math.cos(place) + 4, oy - away * Math.sin(place) + 4, `${Math.round(s.angle)}°`, 'm-note', {value: 'angle'});
      pen.arrow(ox, oy, ...tip, 'ts-x', {head: 14, 'data-mark': 'x'}); pen.text(tip[0] + 14 * Math.cos(a), tip[1] - 12 * Math.sin(a) + 2, 'x', 'm-input m-strong', {size: 19});
      if (s.shade === 1 && Math.abs(foot - ox) > 30) pen.text(foot + (foot < ox ? -8 : 8), oy + 26, 'shadow', foot < ox ? 'ts-negative m-strong' : 'm-pred m-strong', {anchor: foot < ox ? 'end' : 'start'});
      const [tx, ty, gap] = m.table, columns = wide ? [tx, tx + 108, tx + 208] : [tx + 10, tx + 150, tx + 296];
      const put = (x, y, text, cls, i, value) => pen.text(x, y, text, cls, {anchor: i === 0 ? 'start' : i === 1 ? 'middle' : 'end', value});
      if (s.mine || s.rows || step) { put(columns[0], ty - gap + 6, 'angle', 'm-strong', 0); put(columns[1], ty - gap + 6, 'length of x', 'm-input m-strong', 1); put(columns[2], ty - gap + 6, 'score', 'm-pred m-strong', 2); }
      tried.slice(0, s.rows).forEach(([size, angle], i) => {
        const y = ty + i * gap, now = !s.mine && i === s.rows - 1 && step < 5 || step === 5 && (i === 0 || i === 3) && !s.mine;
        put(columns[0], y, `${angle}°`, now ? 'm-strong' : '', 0); put(columns[1], y, String(size), now ? 'm-strong' : '', 1); put(columns[2], y, show(score(size, angle)), score(size, angle) < 0 ? 'ts-negative m-strong' : now ? 'm-pred m-strong' : '', 2, `score-${i}`);
        pen.line(columns[0], y + (wide ? 12 : 8), columns[2], y + (wide ? 12 : 8), 'ts-rule');
      });
      if (s.mine) { const y = ty + s.rows * gap; put(columns[0], y, `yours, ${Math.round(s.angle)}°`, 'm-strong', 0); put(columns[1] + (wide ? 16 : 0), y, String(Number(s.size.toFixed(1))), 'm-strong', 1); put(columns[2], y, show(score(s.size, s.angle)), 'm-strong', 2, 'mine'); }
    }
  };
});
