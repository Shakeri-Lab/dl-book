// A picture becomes a row of tokens: cut it into patches, lay them in a row, project each one.
//
// The tracked object is the set of patches: first in the picture, then in a row, then one token
// under each. The picture is a boot from the chapter's data, stored as 784 gray levels in
// data-image. The counts are computed from the declared widths.
window.BookScene('patch-row-excerpt', ({root, numbers, span, clamp01, ease, num}) => {
  const [side] = numbers('side'), widths = numbers('widths'), [main] = numbers('main'), [first] = numbers('first'), ink = [...root.dataset.image].map(c => Math.round(parseInt(c, 16) * 7 / 15)), levels = [1, 2, 3, 4, 5, 6, 7];
  const cut = width => { const n = side / width; return {width, n, count: n * n}; }, usual = cut(widths[main - 1]);
  const steps = [
    {name: 'Predict', caption: 'A Transformer reads a row of words. How can it read a picture?'},
    {name: 'Cut', caption: `Cut the picture into ${usual.count} patches, each ${usual.width} pixels wide.`},
    {name: 'Row', caption: 'Lay the patches in one row, line by line, as on a page.'},
    {name: 'Tokens', caption: `One shared table turns the ${usual.width ** 2} pixels of each patch into one token.`},
    {name: 'Place', caption: `In the row, the patch below is ${usual.n} places away. So every token gets its place.`},
    {name: 'Takeaway', caption: 'A picture becomes a row of tokens, one per patch, each marked with its place.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 356], font: 16, image: [10, 8, 196], gap: 7, row: [10, 693, 240, 2, 41.4], text: [262, 74], band: 26, token: 30},
      narrow: {viewBox: [330, 330], font: 13.5, image: [6, 6, 140], gap: 5, row: [2, 326, 188, 1, 40], text: [186, 58], band: 24, token: 28}
    },
    lit: {'pr-counting': [1, 2], 'pr-tabling': [3], 'pr-placing': [4]},
    state: (step, f) => ({index: main, apart: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.5) : 1, laid: step < 2 ? 0 : step === 2 ? clamp01((f - 0.05) / 0.75) : 1, read: step < 3 ? 0 : step === 3 ? clamp01((f - 0.1) / 0.6) : 1, placed: step < 4 ? 0 : step === 4 ? span(f, 0.45, 0.65) : 1, pair: step === 4 ? 1 : 0}),
    dial: {value: s => s.index, set: (s, index) => ({index, apart: 1, laid: 1, read: 1, placed: 1, pair: 0}), text: index => `${widths[Math.round(index) - 1]} pixels wide`},
    publish: s => ({pick: s.index, patch: widths[s.index - 1], count: cut(widths[s.index - 1]).count, laid: s.laid, tokens: Math.floor(s.read * cut(widths[s.index - 1]).count + 1e-9)}),
    label: s => { const c = cut(widths[s.index - 1]); return s.read === 1 ? `A picture of a boot, cut into ${c.count} patches of ${c.width ** 2} pixels, laid in a row, with one token under each.` : s.laid === 1 ? `${c.count} patches of a boot in one row.` : s.apart === 1 ? `A picture of a boot, cut into ${c.count} patches.` : 'A picture of a boot above an empty row.'; },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, {width, n, count} = cut(widths[s.index - 1]), [ix, iy, size] = m.image, [rx, long, ry, gap, cap] = m.row, dot = size / side, tile = Math.min(cap, (long - (count - 1) * gap) / count), apart = m.gap * 3 / (n - 1);
      // Each patch p has a corner and a pixel size, in the picture and in the row.
      const home = p => [ix + (p % n) * (width * dot + apart * s.apart), iy + Math.floor(p / n) * (width * dot + apart * s.apart), dot], slot = p => [rx + p * (tile + gap), ry, tile / width];
      const spot = p => { const t = ease(clamp01((s.laid * (count + 5) - p) / 6)), a = home(p), b = slot(p); return a.map((v, k) => v + (b[k] - v) * t); };
      const draw = (at, dim, mark) => { for (let p = 0; p < count; p++) { const [x, y, d] = at(p); pen.rect(x, y, width * d, width * d, 'pr-paper', {opacity: dim, 'data-mark': `${mark}-${p}`}); }
        for (const level of levels) { let d = ''; for (let p = 0; p < count; p++) { const [x, y, u] = at(p), r0 = Math.floor(p / n) * width, c0 = (p % n) * width; for (let r = 0; r < width; r++) for (let c = 0; c < width; c++) if (ink[(r0 + r) * side + c0 + c] === level) d += `M${num(x + c * u)} ${num(y + r * u)}h${num(u + 0.15)}v${num(u + 0.15)}h${num(-u - 0.15)}z`; } if (d) pen.path(d, `pr-ink is-${level}`, {opacity: dim}); } };
      if (s.laid > 0) draw(home, 0.4, 'left'); draw(s.laid > 0 ? spot : home, 1, 'patch');
      if (s.apart === 0) { pen.rect(rx, ry, long, 42, 'pr-empty', {rx: 4}); pen.text(rx + long / 2, ry + 31, '?', 'm-strong', {size: 28}); }
      const [tx, ty] = m.text, big = wide ? 24 : 19, line = wide ? 30 : 25; if (s.apart === 1) { pen.text(tx, ty, `${count} patches`, 'm-input m-strong', {anchor: 'start', size: big, value: 'patches'}); pen.text(tx, ty + line, wide ? `of ${width} × ${width} = ${width ** 2} pixels` : `of ${width} × ${width} pixels`, 'm-note', {anchor: 'start', size: m.font, value: 'pixels'}); }
      const by = ry + tile + 9, ky = by + m.band + 9, end = count * (tile + gap) - gap;
      if (s.read > 0) { const wideBand = Math.max(end, 150); pen.rect(rx, by, wideBand, m.band, 'pr-table', {rx: 4}); pen.text(rx + wideBand / 2, by + m.band / 2 + 5, 'one shared table', 'm-param m-strong', {size: m.font}); for (let p = 0; p < count; p++) { const seen = clamp01(s.read * count - p); if (!seen) continue; const x = rx + p * (tile + gap); pen.rect(x, ky, tile, m.token, 'pr-token', {rx: Math.min(4, tile / 4), opacity: seen, 'data-mark': `token-${p}`}); if (s.placed > 0 && tile > 17) pen.text(x + tile / 2, ky + m.token / 2 + 5, String(p + 1), 'm-strong pr-number', {size: wide ? 16 : 12.4, opacity: s.placed, value: `place-${p}`}); } }
      if (s.read === 1) pen.text(tx, ty + 2.3 * line, `${count} tokens`, 'm-pred m-strong', {anchor: 'start', size: big, value: 'tokens'});
      if (s.pair) { for (const p of [first, first + n]) { const [x, y, d] = home(p), [sx, sy] = slot(p); pen.rect(x - 1, y - 1, width * d + 2, width * d + 2, 'pr-pick', {rx: 2, 'data-mark': `pick-${p}`}); pen.rect(sx - 1, sy - 1, tile + 2, tile + 2, 'pr-pick', {rx: 2}); } const a = slot(first)[0] + tile / 2, b = slot(first + n)[0] + tile / 2, y = ry - 5; pen.path(`M${num(a)} ${y}C${num(a)} ${y - 26} ${num(b)} ${y - 26} ${num(b)} ${y}`, 'pr-hop'); pen.text((a + b) / 2, y - 27, `${n} places`, 'm-param m-strong', {size: m.font, value: 'far'}); }
    }
  };
});
