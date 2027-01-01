// Channels: one filter reads all maps at once and writes a single map.
//
// Two maps go in, the vertical and the horizontal edges of a square. The tracked object is the filter,
// two slices that look at the same place in both maps; their sums are added to one number. A second
// filter writes a second map. Square and edge maps follow the chapter's corner detector, in small.
window.BookScene('deep-filter-excerpt', ({numbers, span, clamp01, num}) => {
  const [side] = numbers('side'), [from, to] = numbers('square'), first = numbers('first'), second = numbers('second'), corner = numbers('corner'), edge = numbers('edge'), cells = side * side, image = Array.from({length: cells}, (_, i) => { const r = Math.floor(i / side), c = i % side; return r >= from && r <= to && c >= from && c <= to ? 1 : 0; }), read = (map, r, c) => r < 0 || c < 0 || r >= side || c >= side ? 0 : map[r * side + c];
  const sobel = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], slide = turned => Array.from({length: cells}, (_, i) => { const r = Math.floor(i / side), c = i % side; let s = 0; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) s += (turned ? sobel[x][y] : sobel[y][x]) * read(image, r + y - 1, c + x - 1); return Math.abs(s) / 4; }), maps = [slide(false), slide(true)], window3 = (map, r, c) => { let s = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) s += read(map, r + y, c + x); return s / 9; }, parts = (w, r, c) => maps.map((map, k) => w[k] * window3(map, r, c)), out = [first, second].map(w => Array.from({length: cells}, (_, i) => { const [p, q] = parts(w, Math.floor(i / side), i % side); return p + q; })), peak = out.map(o => Math.max(...o)), show = v => { const t = v.toFixed(2); return (Number(t) === 0 ? '0.00' : t).replace('-', '−'); };
  const spot = corner[0] * side + corner[1], flank = edge[0] * side + edge[1], steps = [
    {name: 'Predict', caption: 'Two maps go in. How many maps does one filter write, one or two?'},
    {name: 'Slices', caption: 'A filter has one slice for every input map. All slices look at one place.'},
    {name: 'Sum', caption: `Every slice gives a sum, and the sums are added. One number comes out: ${show(out[0][spot])}.`},
    {name: 'Slide', caption: 'The filter walks over the image and writes one map. It is strongest at the corners.'},
    {name: 'Second', caption: 'A second filter has two slices of its own and writes a second map.'},
    {name: 'Takeaway', caption: 'Input maps set the depth of a filter. The number of filters sets the output maps.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 336], font: 16, size: 128, inX: 8, rows: [28, 190], slice: [196, 24], sum: 330, plus: [404, 190], outX: 576, box: 0},
      narrow: {viewBox: [330, 404], font: 13.5, size: 92, inX: 4, rows: [22, 142], slice: [116, 16], sum: 200, plus: [284, 128], outX: null, box: 276}
    },
    lit: {'df-sum': [2], 'df-slide': [3, 4]},
    state: (step, f) => ({at: step < 3 ? spot : step === 3 ? (f > 0.9 ? spot : Math.min(cells - 1, Math.floor(cells * clamp01((f - 0.04) / 0.8)))) : step === 4 ? (f > 0.9 ? flank : Math.min(cells - 1, Math.floor(cells * clamp01((f - 0.16) / 0.68)))) : spot, made: step < 3 ? (step === 2 ? -1 : -2) : step === 3 ? Math.min(cells - 1, Math.floor(cells * clamp01((f - 0.04) / 0.8))) : cells - 1, more: step < 4 ? -2 : step === 4 ? (f < 0.16 ? -1 : Math.min(cells - 1, Math.floor(cells * clamp01((f - 0.16) / 0.68)))) : cells - 1, which: step === 4 ? 1 : 0, slices: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.5) : 1, sums: step < 2 ? 0 : step === 2 ? (f < 0.15 ? 0 : f < 0.45 ? 1 : 2) : 2, asked: step === 0}),
    dial: {value: s => s.at, set: (s, v) => ({at: Math.round(v), made: cells - 1, more: cells - 1, which: 0, slices: 1, sums: 2, asked: false}), text: v => `row ${Math.floor(Math.round(v) / side) + 1}, column ${Math.round(v) % side + 1}`},
    publish: s => { const r = Math.floor(s.at / side), c = s.at % side; return {place: s.at, filter: s.which, parts: parts(s.which ? second : first, r, c).map(v => v.toFixed(5)).join(' '), made: s.made, more: s.more}; },
    label: s => { const r = Math.floor(s.at / side), c = s.at % side, [p, q] = parts(s.which ? second : first, r, c); return s.sums === 2 ? `At row ${r + 1}, column ${c + 1} the two slices give ${show(p)} and ${show(q)}, together ${show(p + q)}.` : 'Two edge maps of a square' + (s.slices === 1 ? ' and a filter with one slice for each of them.' : '.'); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, unit = m.size / side, row = Math.floor(s.at / side), col = s.at % side, w = s.which ? second : first, [p, q] = parts(w, row, col);
      // At the rim the filter looks at places outside the image, which count as zero; the frame ends there.
      // Equal shades are joined into one path each, so a map stays light.
      const map = (x, y, values, top, hue, upto, id) => { pen.rect(x, y, m.size, m.size, 'df-map'); const shades = {}; values.forEach((v, i) => { if (i > upto || Math.abs(v) < 1e-9) return; const g = Math.max(1, Math.round(8 * Math.abs(v) / top)) * (v < 0 ? -1 : 1); (shades[g] ??= []).push(`M${num(x + (i % side) * unit)} ${num(y + Math.floor(i / side) * unit)}h${num(unit)}v${num(unit)}h${num(-unit)}z`); }); for (const [g, d] of Object.entries(shades)) pen.path(d.join(''), `df-cell ${Number(g) < 0 ? 'is-minus' : hue}`, {'fill-opacity': Math.abs(g) / 8, 'data-mark': `${id}-${g}`}); pen.rect(x, y, m.size, m.size, 'df-edge'); }, cut = v => Math.max(0, Math.min(side, v)), look = (x, y, id) => pen.rect(x + cut(col - 1) * unit, y + cut(row - 1) * unit, (cut(col + 2) - cut(col - 1)) * unit, (cut(row + 2) - cut(row - 1)) * unit, 'df-look', {'data-mark': id});
      ['vertical edges', 'horizontal edges'].forEach((word, k) => { const y = m.rows[k]; pen.text(m.inX, y - 8, word, `${k ? 'm-target' : 'm-input'} m-strong`, {anchor: 'start', size: m.font}); map(m.inX, y, maps[k], 1, k ? 'is-two' : 'is-one', cells, `in-${k}`); if (s.slices > 0) look(m.inX, y, `look-${k}`); });
      if (s.asked) { const x = m.inX + m.size; pen.arrow(x + 12, m.viewBox[1] * (wide ? 0.5 : 0.19), x + (wide ? 150 : 80), m.viewBox[1] * (wide ? 0.5 : 0.19), 'df-flow', {head: 11}); pen.text(x + (wide ? 210 : 118), m.viewBox[1] * (wide ? 0.5 : 0.19) + 12, '?', 'm-strong', {size: 34}); return; }
      // The two slices of the filter, each beside the map that it reads.
      const [sx, cell] = m.slice; [0, 1].forEach(k => { const y = m.rows[k] + (m.size - 3 * cell) / 2; if (s.slices > 0) { for (let i = 0; i < 9; i++) pen.rect(sx + (i % 3) * cell, y + Math.floor(i / 3) * cell, cell, cell, `df-weight${w[k] < 0 ? ' is-minus' : ''}`, {opacity: s.slices}); pen.line(m.inX + cut(col + 2) * unit, m.rows[k] + (row + 0.5) * unit, sx, y + 1.5 * cell, 'df-link', {opacity: s.slices}); pen.text(sx + 1.5 * cell, y - 7, `slice ${k + 1}`, 'm-param m-strong', {size: m.font, opacity: s.slices}); } if (s.sums > 0) { pen.arrow(sx + 3 * cell + 6, y + 1.5 * cell, m.sum - (wide ? 35 : 24), y + 1.5 * cell, 'df-flow', {head: 9}); pen.text(m.sum, y + 1.5 * cell + 6, show([p, q][k]), 'm-strong', {size: wide ? 20 : 17, value: `part-${k}`}); } });
      const [ox, oy] = m.plus; if (s.sums === 2) { [0, 1].forEach(k => { const y = m.rows[k] + m.size / 2; pen.line(m.sum + (wide ? 28 : 22), y, ox - (wide ? 22 : 16), oy + (k ? 8 : -24), 'df-link'); }); pen.text(ox + (wide ? 18 : 8), oy, show(p + q), 'm-pred m-strong', {size: wide ? 27 : 22, value: 'sum'}); }
      const place = k => wide ? [m.outX, m.rows[k]] : [60 + k * 130, m.box + 24], draw = (k, upto, word) => { const [x, y] = place(k); pen.text(x, y - 8, word, 'm-pred m-strong', {anchor: 'start', size: m.font}); map(x, y, out[k], peak[k], 'is-out', upto, `out-${k}`); if (s.which === k && s.sums === 2) pen.rect(x + col * unit, y + row * unit, unit, unit, 'df-write', {'data-mark': `write-${k}`}); }; if (s.made > -2) draw(0, s.made, 'filter 1'); if (s.more > -2) draw(1, s.more, 'filter 2');
    }
  };
});
