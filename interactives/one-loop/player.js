// A recurrent network: one small network reads word after word, and its state goes back in.
//
// First one cell with a loop, then the same passes drawn side by side as a chain. The tracked
// object is the state, three numbers as small bars. The words' numbers and the 21 weights are made
// up; every state is computed with the chapter's recurrence.
window.BookScene('one-loop-excerpt', ({root, numbers, span, clamp01, ease, num}) => {
  const words = root.dataset.words.split(' '), other = root.dataset.other, code = JSON.parse(root.dataset.codes), square = name => { const v = numbers(name); return [0, 1, 2].map(r => v.slice(3 * r, 3 * r + 3)); }, U = square('input'), W = square('state'), bias = numbers('bias'), [usual] = numbers('length'), weights = 21;
  const next = (h, w) => bias.map((b, i) => Math.tanh(b + U[i].reduce((sum, u, j) => sum + u * code[w][j], 0) + W[i].reduce((sum, u, j) => sum + u * h[j], 0))), run = list => { const out = [[0, 0, 0]]; for (const w of list) out.push(next(out[out.length - 1], w)); return out; }, states = run(words), changed = run([other, ...words.slice(1)]), shift = states.map((h, k) => Math.max(...h.map((v, i) => Math.abs(v - changed[k][i]))));
  const steps = [
    {name: 'Predict', caption: 'A sentence can have any length. How can one small network read it?'},
    {name: 'Read', caption: 'It reads the first word and writes three numbers, its state.'},
    {name: 'Loop', caption: 'Then the state goes back in with the next word. The weights stay the same.'},
    {name: 'Unroll', caption: 'Draw the passes side by side: a chain of copies, one for every word.'},
    {name: 'Remember', caption: 'Change the first word. Every later state changes, though less and less.'},
    {name: 'Takeaway', caption: 'One set of weights reads any length, and the state carries the past along.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 300], font: 16, from: 14, to: 699, cell: [54, 58], box: [34, 58], y: 170, words: 268, loop: 92, top: 112},
      narrow: {viewBox: [330, 300], font: 13.5, from: 4, to: 326, cell: [22, 50], box: [17, 50], y: 172, words: 262, loop: 70, top: 114}
    },
    lit: {'ol-loop': [2], 'ol-same': [3, 5]},
    state: (step, f) => ({n: usual, read: step === 0 ? 0 : step === 1 ? clamp01((f - 0.1) / 0.6) : step === 2 ? 1 + (usual - 1) * clamp01((f - 0.02) / 0.86) : usual, open: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.6) : 1, other: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.45) : 1, asked: step === 0}),
    dial: {value: s => s.n, set: (s, n) => ({n: Math.round(n), read: Math.round(n), open: 1, other: 0, asked: false}), text: n => `${Math.round(n)} ${Math.round(n) === 1 ? 'word' : 'words'}`},
    publish: s => ({count: s.n, read: Math.floor(s.read + 1e-9), last: JSON.stringify((s.other === 1 ? changed : states)[Math.floor(s.read + 1e-9)])}),
    label: s => `One cell with ${weights} weights has read ${Math.floor(s.read + 1e-9)} of ${s.n} words.` + (s.open === 1 ? ` Its passes are drawn as a chain of ${s.n} copies.` : '') + (s.other === 1 ? ` With another first word the states change by ${shift.slice(1, s.n + 1).map(v => v.toFixed(2)).join(', ')}.` : ''),
    picture(s, m, pen) {
      // The single cell is drawn larger than its copies in the chain.
      const wide = m.viewBox[0] > 600, space = wide ? 11 : 6, slots = Math.max(usual, s.n), pitch = (m.to - m.from) / slots, big = 1 - s.open, fit = Math.min(1, (pitch - 2 * space) / (m.cell[0] + m.box[0])), grow = fit + ((wide ? 1.35 : 2) - fit) * big, tall = 1 + 0.15 * big, cw = m.cell[0] * grow, ch = m.cell[1] * tall, bw = m.box[0] * grow, bh = m.box[1] * tall, group = cw + bw + space, place = k => m.from + (k + 0.5) * pitch, mid = (m.from + m.to) / 2, X = k => mid + (place(k) - mid) * s.open, y0 = m.y - ch / 2, done = Math.floor(s.read + 1e-9), part = s.read - done, list = s.other > 0.5 ? changed : states;
      const cell = x => { pen.rect(x - group / 2, y0, cw, ch, 'ol-cell', {rx: 6, 'data-mark': 'cell'}); pen.text(x - group / 2 + cw / 2, m.y + 7, 'f', 'ol-on m-strong', {size: Math.max(14, (wide ? 22 : 16) * Math.min(1, grow))}); };
      const state = (x, y, h, id, opacity = 1) => { pen.rect(x, y, bw, bh, 'ol-box', {rx: 4, opacity, 'data-mark': id}); const w = (bw - (wide ? 10 : 5)) / 3; h.forEach((v, i) => pen.rect(x + (wide ? 5 : 2.5) + i * w + 0.8, v > 0 ? y + bh / 2 - v * (bh / 2 - 4) : y + bh / 2, w - 1.6, Math.abs(v) * (bh / 2 - 4), v > 0 ? 'ol-up' : 'ol-down', {opacity, 'data-level': num(v)})); pen.line(x + 2, y + bh / 2, x + bw - 2, y + bh / 2, 'ol-zero', {opacity}); };
      const boxAt = x => x + group / 2 - bw;
      // The words stand where the copies will stand. The one being read rises into the cell.
      for (let k = 0; k < s.n; k++) { const word = k === 0 && s.other > 0.5 ? other : words[k], rise = s.open === 0 && k === done && part > 0 ? ease(part / 0.45) : 0, home = [place(k), m.words], goal = [mid - group / 2 + cw / 2, y0 + ch + (wide ? 20 : 17)], x = home[0] + (goal[0] - home[0]) * rise, y = home[1] + (goal[1] - home[1]) * rise, gone = s.open === 0 && k === done && part > 0.55 || s.open === 0 && k < done && !(k === done - 1 && part === 0); const tone = k === 0 && s.other > 0.5 ? 'm-loss m-strong' : gone ? 'm-note' : 'm-input m-strong', shiftX = s.open > 0 ? (X(k) - group / 2 + cw / 2 - x) * s.open : 0; pen.text(x + shiftX, y, word, tone, {size: wide ? 18 : 14.5, value: `word-${k}`, opacity: gone ? 0.55 : 1}); }
      if (s.open > 0) {
        for (let k = 0; k < s.n; k++) { const x = X(k), left = x - group / 2; if (s.open === 1) { pen.arrow(left + cw / 2, m.words - (wide ? 20 : 16), left + cw / 2, y0 + ch + 3, 'ol-in', {head: wide ? 9 : 7}); pen.arrow(left + cw, m.y, boxAt(x) - 1, m.y, 'ol-pass', {head: wide ? 7 : 5}); if (k + 1 < s.n) pen.arrow(boxAt(x) + bw, m.y, X(k + 1) - group / 2 - 1, m.y, 'ol-pass', {head: wide ? 9 : 6}); } cell(x); state(boxAt(x), m.y - bh / 2, list[k + 1], `state-${k + 1}`); }
      } else {
        const left = mid - group / 2, bx = boxAt(mid), arc = `M${num(bx + bw / 2)} ${num(m.y - bh / 2 - 2)}V${num(y0 - m.loop / 2)}H${num(left - (wide ? 46 : 30))}V${m.y}H${num(left - 9)}`; cell(mid); if (done > 0 || part > 0.5) pen.arrow(left + cw, m.y, bx - 1, m.y, 'ol-pass', {head: 7});
        const loop = done >= 1 && !(done === 1 && part === 0 && s.read === 1); if (loop) { pen.path(arc, 'ol-loop-line'); pen.arrow(left - 24, m.y, left - 2, m.y, 'ol-pass', {head: 9}); }
        if (s.read >= 1) state(bx, m.y - bh / 2, states[part > 0.6 ? done + 1 : done], 'state-now'); else if (part > 0.6) state(bx, m.y - bh / 2, states[1], 'state-now'); else pen.rect(bx, m.y - bh / 2, bw, bh, 'ol-empty', {rx: 4});
        // The old state travels around the loop into the cell.
        if (loop && part > 0 && part < 0.5) { const t = part / 0.5, path = [[bx + bw / 2, m.y - bh / 2], [bx + bw / 2, y0 - m.loop / 2], [left - (wide ? 46 : 30), y0 - m.loop / 2], [left - (wide ? 46 : 30), m.y], [left, m.y]], legs = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), all = legs.reduce((a, b) => a + b, 0); let go = t * all, i = 0; while (i < legs.length - 1 && go > legs[i]) go -= legs[i++]; const u = go / legs[i]; pen.circle(path[i][0] + (path[i + 1][0] - path[i][0]) * u, path[i][1] + (path[i + 1][1] - path[i][1]) * u, wide ? 9 : 7, 'ol-token', {'data-mark': 'token'}); }
        pen.text(bx + bw + (wide ? 12 : 8), m.y + 5, 'state', 'm-pred m-strong', {anchor: 'start', size: m.font});
        if (s.asked) pen.text(bx + bw / 2, m.y + 11, '?', 'm-strong', {size: 28});
      }
      if (s.other > 0) { pen.text(m.from, wide ? 74 : 72, wide ? 'how much each state changes' : 'change of each state', 'm-loss m-strong', {anchor: 'start', size: m.font, opacity: s.other}); for (let k = 0; k < s.n; k++) { const h = shift[k + 1] * 30 * s.other; pen.rect(boxAt(X(k)), m.top + 20 - h, bw, h, 'ol-change', {rx: 2, 'data-mark': `change-${k + 1}`}); } }
      pen.text(m.from, 24, `${weights} weights`, 'm-param m-strong', {anchor: 'start', size: wide ? 20 : 16.5, value: 'weights'}); if (!s.asked) pen.text(m.to, 24, `${done} ${done === 1 ? 'word' : 'words'} read`, 'm-input m-strong', {anchor: 'end', size: wide ? 18 : 15.5, value: 'read'});
    }
  };
});
