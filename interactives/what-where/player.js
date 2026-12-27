// Channels keep what was found; pooling keeps roughly where.
//
// One square, two edge detectors, two feature maps, each max-pooled on its own. The tracked
// objects are two places on the square, one on its side and one on its top, marked in every
// picture. The panel's data-* attributes hold the square, the kernel and the two places; the
// maps are computed here as |kernel * image| with one pixel of padding, as the chapter does.
window.BookScene('what-where-excerpt', ({root, numbers, span, clamp01}) => {
  const [size] = numbers('size'), [from, to] = numbers('square'), kernel = numbers('kernel'), [pool] = numbers('pool'), spots = numbers('probes');
  const half = size / pool, inside = (r, c) => r >= from && r < to && c >= from && c < to ? 1 : 0;
  const transpose = kernel.map((_, i) => kernel[(i % 3) * 3 + Math.floor(i / 3)]);
  const detect = weights => Array.from({length: size}, (_, r) => Array.from({length: size}, (_, c) =>
    Math.abs(weights.reduce((sum, w, i) => sum + w * inside(r + Math.floor(i / 3) - 1, c + (i % 3) - 1), 0))));
  const maps = [detect(kernel), detect(transpose)];
  const pooled = maps.map(map => Array.from({length: half}, (_, r) => Array.from({length: half}, (_, c) => {
    let best = 0;
    for (let i = 0; i < pool; i++) for (let j = 0; j < pool; j++) best = Math.max(best, map[r * pool + i][c * pool + j]);
    return best;
  })));
  const most = Math.max(...maps.flat(2));
  const places = [{name: 'side', row: spots[0], col: spots[1]}, {name: 'top', row: spots[2], col: spots[3]}];
  const at = (map, p) => map[Math.floor(p.row / pool)][Math.floor(p.col / pool)];
  const names = ['vertical edges', 'horizontal edges'];
  const steps = [
    {name: 'Predict', caption: 'Two edge detectors, then pooling. Can side and top still be told apart?'},
    {name: 'Vertical', caption: 'The first detector responds to vertical edges: the two sides.'},
    {name: 'Horizontal', caption: 'The second responds to horizontal edges: the top and the bottom.'},
    {name: 'Pool', caption: 'Max pooling keeps the strongest value in each 2 × 2 block of each map.'},
    {name: 'Compare', caption: 'At the side only the first map is on. At the top, only the second.'},
    {name: 'Takeaway', caption: 'Channels keep what was found. Pooling keeps only roughly where.'}
  ];
  return {
    steps, shown: 3,
    modes: {
      wide: {viewBox: [713, 334], font: 15, side: 112, image: [14, 113], maps: [[216, 28], [216, 198]], pools: [[418, 56], [418, 226]]},
      narrow: {viewBox: [330, 430], font: 13.5, side: 116, image: [107, 24], maps: [[24, 170], [190, 170]], pools: [[53, 328], [219, 328]]}
    },
    lit: {'ww-channels': [4, 5], 'ww-pool': [3, 5]},
    state: (step, f) => ({
      found: [step > 1 ? 1 : step === 1 ? clamp01((f - 0.05) / 0.7) : 0, step > 2 ? 1 : step === 2 ? clamp01((f - 0.05) / 0.7) : 0],
      pool: step > 3 ? 1 : step === 3 ? clamp01((f - 0.05) / 0.75) : 0,
      read: step > 4 ? 1 : step === 4 ? span(f, 0.05, 0.35) : 0
    }),
    publish: s => ({pooled: s.pool === 1 ? JSON.stringify(places.map(p => pooled.map(map => at(map, p)))) : 'none'}),
    label: s => `A bright square on a ${size} by ${size} image.` + (s.found[0] === 1 ? ' The first map is bright along its left and right sides.' : '')
      + (s.found[1] === 1 ? ' The second map is bright along its top and bottom.' : '') + (s.pool === 1 ? ` Each map is pooled to ${half} by ${half}.` : '')
      + (s.read === 1 ? places.map(p => ` At the ${p.name}, the pooled maps read ${pooled.map(map => at(map, p)).join(' and ')}.`).join('') : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, side = m.side, unit = side / size, small = side / 2, block = small / half;
      const frame = ([x, y], cls, width = side) => pen.rect(x, y, width, width, cls);
      const cells = ([x, y], grid, step, done, mark) => {
        const last = Math.floor(grid.length * done + 1e-9);
        for (let r = 0; r < last; r++) {
          // Runs of equal value become one rectangle, so a map is a few dozen marks.
          for (let c = 0; c < grid.length;) {
            let end = c; while (end < grid.length && grid[r][end] === grid[r][c]) end++;
            if (grid[r][c] > 0) pen.rect(x + c * step, y + r * step, (end - c) * step, step, 'ww-on', {'fill-opacity': 0.12 + 0.88 * grid[r][c] / most});
            c = end;
          }
        }
        if (done > 0 && done < 1) pen.line(x, y + last * step, x + grid.length * step, y + last * step, 'ww-scan', {'data-mark': mark});
      };
      const [ix, iy] = m.image;
      frame(m.image, 'ww-frame'); pen.rect(ix + from * unit, iy + from * unit, (to - from) * unit, (to - from) * unit, 'ww-square');
      pen.text(ix + side / 2, iy - 9, 'image', 'm-strong');
      m.maps.forEach((origin, i) => {
        frame(origin, s.found[i] > 0 ? 'ww-frame' : 'ww-frame is-empty');
        cells(origin, maps[i], unit, s.found[i], `scan-${i}`);
        pen.text(origin[0] + side / 2, origin[1] - 9, names[i], 'm-pred m-strong', {opacity: s.found[i] > 0 ? 1 : 0.45});
        if (wide) pen.arrow(ix + side + 12, iy + side / 2 + (i ? 14 : -14), origin[0] - 10, origin[1] + side / 2, 'ww-arrow', {opacity: s.found[i] > 0 ? 1 : 0.25});
        const target = m.pools[i];
        frame(target, s.pool > 0 ? 'ww-frame' : 'ww-frame is-empty', small);
        cells(target, pooled[i], block, s.pool, `pool-${i}`);
        if (wide) { pen.arrow(origin[0] + side + 14, origin[1] + side / 2, target[0] - 12, target[1] + small / 2, 'ww-arrow', {opacity: s.pool > 0 ? 1 : 0.25}); pen.text((origin[0] + side + target[0]) / 2, origin[1] + side / 2 - 12, 'pool', 'm-note', {size: 14, opacity: s.pool > 0 ? 1 : 0.4}); }
      });
      m.maps.forEach(([x, y], i) => {
        if (s.found[i] === 1) pen.text(wide ? x + side / 2 : x + side / 2, y + side + 17, `${size} × ${size}`, 'm-note', {size: 13});
        const [px, py] = m.pools[i];
        if (s.pool === 1) pen.text(px + small / 2, py + small + 17, `${half} × ${half}`, 'm-note', {size: 13});
      });
      if (s.read > 0) {
        const ring = ([x, y], along, down, cls) => pen.circle(x + along, y + down, 6, cls, {opacity: s.read});
        places.forEach((p, k) => {
          ring(m.image, p.col * unit, p.row * unit, `ww-ring is-${k}`);
          m.pools.forEach(origin => ring(origin, (Math.floor(p.col / pool) + 0.5) * block, (Math.floor(p.row / pool) + 0.5) * block, `ww-ring is-${k}`));
        });
        if (wide) {
          places.forEach((p, k) => {
            const x = 560 + k * 84;
            pen.text(x, 44, p.name, `m-strong ww-text-${k}`, {opacity: s.read, size: 16});
            pooled.forEach((map, i) => { const v = at(map, p); pen.text(x, m.pools[i][1] + small / 2 + 10, String(v), v ? `m-strong ww-text-${k}` : 'm-note', {size: 28, opacity: s.read, value: `${p.name}-${i}`}); });
          });
        } else {
          places.forEach((p, k) => {
            pen.text(ix + (k ? side / 2 : -10), iy + (k ? from * unit - 12 : side / 2 + 5), k ? '' : p.name, `m-strong ww-text-${k}`, {anchor: k ? 'middle' : 'end', opacity: s.read});
            if (k) pen.text(ix + side + 10, iy + from * unit + 5, p.name, `m-strong ww-text-${k}`, {anchor: 'start', opacity: s.read});
            pooled.forEach((map, i) => { const v = at(map, p); pen.text(m.pools[i][0] + small / 2 + (k ? 32 : -32), m.pools[i][1] + small + 38, `${p.name} ${v}`, v ? `m-strong ww-text-${k}` : 'm-note', {size: 15, opacity: s.read, value: `${p.name}-${i}`}); });
          });
        }
      }
    }
  };
});
