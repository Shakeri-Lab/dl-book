// The key/value cache: keep what was computed for earlier words, compute only the new one.
//
// Two triangles, one row for every word that is written. The tracked objects are the computed
// cells: a whole triangle without a cache, only its edge with one. A word is written out once, in
// the row where it is new; the cells below it are the same word again. The counts are the number
// of colored cells.
window.BookScene('kept-past-excerpt', ({root, span, clamp01, num}) => {
  const words = root.dataset.words.split(' '), usual = words.length, plenty = n => n * (n + 1) / 2, comma = v => String(v).replace(/\B(?=(\d{3})+$)/g, ','), count = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], Many = count[usual][0].toUpperCase() + count[usual].slice(1);
  const steps = [
    {name: 'Predict', caption: `A model writes ${count[usual]} words, one by one. How often does it compute the first one?`},
    {name: 'No cache', caption: 'Without a cache it computes all earlier words again for each new one.'},
    {name: 'Count', caption: `${Many} words cost ${plenty(usual)} computations. “${words[0][0].toUpperCase() + words[0].slice(1)}” alone is computed ${count[usual]} times.`},
    {name: 'Cache', caption: 'Earlier words never see later ones, so their results stay valid. Keep them.'},
    {name: 'Price', caption: `Each word is now computed once: ${usual} instead of ${plenty(usual)}. The price is memory.`},
    {name: 'Takeaway', caption: 'Keep the past: a new word is computed once and looks back at the kept ones.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 292], font: 16, panels: [[8, 0], [369, 0]], size: [336, 210], top: 44, tall: 34, key: 280},
      narrow: {viewBox: [330, 404], font: 13.5, panels: [[4, 0], [4, 188]], size: [322, 144], top: 34, tall: 24, key: 392}
    },
    lit: {'kp-counting': [2], 'kp-keeping': [4]},
    state: (step, f) => ({n: usual, plain: step === 0 ? 1 : step === 1 ? 1 + (usual - 1) * clamp01((f - 0.05) / 0.75) : usual, kept: step < 3 ? 0 : step === 3 ? 1 + (usual - 1) * clamp01((f - 0.05) / 0.75) : usual, column: step === 2 ? 1 : 0, asked: step === 0}),
    dial: {value: s => s.n, set: (s, n) => ({n, plain: n, kept: n, column: 0, asked: false}), text: n => `${Math.round(n)} words`},
    publish: s => ({count: s.n, plain: plenty(Math.floor(s.plain + 1e-9)), kept: Math.floor(s.kept + 1e-9)}),
    label: s => `Without a cache ${comma(plenty(Math.floor(s.plain + 1e-9)))} words are computed for ${Math.floor(s.plain + 1e-9)} written ones.` + (s.kept > 0 ? ` With a cache ${Math.floor(s.kept + 1e-9)} are computed and the others are kept.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, n = s.n, w = m.size[0] / n, h = Math.min(m.tall, m.size[1] / n), written = w > 44, gap = w > 16 ? 2 : w > 8 ? 1 : 0;
      const panel = ([x0, y0], rows, name, cached) => {
        const full = Math.floor(rows + 1e-9), y1 = y0 + m.top; pen.text(x0, y0 + (wide ? 26 : 22), name, 'm-strong', {anchor: 'start', size: wide ? 18 : 15});
        for (let r = 0; r < full; r++) for (let c = 0; c <= r; c++) { const again = !cached || c === r, x = x0 + c * w, y = y1 + r * h; pen.rect(num(x + gap / 2), num(y + gap / 2), num(w - gap), num(h - gap), `kp-cell ${again ? 'is-computed' : 'is-kept'}`, {rx: written ? 4 : 0, 'data-mark': `${cached ? 'b' : 'a'}-${r}-${c}`}); if (written && c === r) pen.text(x + w / 2, y + h / 2 + 5, words[c], 'm-strong', {size: wide ? 16.5 : 13.6}); }
        if (written) for (let r = full; r < n; r++) pen.rect(num(x0 + r * w + gap / 2), num(y1 + r * h + gap / 2), num(w - gap), num(h - gap), 'kp-empty', {rx: 4});
        if (full && !(s.asked && !cached)) { const total = cached ? full : plenty(full); pen.text(x0 + m.size[0], y0 + (wide ? 26 : 22), `${comma(total)} computed`, 'm-param m-strong', {anchor: 'end', size: wide ? 18 : 15, value: cached ? 'kept' : 'plain'}); }
      };
      panel(m.panels[0], s.plain, 'without a cache', false); if (s.kept > 0) panel(m.panels[1], s.kept, 'with a cache', true);
      if (s.column) pen.rect(m.panels[0][0] - 1, m.top - 1, w + 2, n * h + 2, 'kp-column', {rx: 5, 'data-mark': 'column'});
      if (s.asked) pen.text(m.panels[0][0] + 0.62 * m.size[0], m.top + 0.5 * h + 40, '?', 'm-strong', {size: 32});
      const key = (x, cls, text) => { pen.rect(x, m.key - 12, 18, 14, `kp-cell ${cls}`, {rx: 3}); pen.text(x + 25, m.key, text, 'm-note', {anchor: 'start', size: wide ? 15 : 13.6}); }; key(m.panels[0][0], 'is-computed', 'computed'); if (s.kept > 0) key(m.panels[0][0] + (wide ? 130 : 110), 'is-kept', 'kept in memory');
    }
  };
});
