// Prediction is compression: every letter cuts a piece out of the last one, and a number names it.
//
// The tracked object is the piece of the interval from 0 to 1 that is left. Above it is magnified and
// split by the model's next guesses, below it lies in the whole interval, where halvings find a
// number inside it. Chances, places and the final piece are those of the chapter's figure.
window.BookScene('narrow-slice-excerpt', ({root, numbers, span, clamp01, ease, num}) => {
  const word = root.dataset.word.split(''), chance = numbers('chances'), known = numbers('starts'), [low, high] = numbers('interval'), [letters] = numbers('letters'), bars = JSON.parse(root.dataset.bars), size = word.length;
  // Where the last letters lie inside their bars is not recorded; their small offsets share what the final piece leaves.
  const starts = [...known]; { let at = 0, width = 1; known.forEach((s, k) => { at += width * s; width *= chance[k]; }); let sum = 0, w = width; for (let k = known.length; k < size; k++) { sum += w * (1 - chance[k]); w *= chance[k]; } for (let k = known.length; k < size; k++) starts.push((low - at) / sum * (1 - chance[k])); }
  const piece = [[0, 1]]; chance.forEach((p, k) => { const [a, w] = piece[k]; piece.push([a + w * starts[k], w * p]); });
  const view = level => { const k = Math.min(size, Math.floor(level + 1e-9)), t = ease(level - k); if (k === size || t <= 0) return {k, t: 0, a: piece[k][0], w: piece[k][1]}; const [a, w] = piece[k], [b, v] = piece[k + 1], now = w * (v / w) ** t; return {k, t, a: a + (b - a) * (w - now) / (w - v), w: now}; };
  const bits = k => Math.log2(1 / piece[k][1]), code = k => { const [a, w] = piece[k]; for (let n = 0; ; n++) { const c = Math.ceil(a * 2 ** n - 1e-12); if (c / 2 ** n < a + w) return c === 0 ? '' : c.toString(2).padStart(n, '0'); } }, share = p => p < 0.1 ? `${(100 * p).toFixed(1)}%` : p > 0.995 ? '>99%' : `${Math.round(100 * p)}%`, blind = size * Math.log2(letters);
  const steps = [
    {name: 'Predict', caption: `A model guesses the word ${word.join('')} letter by letter. How many bits store the word?`},
    {name: 'Piece', caption: `Every possible letter owns a piece of the bar. The g keeps ${share(chance[0])} of it.`},
    {name: 'Again', caption: 'Stretch the piece and split it again. Expected letters keep large pieces.'},
    {name: 'Word', caption: `After all letters a piece of width ${piece[size][1].toFixed(4)} is left. It stands for the word.`},
    {name: 'Halve', caption: `Six halvings lead to a number inside the piece. Their turns, ${code(size)}, are the file.`},
    {name: 'Takeaway', caption: 'Good guesses leave a wide piece, and a wide piece needs few bits.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 336], font: 16, tiles: [14, 52, 10, 34], bar: [14, 680, 92, 134], whole: [176, 194], rows: [212, 17], sum: [699, 30]},
      narrow: {viewBox: [330, 390], font: 13.5, tiles: [3, 40.5, 6, 30], bar: [5, 306, 122, 160], whole: [206, 222], rows: [242, 19], sum: [325, 90]}
    },
    lit: {'ns-part': [1, 2, 3], 'ns-bits': [4, 5]},
    state: (step, f) => { const level = step < 2 ? 0 : step === 2 ? 2 * clamp01((f - 0.05) / 0.75) : step === 3 ? 2 + 6 * clamp01((f - 0.03) / 0.85) : size; return {level, taken: step === 0 ? 0 : step === 1 ? (f < 0.4 ? 0 : 1) : Math.min(size, Math.floor(level + 1e-9) + 1), cut: step === 0 ? 0 : 1, halves: step < 4 ? 0 : step === 4 ? Math.floor(6 * clamp01((f - 0.05) / 0.8) + 1e-9) : 6, asked: step === 0}; },
    dial: {value: s => s.taken, set: (s, n) => ({level: n > size - 0.5 ? size : Math.max(0, Math.round(n) - 1), taken: Math.round(n), cut: 1, halves: code(Math.round(n)).length, asked: false}), text: n => n < 0.5 ? 'no letter' : word.slice(0, Math.round(n)).join('')},
    publish: s => ({letters: s.taken, from: piece[s.taken][0].toFixed(8), width: piece[s.taken][1].toFixed(8), shown: view(s.level).w.toFixed(8), code: code(s.taken).slice(0, s.halves)}),
    label: s => { const k = s.taken; return s.asked ? `The eight letters of ${word.join('')}.` : `After ${k} ${k === 1 ? 'letter' : 'letters'} the piece has the width ${piece[k][1].toFixed(4)}, which costs ${bits(k).toFixed(2)} bits.` + (s.halves ? ` The halvings so far read ${code(k).slice(0, s.halves)}.` : ''); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [tx, pitch, ty, th] = m.tiles, [x0, x1, y0, y1] = m.bar, long = x1 - x0, {k, t, a, w} = view(s.level), n = s.taken, V = x => x0 + (x - a) / w * long, G = x => x0 + x * long, [h0, h1] = m.whole;
      word.forEach((c, i) => { const done = i < n; pen.rect(tx + i * pitch, ty, pitch - 6, th, done ? 'ns-tile is-done' : 'ns-tile', {rx: 4}); pen.text(tx + i * pitch + (pitch - 6) / 2, ty + th / 2 + 7, c, 'm-strong', {size: wide ? 20 : 17}); if (done) pen.text(tx + i * pitch + (pitch - 6) / 2, ty + th + (wide ? 19 : 17), share(chance[i]), 'm-param m-strong', {size: wide ? 14.5 : 13.5, value: `chance-${i}`}); });
      pen.rect(x0, y0, long, y1 - y0, 'ns-bar');
      if (s.asked) { pen.text((x0 + x1) / 2, h1 + 50, '?', 'm-strong', {size: 34}); pen.text(x0, y1 + 20, '0', 'm-note', {anchor: 'start', size: m.font}); pen.text(x1, y1 + 20, '1', 'm-note', {anchor: 'end', size: m.font}); return; }
      // The pieces of one split, magnified; what leaves the bar is cut off.
      const split = (j, fade) => { if (j >= size) return; const [b, v] = piece[j], list = (bars[j] ?? []).filter(([c]) => c !== word[j]).map(([c, l, r]) => [c, l, r, 0]); list.push([word[j], starts[j], starts[j] + chance[j], j < n]); for (const [c, l, r, kept] of list) { const p = Math.max(x0, V(b + v * l)), q = Math.min(x1, V(b + v * r)); if (q - p < 1) continue; pen.rect(p, y0, q - p, y1 - y0, kept ? 'ns-piece is-kept' : 'ns-piece', {opacity: fade < 1 ? fade : undefined, 'data-mark': kept && j === k ? 'kept' : undefined}); if (q - p > (wide ? 15 : 17)) pen.text((p + q) / 2, (y0 + y1) / 2 + 6, c, kept ? 'm-strong' : 'm-note', {size: wide ? 18 : 15, opacity: fade < 1 ? fade : undefined}); } };
      split(k, 1); if (t > 0.6) split(k + 1, clamp01((t - 0.6) / 0.35)); if (k === size) { pen.rect(x0, y0, long, y1 - y0, 'ns-piece is-kept', {'data-mark': 'kept'}); pen.text((x0 + x1) / 2, (y0 + y1) / 2 + 7, word.join(''), 'm-strong', {size: wide ? 20 : 17}); }
      // The same piece in the whole interval from 0 to 1.
      pen.rect(x0, h0, long, h1 - h0, 'ns-bar'); if (n > 0) { const [b, v] = piece[n]; pen.line(Math.max(x0, V(b)), y1, G(b), h0, 'ns-zoom'); pen.line(Math.min(x1, V(b + v)), y1, G(b + v), h0, 'ns-zoom'); pen.rect(G(b), h0, Math.max(1.5, v * long), h1 - h0, 'ns-slice', {'data-mark': 'slice'}); } if (!s.halves) { pen.text(x0, h1 + 19, '0', 'm-note', {anchor: 'start', size: m.font}); pen.text(x1, h1 + 19, '1', 'm-note', {anchor: 'end', size: m.font}); }
      pen.text(m.sum[0], m.sum[1], `${bits(n).toFixed(2)} bits`, 'm-pred m-strong', {anchor: 'end', size: wide ? 24 : 20, value: 'bits'}); pen.text(wide ? m.sum[0] : x0, wide ? m.sum[1] + 26 : m.sum[1], `blind guessing: ${blind.toFixed(1)} bits`, 'm-note', {anchor: wide ? 'end' : 'start', size: m.font, value: 'blind'});
      const turns = code(n).slice(0, s.halves); let lo = 0, wide2 = 1; [...turns].forEach((bit, i) => { const y = m.rows[0] + i * m.rows[1], hi = lo + wide2; pen.line(G(lo), y, G(hi), y, 'ns-old'); wide2 /= 2; if (bit === '1') lo += wide2; pen.line(G(lo), y, G(lo + wide2), y, 'ns-half', {'data-mark': `half-${i}`}); pen.text(G(hi) + 12, y + 5.5, bit, 'm-pred m-strong', {anchor: 'start', size: wide ? 17 : 15.5, value: `bit-${i}`}); });
      if (turns.length && turns.length === code(n).length) { const y = m.rows[0] + (turns.length - 1) * m.rows[1]; pen.line(G(lo), h1, G(lo), y, 'ns-number'); pen.circle(G(lo), (h0 + h1) / 2, wide ? 5 : 4, 'ns-dot', {'data-mark': 'number'}); pen.text(wide ? G(0.62) : x1, m.rows[0] + (wide ? 62 : 112), turns, 'm-pred m-strong', {anchor: wide ? 'start' : 'end', size: wide ? 30 : 24, value: 'code'}); pen.text(wide ? G(0.62) : x1, m.rows[0] + (wide ? 86 : 136), `the number ${lo}`, 'm-note', {anchor: wide ? 'start' : 'end', size: m.font}); }
    }
  };
});
