// Max pooling does not notice a shift, as long as the value stays inside its block.
//
// The tracked objects are the two values on the grid. The panel's data-* attributes hold the
// chapter's grid, its two values and the two shifts; every pooled map is computed here.
window.BookScene('pooling-bins-excerpt', ({numbers, span}) => {
  const [size] = numbers('size'), [block] = numbers('window'), flat = numbers('scene'), marks = [0, 1].map(i => ({r: flat[3 * i], c: flat[3 * i + 1], v: flat[3 * i + 2]})), right = numbers('right'), down = numbers('down'), n = size / block;
  const pool = shift => { const out = Array(n * n).fill(0); for (const {r, c, v} of marks) { const i = Math.floor((r + shift[0]) / block) * n + Math.floor((c + shift[1]) / block); out[i] = Math.max(out[i], v); } return out; };
  const home = pool([0, 0]), after = {right: pool(right), down: pool(down)}, list = v => `${v.slice(0, -1).join(', ')} and ${v[v.length - 1]}`;
  const steps = [
    {name: 'Predict', caption: 'Max pooling keeps the largest value of each block. Does it notice a small shift?'},
    {name: 'Pool', caption: `Each block passes on its largest value: ${list(home)}.`},
    {name: 'Shift right', caption: 'Move both values one cell right. They stay in their blocks, so nothing changes.'},
    {name: 'Shift down', caption: `Move them one cell down instead. The ${marks[0].v} enters another block, and the output changes.`},
    {name: 'Takeaway', caption: 'Pooling hides a small shift only while the value stays inside its block.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, grid: [16, 34, 66], out: [424, 60, 92], note: [516, 282]},
      narrow: {viewBox: [330, 490], font: 14, grid: [53, 26, 56], out: [89, 320, 76], note: [165, 484]}
    },
    lit: {'pb-block': [2, 3]},
    state: (step, f) => { const t = span(f, 0.12, 0.45), back = 1 - span(f, 0, 0.15); return {shift: step === 2 ? right.map(v => v * t) : step === 3 ? (f < 0.18 ? right.map(v => v * back) : down.map(v => v * span(f, 0.25, 0.55))) : step === 4 ? down : [0, 0], out: step === 0 ? null : step === 1 ? (f < 0.35 ? null : 'home') : step === 2 ? 'home' : step === 3 ? (f < 0.55 ? 'home' : 'down') : 'down', verdict: step === 2 && f >= 0.55 ? 'same' : step === 3 && f >= 0.6 || step === 4 ? 'changed' : null}; },
    publish: s => ({shift: s.shift.map(v => v.toFixed(3)).join(' '), pooled: s.out ? (s.out === 'home' ? home : after.down).join(' ') : 'none'}),
    label: s => `A 4 by 4 grid with the values ${marks[0].v} and ${marks[1].v}` + (s.out ? `. The four blocks pass on ${list(s.out === 'home' ? home : after.down)}.` : '.'),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [gx, gy, cell] = m.grid, [ox, oy, big] = m.out, side = size * cell;
      pen.text(gx, gy - 12, 'grid (empty cells are 0)', 'm-input m-strong', {anchor: 'start'});
      for (let i = 0; i < n * n; i++) pen.rect(gx + i % n * block * cell, gy + Math.floor(i / n) * block * cell, block * cell, block * cell, `pb-block-${i}`);
      for (let i = 1; i < size; i++) { pen.line(gx + i * cell, gy, gx + i * cell, gy + side, i % block ? 'pb-line' : 'pb-line is-block'); pen.line(gx, gy + i * cell, gx + side, gy + i * cell, i % block ? 'pb-line' : 'pb-line is-block'); }
      pen.rect(gx, gy, side, side, 'pb-frame');
      const [dr, dc] = s.shift, far = Math.abs(dr) + Math.abs(dc);
      marks.forEach(({r, c, v}, i) => { if (far > 0.02) { pen.rect(gx + c * cell + 6, gy + r * cell + 6, cell - 12, cell - 12, 'pb-from', {rx: 6}); } const x = gx + (c + dc) * cell + 6, y = gy + (r + dr) * cell + 6; pen.rect(x, y, cell - 12, cell - 12, 'pb-value', {rx: 6, 'data-mark': `value-${i}`}); pen.text(x + cell / 2 - 6, y + cell / 2 + 3, String(v), 'pb-on m-strong', {size: wide ? 26 : 23}); });
      const ax = gx + side, ay = gy + side; if (wide) { pen.arrow(ax + 26, gy + side / 2, ox - 24, gy + side / 2, 'pb-arrow', {head: 13}); pen.text((ax + ox) / 2, gy + side / 2 - 12, 'max', 'm-strong'); } else { pen.arrow(165, ay + 10, 165, oy - 24, 'pb-arrow', {head: 11}); pen.text(178, ay + 30, 'max', 'm-strong', {anchor: 'start'}); }
      const out = s.out === null ? null : s.out === 'home' ? home : after.down; pen.text(wide ? ox : ox + n * big, oy - 12, 'output', 'm-pred m-strong', {anchor: wide ? 'start' : 'end'});
      for (let i = 0; i < n * n; i++) { const x = ox + i % n * big, y = oy + Math.floor(i / n) * big, moved = out && s.verdict === 'changed' && out[i] !== home[i]; pen.rect(x, y, big, big, `pb-block-${i}`); pen.rect(x, y, big, big, moved ? 'pb-frame is-changed' : 'pb-frame', {'data-mark': moved ? 'changed' : undefined}); if (out) pen.text(x + big / 2, y + big / 2 + 9, String(out[i]), out[i] ? 'm-pred m-strong' : 'm-note', {size: wide ? 30 : 25, value: `out-${i}`}); if (moved) pen.text(x + big - 8, y + 18, `was ${home[i]}`, 'pb-was', {anchor: 'end', size: 13}); }
      if (s.verdict) pen.text(...m.note, s.verdict === 'same' ? 'same output as before' : 'two outputs changed', s.verdict === 'same' ? 'm-pred m-strong' : 'pb-was m-strong', {size: wide ? 18 : 15, value: 'verdict'});
    }
  };
});
