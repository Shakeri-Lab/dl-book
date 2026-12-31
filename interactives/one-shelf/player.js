// Shape and strides: a table is a way of reading one row of memory.
//
// Above, the memory: twelve numbers in one row, which never move. Below, the table that is read
// from them. The tracked object is the reader, marked in both. The table is the last two axes of
// the appendix's tensor; every place in memory is row times one stride plus column times the other.
window.BookScene('one-shelf-excerpt', ({numbers, span, clamp01, num}) => {
  const [rows, cols] = numbers('shape'), many = rows * cols, order = []; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) order.push(r * cols + c);
  const steps = [
    {name: 'Predict', caption: `Transpose a table of ${many} numbers. How many of them move in memory?`},
    {name: 'Strides', caption: `In memory the table is one row. A step right jumps 1, a step down ${cols}.`},
    {name: 'Transpose', caption: `The transpose only swaps the two jumps: right is now ${cols}, down is 1. Nothing moves.`},
    {name: 'Read', caption: 'Reading the new table line by line now jumps back and forth through memory.'},
    {name: 'Copy', caption: 'A flat view needs steps of 1, so view refuses. reshape writes a new row.'},
    {name: 'Takeaway', caption: 'Shape and strides are a way of reading. The numbers stay where they are.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 16, row: [32, 88, 54, 30], fresh: 152, table: [32, 200, 46, 31], notes: [330, 222, 32], lift: 9.5},
      narrow: {viewBox: [330, 366], font: 13.5, row: [9, 78, 26, 26], fresh: 136, table: [9, 186, 36, 30], notes: [172, 206, 28], lift: 6.6}
    },
    lit: {'os-jumps': [1, 2], 'os-reading': [3]},
    state: (step, f) => ({turn: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.6) : 1, jumps: step === 0 ? 0 : step === 1 ? 2 * clamp01((f - 0.08) / 0.6) : step === 2 ? 2 : 0, walk: step < 3 ? -1 : step === 3 ? (many - 1) * clamp01((f - 0.05) / 0.8) : many - 1, copy: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.65) : step === 5 ? 1 : 0, asked: step === 0}),
    dial: {value: s => Math.max(0, Math.floor(s.walk + 1e-9)), set: (s, k) => ({turn: 1, jumps: 0, walk: Math.round(k), copy: 0, asked: false}), text: k => `number ${Math.round(k) + 1} is at place ${order[Math.round(k)]}`},
    publish: s => ({walk: Math.max(0, Math.floor(s.walk + 1e-9)), place: s.walk < 0 ? '' : order[Math.floor(s.walk + 1e-9)], turned: s.turn}),
    label: s => `Twelve numbers in one row of memory, read as a table of ${s.turn > 0.5 ? `${cols} rows and ${rows}` : `${rows} rows and ${cols}`} columns.` + (s.walk >= 0 ? ` Line by line, the reader visits the places ${order.slice(0, Math.floor(s.walk + 1e-9) + 1).join(', ')}.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [x0, y0, w, h] = m.row, [tx, ty, tw, th] = m.table, M = k => x0 + (k + 0.5) * w, turned = s.turn >= 0.5, right = turned ? cols : 1, down = turned ? 1 : cols, at = Math.floor(s.walk + 1e-9), here = at >= 0 ? order[at] : -1;
      const arc = (a, b, cls, y = y0, opacity = 1, id) => { const x1 = M(a), x2 = M(b), top = y - 5 - Math.abs(b - a) * m.lift - 6; pen.path(`M${num(x1)} ${y - 3}Q${num((x1 + x2) / 2)} ${num(2 * top - y + 3)} ${num(x2)} ${y - 3}`, cls, {opacity, 'data-mark': id}); };
      pen.text(x0, 18, 'memory', 'm-strong', {anchor: 'start', size: wide ? 18 : 15.5});
      for (let k = 0; k < many; k++) { pen.rect(x0 + k * w + 1.5, y0, w - 3, h, k === here ? 'os-place is-here' : 'os-place', {rx: 4, 'data-mark': `memory-${k}`}); pen.text(M(k), y0 + h / 2 + 6, String(k), 'm-strong', {size: wide ? 17 : 14.5, value: `memory-${k}`}); }
      // The table: each number flies from (row, column) to (column, row), while its place in memory stays.
      for (let k = 0; k < many; k++) { const r = Math.floor(k / cols), c = k % cols, x = tx + (c + (r - c) * s.turn) * tw, y = ty + (r + (c - r) * s.turn) * th; pen.rect(x + 1.5, y + 1.5, tw - 3, th - 3, k === here ? 'os-cell is-here' : 'os-cell', {rx: 4, 'data-mark': `cell-${k}`}); pen.text(x + tw / 2, y + th / 2 + 6, String(k), 'm-strong', {size: wide ? 17 : 14.5}); }
      const [nx, ny, line] = m.notes, settled = s.turn === 0 || s.turn === 1, name = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`; pen.text(nx, ny, s.copy === 1 ? wide ? 'reshape: a new row, steps of 1' : 'reshape: a new row' : wide ? `table of ${turned ? cols : rows} rows, ${turned ? rows : cols} columns` : `shape (${turned ? `${cols}, ${rows}` : `${rows}, ${cols}`})`, s.copy === 1 ? 'm-pred m-strong' : 'm-strong', {anchor: 'start', size: wide ? 18 : 15, value: 'shape'});
      if (s.jumps >= 1 && settled || s.walk >= 0) pen.text(nx, ny + line, `${wide ? 'one step ' : ''}right: ${name(right, 'place')}`, 'm-param m-strong', {anchor: 'start', size: wide ? 18 : 15, value: 'right'}); if (s.jumps >= 2 && settled || s.walk >= 0) pen.text(nx, ny + 2 * line, `${wide ? 'one step ' : ''}down: ${name(down, 'place')}`, 'm-input m-strong', {anchor: 'start', size: wide ? 18 : 15, value: 'down'});
      if (s.jumps > 0 && settled) {
        const one = Math.min(1, s.jumps), two = Math.max(0, s.jumps - 1); arc(0, right, 'os-arc is-right', y0, one === 1 ? 1 : 0.35, 'jump-right'); if (two > 0) arc(0, down, 'os-arc is-down', y0, two === 1 ? 1 : 0.35, 'jump-down');
        // The neighbor to the right and the one below wear the same outline in the table and in memory.
        const mark = (k, x, y, cls, on) => { if (on <= 0) return; pen.rect(M(k) - w / 2 + 1.5, y0, w - 3, h, `os-mark ${cls}`, {rx: 4, opacity: on, 'data-mark': `mark-${cls}`}); pen.rect(tx + x * tw + 1.5, ty + y * th + 1.5, tw - 3, th - 3, `os-mark ${cls}`, {rx: 4, opacity: on}); }; mark(right, 1, 0, 'is-right', one); mark(down, 0, 1, 'is-down', two);
      }
      if (s.walk >= 0) for (let k = 0; k < Math.min(many - 1, Math.ceil(s.walk - 1e-9)); k++) arc(order[k], order[k + 1], order[k + 1] > order[k] ? 'os-arc is-right' : 'os-arc is-back', y0, s.copy > 0 ? 0.3 : k < s.walk - 1e-9 ? 0.85 : 0.3, `read-${k}`);
      if (s.copy > 0) { const y = m.fresh; order.forEach((k, i) => { const x = M(k) + (M(i) - M(k)) * s.copy, yy = y0 + (y - y0) * s.copy; if (s.copy === 1) pen.line(M(k), y0 + h + 2, M(i), y - 2, 'os-link'); pen.rect(x - w / 2 + 1.5, yy, w - 3, h, 'os-place is-new', {rx: 4, 'data-mark': `fresh-${i}`}); pen.text(x, yy + h / 2 + 6, String(k), 'm-strong', {size: wide ? 17 : 14.5, value: `fresh-${i}`}); }); }
      if (s.asked) pen.text(nx + (wide ? 90 : 60), ny + 2 * line + 6, '?', 'm-strong', {size: 34});
    }
  };
});
