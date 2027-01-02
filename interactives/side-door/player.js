// U-Net's skip: the small map knows what is there, the full-size map knows exactly where.
//
// A dark object and stray dark dots on 16 by 16 pixels; the task is to mark the object. The tracked
// object is the output with its wrong pixels, from the small map alone, from the full-size map alone,
// and from both. The rules are fixed by hand, and all errors are counted.
window.BookScene('side-door-excerpt', ({numbers, span, num}) => {
  const rowsOf = numbers('object'), size = rowsOf.length, object = rowsOf.map(v => Array.from({length: size}, (_, j) => v >> (size - 1 - j) & 1)), flat = numbers('dots'), picture = object.map(r => [...r]); for (let i = 0; i < flat.length; i += 2) picture[flat[i + 1]][flat[i]] = 1;
  const [half, near] = numbers('levels'), [usual] = numbers('depth'), small = k => { const b = 2 ** k, n = size / b; return Array.from({length: n}, (_, r) => Array.from({length: n}, (_, c) => { let s = 0; for (let y = 0; y < b; y++) for (let x = 0; x < b; x++) s += picture[r * b + y][c * b + x]; return s / b / b; })); }, maps = [0, 1, 2, 3].map(small), at = (k, r, c) => maps[k][r >> k][c >> k], answer = {small: (k, r, c) => at(k, r, c) >= half, full: (k, r, c) => picture[r][c] === 1, both: (k, r, c) => picture[r][c] === 1 && at(k, r, c) >= near}, wrong = (way, k) => { let n = 0; for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (answer[way](k, r, c) !== (object[r][c] === 1)) n++; return n; }, side = k => size / 2 ** k, by = k => `${side(k)}\u00a0×\u00a0${side(k)}`;
  const steps = [
    {name: 'Predict', caption: 'Mark the large object and leave out the stray dots. Is full size all we need?'},
    {name: 'Small map', caption: `On ${by(usual)} the dots average out. The object is found, its outline is lost.`},
    {name: 'Full size', caption: 'At full size the outline is sharp, but every stray dot is marked as well.'},
    {name: 'Both', caption: 'The skip brings both together: a pixel counts if it is dark in a dark neighborhood.'},
    {name: 'Takeaway', caption: 'The small map knows what is there. The skip knows exactly where.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, input: [14, 34, 184], output: [515, 34, 184], base: [356, 226], small: [0, 118, 92, 64], skip: 92},
      narrow: {viewBox: [330, 372], font: 13.5, input: [4, 24, 124], output: [202, 24, 124], base: [165, 232], small: [0, 92, 76, 54], skip: 70}
    },
    lit: {'sd-skip': [2, 3], 'sd-base': [1]},
    state: (step, f) => ({k: usual, way: ['none', 'small', 'full', 'both', 'both'][step], down: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.3) : 1, up: step === 0 ? 0 : step === 1 ? span(f, 0.35, 0.55) : step === 2 ? 0 : step === 3 ? span(f, 0.05, 0.3) : 1, over: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.5) : 1, show: step === 0 ? 0 : step === 1 ? (f > 0.55 ? 1 : 0) : step === 2 ? (f > 0.5 ? 1 : 0) : step === 3 ? (f > 0.35 ? 1 : 0) : 1, asked: step === 0}),
    dial: {value: s => s.k, set: (s, k) => ({k: Math.round(k), way: 'both', down: 1, up: 1, over: 1, show: 1, asked: false}), text: k => by(Math.round(k))},
    publish: s => ({depth: s.k, side: side(s.k), way: s.way, small: wrong('small', s.k), full: wrong('full', s.k), both: wrong('both', s.k)}),
    label: s => s.asked ? 'A dark object with stray dark dots around it.' : s.show === 0 ? 'The output is being built.' : `${{small: `The ${by(s.k)} map alone`, full: 'The full-size map alone', both: `The ${by(s.k)} map and the skip together`}[s.way]}: ${wrong(s.way, s.k)} wrong ${wrong(s.way, s.k) === 1 ? 'pixel' : 'pixels'}.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [ix, iy, iw] = m.input, [ox, oy] = m.output, u = iw / size, [bx, by0] = m.base, bw = m.small[s.k], squares = (x, y, step, test, cls, id) => { const d = []; for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (test(r, c)) d.push(`M${num(x + c * step)} ${num(y + r * step)}h${num(step)}v${num(step)}h${num(-step)}z`); if (d.length) pen.path(d.join(''), cls, {'data-mark': id, 'data-count': d.length}); };
      pen.rect(ix, iy, iw, iw, 'sd-frame'); squares(ix, iy, u, (r, c) => picture[r][c] === 1, 'sd-dark', 'input'); pen.text(ix, iy - 9, 'picture', 'm-strong', {anchor: 'start', size: m.font}); pen.rect(ox, oy, iw, iw, 'sd-frame'); pen.text(ox, oy - 9, 'marked', 'm-strong', {anchor: 'start', size: m.font}); if (s.asked) { pen.text(ox + iw / 2, oy + iw / 2 + 12, '?', 'm-strong', {size: 34}); return; }
      // Down to the small map and up again; the shade of a square is its share of dark pixels.
      const part = (x1, y1, x2, y2, t, cls, id) => { if (t > 0) pen.arrow(x1, y1, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, cls, {head: wide ? 12 : 10, 'data-mark': id}); }, top = by0 - bw / 2, dim = s.way === 'full' ? 0.35 : 1, foot = iy + iw + (wide ? 8 : 6); part(ix + iw * 0.62, foot, bx - bw / 2 - 9, by0 + (wide ? 18 : 14), s.down, `sd-way ${s.way === 'full' ? 'is-off' : ''}`, 'down'); if (s.down === 1) { const n = side(s.k), q = bw / n; maps[s.k].forEach((r, i) => r.forEach((v, j) => pen.rect(bx - bw / 2 + j * q, top + i * q, q, q, 'sd-share', {'fill-opacity': num(v * dim), 'data-mark': n <= 4 ? `small-${i + 1}-${j + 1}` : undefined}))); pen.rect(bx - bw / 2, top, bw, bw, 'sd-frame is-open'); pen.text(bx, top + bw + (wide ? 20 : 17), by(s.k), s.way === 'full' ? 'm-note' : 'm-param m-strong', {size: m.font}); } part(bx + bw / 2 + 9, by0 + (wide ? 18 : 14), ox + iw * 0.2, foot, s.up, 'sd-way', 'up'); part(ix + iw + 8, m.skip, ox - 8, m.skip, s.over, 'sd-skip-way', 'skip'); if (s.over === 1) pen.text(bx, m.skip - 11, 'skip', 'm-input m-strong', {size: wide ? 18 : 15.5});
      if (!s.show) return; const said = (r, c) => answer[s.way](s.k, r, c), fact = (r, c) => object[r][c] === 1; squares(ox, oy, u, (r, c) => said(r, c) && fact(r, c), 'sd-right', 'right'); squares(ox, oy, u, (r, c) => said(r, c) && !fact(r, c), 'sd-extra', 'extra'); squares(ox, oy, u, (r, c) => !said(r, c) && fact(r, c), 'sd-missed', 'missed');
      const n = wrong(s.way, s.k); if (wide) { pen.text(ox + iw, oy + iw + 30, `${n} wrong`, `${n > 5 ? 'm-loss' : 'm-pred'} m-strong`, {anchor: 'end', size: 23, value: 'wrong'}); } else pen.text(ox + iw, oy + iw + 24, `${n} wrong`, `${n > 5 ? 'm-loss' : 'm-pred'} m-strong`, {anchor: 'end', size: 18, value: 'wrong'});
      if (s.way === 'both') { const y = wide ? 296 : 330, list = [['small map alone', wrong('small', s.k), 'alone-small'], ['full size alone', wrong('full', s.k), 'alone-full']]; list.forEach(([word, v, id], i) => { const yy = y + i * (wide ? 24 : 21); pen.text(ix, yy, word, 'm-note', {anchor: 'start', size: m.font}); pen.text(ix + (wide ? 210 : 190), yy, `${v} wrong`, 'm-loss m-strong', {anchor: 'end', size: m.font, value: id}); }); }
    }
  };
});
