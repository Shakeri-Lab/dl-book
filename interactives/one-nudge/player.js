// The delta rule: a memory of two numbers steps toward the line of right answers.
//
// The plane holds all memories. The tracked object is the memory, a point. Each pair of a key and a
// wanted answer is a line: every memory on it answers right. A gradient step goes straight toward
// the line. The pairs and the start are made up; the steps follow the interlude's recurrence.
window.BookScene('one-nudge-excerpt', ({numbers, span, clamp01, num}) => {
  const start = numbers('start'), wants = numbers('wants'), [first, usual] = numbers('keys'), [rate] = numbers('rate'), [rounds] = numbers('steps'), rad = a => a * Math.PI / 180, key = a => [Math.cos(rad(a)), Math.sin(rad(a))], dot = (a, b) => a[0] * b[0] + a[1] * b[1], show = v => { const t = v.toFixed(2); return (Number(t) === 0 ? '0.00' : t).replace('-', '−'); };
  const walk = turn => { const K = [key(first), key(first - turn)], path = [start]; for (let t = 0; t < rounds; t++) { const h = path[t], k = K[t % 2], miss = wants[t % 2] - dot(k, h); path.push([h[0] + rate * miss * k[0], h[1] + rate * miss * k[1]]); } return {K, path}; };
  const steps = [
    {name: 'Predict', caption: `A memory of two numbers should answer ${wants[0]} for this key. Where must it move?`},
    {name: 'Line', caption: `All memories that answer ${wants[0]} for this key lie on one line.`},
    {name: 'Step', caption: 'A gradient step goes straight toward the line, here half of the way.'},
    {name: 'Next pair', caption: 'The next pair has its own line. Taking turns, the memory walks to where they cross.'},
    {name: 'Right angle', caption: 'With keys at right angles, a step for one leaves the answer for the other alone.'},
    {name: 'Takeaway', caption: 'Each step writes what was missing. Only keys that are similar feel the change.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 330], font: 16, center: [176, 176], unit: 104, half: [164, 150], notes: [392, 66, 118], long: 300},
      narrow: {viewBox: [330, 430], font: 13.5, center: [165, 158], unit: 92, half: [160, 148], notes: [8, 336, 50], long: 314}
    },
    lit: {'on-missing': [2, 3], 'on-overlap': [4]},
    state: (step, f) => ({turn: step < 4 ? usual : step === 4 ? usual + (90 - usual) * span(f, 0.04, 0.3) : 90, line: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.6) : 1, second: step < 3 ? 0 : step === 3 ? span(f, 0.03, 0.15) : 1, time: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.6) : step === 3 ? 1 + (rounds - 1) * clamp01((f - 0.18) / 0.72) : step === 4 ? (f < 0.34 ? 0 : 2 * clamp01((f - 0.38) / 0.45)) : rounds * clamp01((f - 0.03) / 0.6), asked: step === 0}),
    dial: {value: s => s.turn, set: (s, turn) => ({turn, line: 1, second: 1, time: rounds, asked: false}), text: a => `${Math.round(a)}° apart`},
    publish: s => { const {K, path} = walk(s.turn), t = Math.floor(s.time + 1e-9); return {turn: s.turn, steps: t, memory: path[t].map(v => v.toFixed(6)).join(' '), answers: K.map(k => dot(k, path[t]).toFixed(6)).join(' ')}; },
    label: s => { const {K, path} = walk(s.turn), t = Math.floor(s.time + 1e-9); return `After ${t} ${t === 1 ? 'step' : 'steps'} the memory answers ${show(dot(K[0], path[t]))} for the first key, which should give ${wants[0]}` + (s.second === 1 ? `, and ${show(dot(K[1], path[t]))} for the second, which should give ${wants[1]}.` : '.'); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [cx, cy] = m.center, [hw, hh] = m.half, u = m.unit, P = ([a, b]) => [cx + a * u, cy - b * u], {K, path} = walk(s.turn), done = Math.floor(s.time + 1e-9), part = s.time - done, now = part > 0 ? [0, 1].map(i => path[done][i] + (path[done + 1][i] - path[done][i]) * part) : path[done];
      pen.rect(cx - hw, cy - hh, 2 * hw, 2 * hh, 'on-plane', {rx: 4}); pen.line(cx - hw, cy, cx + hw, cy, 'on-axis'); pen.line(cx, cy - hh, cx, cy + hh, 'on-axis');
      // A line of right answers, cut to the plane; it grows from its point closest to the origin.
      const inside = ([x, y]) => Math.abs(x - cx) <= hw + 0.01 && Math.abs(y - cy) <= hh + 0.01, right = (i, grow) => { const k = K[i], d = [-k[1], k[0]], foot = [k[0] * wants[i], k[1] * wants[i]], reach = sign => { let far = 0; while (far < 4 && inside(P([foot[0] + sign * (far + 0.01) * d[0], foot[1] + sign * (far + 0.01) * d[1]]))) far += 0.01; return far * grow; }, a = P([foot[0] - reach(-1) * d[0], foot[1] - reach(-1) * d[1]]), b = P([foot[0] + reach(1) * d[0], foot[1] + reach(1) * d[1]]); pen.line(...a, ...b, `on-line is-${i}`, {'data-mark': `line-${i}`}); };
      // Both keys start in the free corner, where no step ever passes.
      const from = P([-1.34, 0.3]), arrow = (i, opacity) => { const tip = [from[0] + K[i][0] * 0.42 * u, from[1] - K[i][1] * 0.42 * u]; pen.arrow(...from, ...tip, `on-key is-${i}`, {head: 11, opacity, 'data-mark': `key-${i}`}); pen.text(i ? from[0] - 6 : tip[0] - 2, i ? from[1] + (wide ? 27 : 24) : tip[1] - 8, `key ${i + 1}`, `${i ? 'm-target' : 'm-input'} m-strong on-halo`, {anchor: i ? 'start' : 'middle', size: m.font, opacity}); };
      if (s.line > 0) right(0, s.line); if (s.second > 0) right(1, s.second); arrow(0, 1); if (s.second > 0) arrow(1, s.second);
      for (let t = 0; t < Math.min(rounds, Math.ceil(s.time - 1e-9)); t++) { const a = P(path[t]), b = P(t < done ? path[t + 1] : now); pen.line(...a, ...b, `on-step is-${t % 2}`, {'data-mark': `step-${t}`}); pen.circle(...a, wide ? 4.5 : 4, 'on-old'); }
      const spot = P(now); pen.circle(...spot, wide ? 9 : 8, 'on-memory', {'data-mark': 'memory'}); if (s.time === 0) pen.text(spot[0] + (wide ? 15 : 13), spot[1] + 5, 'memory', 'm-param m-strong on-halo', {anchor: 'start', size: m.font}); if (s.asked) pen.text(...P([0.75, -0.75]), '?', 'm-strong', {size: 34});
      // What the memory answers, beside what it should answer.
      const [nx, ny, pitch] = m.notes, high = 1.3, low = -1.1, L = v => nx + (Math.max(low, Math.min(high, v)) - low) / (high - low) * m.long; [0, 1].forEach(i => { if (i && s.second < 1) return; const y = ny + i * pitch, v = dot(K[i], now), tone = i ? 'm-target' : 'm-input'; pen.text(nx, y - (wide ? 16 : 12), wide ? `answer for key ${i + 1}` : `answer for key ${i + 1}, wanted ${show(wants[i])}`, `${tone} m-strong`, {anchor: 'start', size: wide ? 17 : 14.5}); pen.text(nx + m.long, y - (wide ? 16 : 12), show(v), 'm-strong', {anchor: 'end', size: wide ? 20 : 17, value: `answer-${i}`}); pen.rect(nx, y, m.long, wide ? 22 : 16, 'on-track', {rx: 3}); pen.rect(Math.min(L(0), L(v)), y, Math.abs(L(v) - L(0)), wide ? 22 : 16, `on-bar is-${i}`, {'data-mark': `bar-${i}`}); pen.line(L(wants[i]), y - 5, L(wants[i]), y + (wide ? 27 : 21), 'on-want'); if (wide) pen.text(L(wants[i]), y + 44, `wanted ${show(wants[i])}`, 'm-note', {size: m.font}); });
      if (s.time > 0) pen.text(wide ? nx : cx - hw + 8, wide ? 322 : cy + hh - 10, `${done} ${done === 1 ? 'step' : 'steps'}`, 'm-param m-strong on-halo', {anchor: 'start', size: wide ? 18 : 15, value: 'steps'});
    }
  };
});
