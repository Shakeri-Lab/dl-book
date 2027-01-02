// False negatives: in a batch, captions that would fit are pushed away as well.
//
// A table of all pairs in one batch. The tracked objects are the cells off the diagonal whose picture
// and caption show the same thing. The first five pairs have names; all others get one of a hundred
// things from a fixed seed. The chance that a picture meets a false rival is computed.
window.BookScene('crowded-batch-excerpt', ({root, numbers, span, num}) => {
  const names = JSON.parse(root.dataset.captions), first = numbers('first'), [things] = numbers('things'), [seed] = numbers('seed'), [large] = numbers('large'), most = 256, kind = [...first]; { let s = seed; while (kind.length < most) { s = s * 48271 % 2147483647; kind.push(Math.floor(s / 2147483647 * things)); } }
  const falses = n => { const all = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (r !== c && kind[r] === kind[c]) all.push([r, c]); return all; }, chance = n => 1 - (1 - 1 / things) ** (n - 1), pc = v => `${Math.round(100 * v)}%`, count = n => n.toLocaleString('en-US'), small = first.length, top = Math.log2(most), size = e => Math.round(2 ** e);
  const steps = [
    {name: 'Predict', caption: 'Each picture should match its own caption and no other. What if another one fits, too?'},
    {name: 'Mates', caption: `In a batch of ${small} pairs the diagonal holds the mates. They are pulled together.`},
    {name: 'Rivals', caption: `All other ${small * small - small} cells count as wrong and are pushed apart.`},
    {name: 'False rivals', caption: 'But two of the pairs show a dog. Their cells fit and are pushed apart, too.'},
    {name: 'Large batch', caption: `A larger batch brings more rivals, and with them more false ones.`},
    {name: 'Takeaway', caption: 'The loss knows only the mates it was given. A rival can still be right.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 334], font: 16, grid: [166, 62, 262], notes: [458, 104], names: 156},
      narrow: {viewBox: [330, 388], font: 13.5, grid: [112, 46, 196], notes: [6, 290], names: 104}
    },
    lit: {'cb-mate': [1], 'cb-rival': [2, 3, 4]},
    state: (step, f) => ({e: step < 4 ? Math.log2(small) : step === 4 ? Math.log2(small) + (Math.log2(large) - Math.log2(small)) * span(f, 0.1, 0.75) : Math.log2(small), mates: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.5) : 1, rivals: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.5) : 1, wrong: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.5) : 1, numbers: step === 4 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.e, set: (s, e) => ({e, mates: 1, rivals: 1, wrong: 1, numbers: 1, asked: false}), text: e => `${size(e)} pairs`},
    publish: s => { const n = size(s.e); return {exponent: num(s.e), pairs: n, wrong: falses(n).length, chance: chance(n).toFixed(6)}; },
    label: s => { const n = size(s.e); return s.asked ? 'Five pictures and five captions.' : `In a batch of ${n} pairs ${count(n * n - n)} cells count as wrong` + (s.wrong === 1 ? `, and ${count(falses(n).length)} of them show the same thing.` : '.'); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, n = size(s.e), [gx, gy, side] = m.grid, cell = side / n, gap = n <= 8 ? 3 : n <= 32 ? 1 : 0, named = n <= small;
      pen.rect(gx, gy, side, side, 'cb-table'); if (n <= 32) { const d = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) d.push(`M${num(gx + c * cell + gap / 2)} ${num(gy + r * cell + gap / 2)}h${num(cell - gap)}v${num(cell - gap)}h${num(gap - cell)}z`); pen.path(d.join(''), 'cb-rival', {opacity: 0.25 + 0.75 * s.rivals, 'data-mark': 'rivals'}); } else pen.rect(gx, gy, side, side, 'cb-rival');
      const cells = (list, cls, id, fade) => { const grow = Math.max(0, (wide ? 2.2 : 1.9) - cell) / 2, d = list.map(([r, c]) => `M${num(gx + c * cell + gap / 2 - grow)} ${num(gy + r * cell + gap / 2 - grow)}h${num(cell - gap + 2 * grow)}v${num(cell - gap + 2 * grow)}h${num(gap - cell - 2 * grow)}z`); if (d.length) pen.path(d.join(''), cls, {opacity: fade, 'data-mark': id, 'data-count': list.length}); }; if (s.mates > 0) cells(Array.from({length: n}, (_, i) => [i, i]), 'cb-mate', 'mates', s.mates); const bad = falses(n); if (s.wrong > 0) cells(bad, 'cb-wrong', 'wrong', s.wrong);
      // Signs inside the cells of the small table: together or apart.
      if (named) { const arm = wide ? 9 : 7, plain = [], white = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const same = r === c, x = gx + (c + 0.5) * cell, y = gy + (r + 0.5) * cell; if (same ? s.mates < 1 : s.rivals < 1) continue; (same || (kind[r] === kind[c] && s.wrong === 1) ? white : plain).push(`M${num(x - arm)} ${num(y)}h${2 * arm}` + (same ? `M${num(x)} ${num(y - arm)}v${2 * arm}` : '')); } if (plain.length) pen.path(plain.join(''), 'cb-sign', {'data-mark': 'signs'}); if (white.length) pen.path(white.join(''), 'cb-sign is-on', {'data-mark': 'signs-on'}); }
      if (named) { pen.text(m.names, gy - (wide ? 32 : 27), 'pictures', 'm-input m-strong', {anchor: 'end', size: m.font}); names.forEach((word, i) => { if (i < n) pen.text(m.names, gy + (i + 0.5) * cell + 6, `${word} ${i + 1}`, 'm-note', {anchor: 'end', size: m.font}); if (i < n) pen.text(gx + (i + 0.5) * cell, gy - (wide ? 9 : 7), String(i + 1), 'm-note', {size: m.font}); }); } else { pen.text(m.names, gy + side / 2, `${n} pictures`, 'm-input m-strong', {anchor: 'end', size: m.font}); } pen.text(gx + side / 2, gy - (named ? wide ? 32 : 27 : wide ? 12 : 10), named ? 'captions' : `${n} captions`, 'm-target m-strong', {size: m.font});
      if (s.asked) { pen.text(gx + side / 2, gy + side / 2 + 12, '?', 'm-strong', {size: 34}); return; }
      const [nx, ny] = m.notes, pitch = wide ? 72 : 34, long = wide ? 230 : 318, row = (i, word, value, tone, id) => { const y = ny + i * pitch; pen.text(nx, y, word, 'm-note', {anchor: 'start', size: m.font}); pen.text(wide ? nx : nx + long, y + (wide ? 29 : 2), value, `${tone} m-strong`, {anchor: wide ? 'start' : 'end', size: wide ? 25 : 19, value: id}); }; if (s.rivals === 1) row(0, 'rivals in the table', count(n * n - n), 'm-loss', 'rivals'); if (s.wrong === 1) row(1, 'false rivals among them', count(bad.length), 'm-loss', 'wrong'); if (s.numbers) row(2, wide ? 'a picture meets one in' : 'a picture meets one in', `${pc(chance(n))} of batches`, 'm-strong', 'chance');
    }
  };
});
