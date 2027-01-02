// Matrix products: the shared axis is summed away, and the other two remain.
//
// Two small tables and their product, placed so that every result stands where its row and its column
// meet. The tracked object is one entry with its products. All numbers are small and made up.
window.BookScene('shared-axis-excerpt', ({numbers, span, num}) => {
  const [M, D, N] = numbers('shape'), cut = (flat, wide) => Array.from({length: flat.length / wide}, (_, i) => flat.slice(i * wide, (i + 1) * wide)), A = cut(numbers('left'), D), B = cut(numbers('right'), N), parts = (i, j) => A[i].map((a, d) => [a, B[d][j], a * B[d][j]]), C = A.map((_, i) => B[0].map((_, j) => parts(i, j).reduce((s, p) => s + p[2], 0))), all = M * N, places = Array.from({length: all}, (_, n) => [Math.floor(n / N), n % N]);
  const steps = [
    {name: 'Predict', caption: `A ${M}\u00a0×\u00a0${D} table times a ${D}\u00a0×\u00a0${N} table. What size comes out?`},
    {name: 'One number', caption: `Query 1 meets key 1: ${D} products, added up, give one number.`},
    {name: 'All', caption: `Every query meets every key. That makes ${M}\u00a0×\u00a0${N}\u00a0=\u00a0${all} numbers.`},
    {name: 'Summed away', caption: `The ${D} features are in both tables. They are summed away and missing in the result.`},
    {name: 'Swapped', caption: `Swap the tables: rows of ${N} meet columns of ${M}. Nothing fits, the product fails.`},
    {name: 'Takeaway', caption: 'A matrix product sums away the shared axis and keeps the two others.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 334], font: 16, cell: 38, corner: [216, 186], sum: [400, 120], alone: 70},
      narrow: {viewBox: [330, 404], font: 13.5, cell: 32, corner: [176, 166], sum: [6, 318], alone: 20}
    },
    lit: {'sa-sum': [1, 3], 'sa-keep': [2]},
    state: (step, f) => ({n: step === 2 ? Math.min(all - 1, Math.floor(all * Math.min(0.999, f / 0.8))) : 0, done: step < 1 ? 0 : step === 1 ? (f > 0.8 ? 1 : 0) : step === 2 ? Math.min(all, Math.floor(all * Math.min(0.999, f / 0.8)) + 1) : all, pairs: step === 1 ? Math.min(D, Math.floor((f - 0.1) / 0.15) + 1) : D, axis: step === 3 ? 1 : 0, swap: step === 4 ? span(f, 0.02, 0.2) : 0, asked: step === 0}),
    dial: {value: s => s.n + 1, set: (s, n) => ({n: Math.round(n) - 1, done: all, pairs: D, axis: 0, swap: 0, asked: false}), text: n => { const [i, j] = places[Math.round(n) - 1]; return `query ${i + 1}, key ${j + 1}`; }},
    publish: s => ({entry: s.n + 1, done: s.done, value: C[places[s.n][0]][places[s.n][1]], swapped: s.swap === 1 ? 1 : 0}),
    label: s => s.asked ? `Two tables of numbers, ${M} by ${D} and ${D} by ${N}.` : s.swap > 0 ? `The tables are swapped. Rows of ${N} and columns of ${M} do not fit.` : `Query ${places[s.n][0] + 1} and key ${places[s.n][1] + 1} give ${C[places[s.n][0]][places[s.n][1]]}.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, c = m.cell, big = wide ? 17 : 15, grid = (x, y, rows, cls, id, tone, hot) => rows.forEach((r, i) => r.forEach((v, j) => { const lit = hot(i, j); pen.rect(x + j * c, y + i * c, c - 3, c - 3, `sa-cell ${cls} ${lit ? 'is-hot' : ''}`, {rx: 3, 'data-mark': `${id}-${i + 1}-${j + 1}`}); if (v !== '') pen.text(x + (j + 0.5) * c - 1.5, y + (i + 0.5) * c + 4.5, String(v), lit ? 'sa-on m-strong' : tone, {size: big}); })), name = (x, y, text, tone, more = {}) => pen.text(x, y, text, `${tone} m-strong`, {size: m.font, ...more}), side = (x, y, text, tone) => name(x, y, text, tone, {transform: `rotate(-90 ${num(x)} ${num(y)})`});
      if (s.swap > 0) { const [x, y] = [m.corner[0] + (wide ? 60 : -40), m.corner[1] - 20], g = 12; grid(x - N * c - g, y, B, 'is-b', 'left', 'm-note', i => i === 0); grid(x, y - M * c - g, A, 'is-a', 'up', 'm-note', (i, j) => j === 0); name(x - N * c / 2 - g, y - 12, `row of ${N}`, 'm-param'); name(x + D * c / 2, y - M * c - g - 9, `column of ${M}`, 'm-param'); if (s.swap === 1) pen.text(x + 1.9 * c, y + 1.9 * c, `${N} ≠ ${M}`, 'm-loss m-strong', {size: wide ? 32 : 26, value: 'clash'}); return; }
      const ox = m.corner[0] + (s.asked ? m.alone : 0), oy = m.corner[1], g = 12, [i, j] = s.asked ? [-1, -1] : places[s.n], shown = !s.asked; grid(ox - D * c - g, oy, A, 'is-a', 'left', 'm-note', a => a === i); grid(ox, oy - D * c - g, B, 'is-b', 'up', 'm-note', (_, b) => b === j); grid(ox, oy, C.map((r, a) => r.map((v, b) => a * N + b < s.done ? v : '')), 'is-c', 'out', 'm-strong', (a, b) => a === i && b === j && a * N + b < s.done);
      // The names of the axes; the shared one is the same on both tables.
      const fade = s.axis ? 'm-note' : 'm-input'; side(ox - D * c - g - 17, oy + M * c / 2, `${M} queries`, 'm-input'); name(ox + N * c / 2 - 2, oy - D * c - g - 9, `${N} keys`, 'm-target'); name(ox - D * c / 2 - g, oy + M * c + (wide ? 21 : 19), `${D} features`, 'm-param'); side(ox + N * c + (wide ? 20 : 18), oy - D * c / 2 - g, `${D} features`, 'm-param'); if (s.axis) { pen.rect(ox - D * c - g - 4, oy - 4, D * c + 5, M * c + 5, 'sa-frame'); pen.rect(ox - 4, oy - D * c - g - 4, N * c + 5, D * c + 5, 'sa-frame'); }
      if (s.asked) { pen.text(ox + N * c / 2 - 2, oy + M * c / 2 + 12, '?', 'm-strong', {size: 34}); return; }
      const [x0, y0] = m.sum, pitch = wide ? 30 : 19; if (shown) { const list = parts(i, j); pen.text(x0, y0 - (wide ? 30 : 0), `query ${i + 1} meets key ${j + 1}`, 'm-strong', {anchor: 'start', size: m.font}); list.slice(0, Math.max(0, s.pairs)).forEach(([a, b, p], d) => { const y = wide ? y0 + d * pitch : y0 + 21 + Math.floor(d / 2) * pitch, x = wide ? x0 : x0 + d % 2 * 104; pen.text(x, y, `${a} × ${b} = ${p}`, 'm-param m-strong', {anchor: 'start', size: big, value: `part-${d + 1}`}); }); if (s.done > s.n) { pen.text(wide ? x0 : 318, wide ? y0 + D * pitch + 14 : y0 + 40, `sum ${C[i][j]}`, 'm-pred m-strong', {anchor: wide ? 'start' : 'end', size: wide ? 26 : 21, value: 'sum'}); } }
      if (s.done > 1 || s.axis) { const y = wide ? 306 : 392; pen.text(wide ? x0 : x0, y, `(${M}, ${D}) @ (${D}, ${N}) → (${M}, ${N})`, 'm-strong', {anchor: 'start', size: wide ? 18 : 15.5, value: 'shape'}); }
    }
  };
});
