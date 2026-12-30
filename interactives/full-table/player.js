// A memory of fixed size: new pairs are written over old ones, and only about twenty come back.
//
// Every cell is one stored pair, in the order of writing. The tracked object is the set of cells
// that come back when their key is asked. Keys and values come from a declared seed; the table is
// written once with the chapter's delta rule, and attention keeps all pairs.
window.BookScene('full-table-excerpt', ({numbers, span, num}) => {
  const [seed] = numbers('seed'), [d] = numbers('width'), [rate] = numbers('rate'), [sharp] = numbers('sharp'), [few, some, many] = numbers('counts'), [cols] = numbers('columns');
  let word = seed; const uniform = () => { word = word + 0x6D2B79F5 | 0; let t = Math.imul(word ^ word >>> 15, 1 | word); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, normal = () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform()), dot = (a, b) => { let sum = 0; for (let i = 0; i < d; i++) sum += a[i] * b[i]; return sum; }, unit = () => { const v = Array.from({length: d}, normal), size = Math.sqrt(dot(v, v)); return v.map(x => x / size); };
  const keys = [], values = []; for (let i = 0; i < many; i++) { keys.push(unit()); values.push(unit()); }
  const nearest = (answer, n) => { let best = 0, top = -Infinity; for (let i = 0; i < n; i++) { const v = dot(answer, values[i]); if (v > top) { top = v; best = i; } } return best; }, memo = new Map();
  const read = n => { if (!memo.has(n)) { const table = Array.from({length: d}, () => Array(d).fill(0)); for (let i = 0; i < n; i++) { const gap = table.map((row, r) => values[i][r] - dot(row, keys[i])); table.forEach((row, r) => { for (let c = 0; c < d; c++) row[c] += rate * gap[r] * keys[i][c]; }); } const back = [], whole = []; for (let i = 0; i < n; i++) { back.push(nearest(table.map(row => dot(row, keys[i])), n) === i); const score = keys.slice(0, n).map(k => sharp * dot(k, keys[i])), top = Math.max(...score), e = score.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0), answer = Array(d).fill(0); e.forEach((w, j) => { for (let r = 0; r < d; r++) answer[r] += w / sum * values[j][r]; }); whole.push(nearest(answer, n) === i); } memo.set(n, {back, whole}); } return memo.get(n); };
  const total = v => v.filter(Boolean).length, comma = v => String(v).replace(/\B(?=(\d{3})+$)/g, ','), got = n => total(read(n).back);
  const steps = [
    {name: 'Predict', caption: `Pairs are written into one table of ${d * d} numbers. How many can it give back?`},
    {name: 'Few', caption: `Write ${few} pairs, ask for each one, and all ${got(few)} come back.`},
    {name: 'More', caption: `After ${some} pairs only ${got(some)} come back. New pairs were written over old ones.`},
    {name: 'Full', caption: `After ${many} pairs it is again ${got(many)}, mostly recent ones. The table is full.`},
    {name: 'Keep all', caption: `Attention keeps every pair and finds all ${many}. Its memory grows with each one.`},
    {name: 'Takeaway', caption: 'A fixed table forgets, and a growing list costs memory. A sequence model must choose.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 270], font: 16, panels: [[8, 0], [369, 0]], cell: [21, 21], top: 40, foot: 232},
      narrow: {viewBox: [330, 420], font: 13.5, panels: [[5, 0], [5, 210]], cell: [20, 17], top: 32, foot: 188}
    },
    lit: {'ft-writing': [2, 3], 'ft-growing': [4]},
    state: (step, f) => { const move = (a, b) => Math.round(a + (b - a) * span(f, 0.05, 0.7)); return {n: step === 0 ? 0 : step === 1 ? move(1, few) : step === 2 ? move(few, some) : step === 3 ? move(some, many) : many, list: step < 4 ? 0 : step === 4 ? span(f, 0.05, 0.3) : 1, asked: step === 0}; },
    dial: {value: s => s.n, set: (s, n) => ({n: Math.round(n), list: 1, asked: false}), text: n => `${Math.round(n)} pairs`},
    publish: s => ({pairs: s.n, back: s.n ? got(s.n) : 0}),
    label: s => s.asked ? 'An empty table.' : `${s.n} pairs written into a table of ${d * d} numbers; ${got(s.n)} come back.` + (s.list === 1 ? ` A list of all pairs gives back ${total(read(s.n).whole)}.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [w, h] = m.cell, rows = many / cols, long = cols * w;
      const panel = ([x0, y0], name, found, memory, seen, id) => {
        pen.text(x0, y0 + (wide ? 25 : 21), name, 'm-strong', {anchor: 'start', size: wide ? 18 : 15, opacity: seen});
        for (let i = 0; i < many; i++) { const x = x0 + (i % cols) * w, y = y0 + m.top + Math.floor(i / cols) * h, written = i < s.n; pen.rect(x + 1, y + 1, w - 2, h - 2, `ft-cell ${!written ? 'is-empty' : found[i] ? 'is-back' : 'is-lost'}`, {rx: 3, opacity: seen, 'data-mark': `${id}-${i}`}); if (written && !found[i]) pen.path(`M${x + w / 2 - 3.5} ${y + h / 2 - 3.5}l7 7m0 -7l-7 7`, 'ft-cross', {opacity: seen}); }
        if (s.n) pen.text(x0 + long, y0 + (wide ? 25 : 21), `${total(found)} of ${s.n} back`, `${total(found) === s.n ? 'm-pred' : 'm-loss'} m-strong`, {anchor: 'end', size: wide ? 18 : 15, opacity: seen, value: `back-${id}`});
        pen.text(x0, y0 + m.foot, `memory: ${comma(memory)} numbers`, 'm-param', {anchor: 'start', size: m.font, opacity: seen, value: `memory-${id}`});
      };
      const now = s.n ? read(s.n) : {back: [], whole: []}; panel(m.panels[0], 'one fixed table', now.back, d * d, 1, 'table'); if (s.list > 0) panel(m.panels[1], 'attention', now.whole, 2 * d * s.n, s.list, 'list');
      if (s.asked) pen.text(m.panels[0][0] + long / 2, m.top + rows * h / 2 + 12, '?', 'm-strong ft-halo', {size: 36});
    }
  };
});
