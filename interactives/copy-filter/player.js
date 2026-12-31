// Learning a kernel: nine random numbers become the hidden filter, from its picture and map alone.
//
// One picture goes through two filters. The hidden one gives the target map, ours gives another. The
// tracked object is our filter with its map. Its nine numbers follow gradient descent on the mean
// squared difference of the two maps, computed step by step here. The hidden filter is the
// chapter's; the picture is one handbag at half size.
window.BookScene('copy-filter-excerpt', ({root, numbers, span, clamp01, num}) => {
  const [side] = numbers('side'), image = [...root.dataset.image].map(c => parseInt(c, 16) / 15), hidden = numbers('hidden'), start = numbers('start'), [rate] = numbers('rate'), [last] = numbers('steps'), out = side - 2, patches = [];
  for (let r = 0; r < out; r++) for (let c = 0; c < out; c++) patches.push(hidden.map((_, i) => image[(r + Math.floor(i / 3)) * side + c + i % 3]));
  const map = k => patches.map(p => p.reduce((sum, v, i) => sum + v * k[i], 0)), target = map(hidden), slope = k => { const miss = map(k).map((v, n) => v - target[n]); return k.map((_, i) => 2 * patches.reduce((sum, p, n) => sum + p[i] * miss[n], 0) / patches.length); };
  // The same gradient from two small tables, so a thousand steps take no time.
  const cross = hidden.map((_, i) => hidden.map((__, j) => 2 * patches.reduce((sum, p) => sum + p[i] * p[j], 0) / patches.length)), path = [start]; for (let n = 0; n < last; n++) { const k = path[n], d = k.map((v, i) => v - hidden[i]); path.push(k.map((v, i) => v - rate * cross[i].reduce((sum, a, j) => sum + a * d[j], 0))); }
  const at = e => e <= 0 ? 0 : Math.min(last, Math.round(10 ** e)), top = Math.log10(last), miss = k => { const m = map(k); return Math.sqrt(m.reduce((sum, v, n) => sum + (v - target[n]) ** 2, 0) / m.length); }, most = Math.max(...target.map(Math.abs)), minus = t => t.replace('-', '−'), show = v => minus(String(Number((Math.abs(v) < 0.05 ? 0 : v).toFixed(1)))), comma = n => String(n).replace(/\B(?=(\d{3})+$)/g, ','), small = v => v >= 0.1 ? v.toFixed(2) : v.toFixed(3), far = Math.max(...path[last].map((v, i) => Math.abs(v - hidden[i])));
  const steps = [
    {name: 'Predict', caption: 'A hidden filter turned this picture into a map. Can we learn its nine numbers?'},
    {name: 'Guess', caption: 'Start with nine random numbers. Our map looks nothing like the target.'},
    {name: 'Compare', caption: 'The difference between the two maps tells each number which way to move.'},
    {name: 'Repeat', caption: 'Take many small steps. Our map comes closer to the target, and so do the numbers.'},
    {name: 'Uncover', caption: `After ${comma(last)} steps every number is within ${(Math.ceil(far * 100) / 100).toFixed(2)} of the hidden one.`},
    {name: 'Takeaway', caption: 'A filter need not be designed by hand. Examples of its work can teach it.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 342], font: 16, picture: [12, 110, 10], filter: [218, [42, 212], 40], maps: [414, [42, 212], 10], notes: [566, 236, 138]},
      narrow: {viewBox: [330, 458], font: 13.5, picture: [6, 28, 8], filter: [6, [181, 333], 38], maps: [204, [178, 330], 10], notes: [150, 40, 170]}
    },
    lit: {'cf-compare': [2], 'cf-step': [3]},
    state: (step, f) => ({e: step < 3 ? 0 : step === 3 ? top * clamp01((f - 0.04) / 0.82) : top, ours: step === 0 ? 0 : 1, arrows: step === 2 ? span(f, 0.1, 0.4) : 0, open: step < 4 ? 0 : step === 4 ? span(f, 0.1, 0.4) : 1, asked: step === 0}),
    dial: {value: s => s.e, set: (s, e) => ({e, ours: 1, arrows: 0, open: 1, asked: false}), text: e => `${comma(at(e))} steps`},
    publish: s => ({step: at(s.e), exponent: num(s.e), filter: JSON.stringify(path[at(s.e)].map(v => Number(v.toFixed(6))))}),
    label: s => `A picture and the target map of a hidden filter.` + (s.ours ? ` After ${at(s.e)} steps our filter is ${path[at(s.e)].map(show).join(', ')}, and the typical difference between the maps is ${small(miss(path[at(s.e)]))}.` : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, n = at(s.e), ours = path[n], [px, py, pc] = m.picture, [fx, fys, fc] = m.filter, [mx, mys, mc] = m.maps, title = (x, y, text, cls = 'm-strong') => pen.text(x, y - 9, text, cls, {anchor: 'start', size: m.font});
      title(px, py, 'picture', 'm-input m-strong'); image.forEach((v, i) => { if (v) pen.rect(px + i % side * pc, py + Math.floor(i / side) * pc, pc, pc, 'cf-ink', {'fill-opacity': num(v)}); }); pen.rect(px, py, side * pc, side * pc, 'cf-frame');
      const field = (y, list, id) => { list.forEach((v, i) => { const a = Math.min(1, Math.abs(v) / most); if (a > 0.02) pen.rect(mx + i % out * mc, y + Math.floor(i / out) * mc, mc, mc, v > 0 ? 'cf-up' : 'cf-down', {'fill-opacity': num(Number(a.toFixed(3))), 'data-mark': `${id}-${i}`}); }); pen.rect(mx, y, out * mc, out * mc, 'cf-frame'); };
      const lift = s.arrows > 0 ? 8 * Math.min(1, 2 * s.arrows) : 0, filter = (y, k, id, covered, up = 0) => { k.forEach((v, i) => { const x = fx + i % 3 * fc, yy = y + Math.floor(i / 3) * fc, a = Math.min(1, Math.abs(v) / 2); pen.rect(x, yy, fc, fc, 'cf-cell'); if (!covered) pen.rect(x, yy, fc, fc, v > 0 ? 'cf-up' : 'cf-down', {'fill-opacity': num(0.75 * a)}); pen.text(x + fc / 2, yy + fc / 2 + 6 - up, covered ? '?' : show(v), a > 0.72 && !covered ? 'cf-on m-strong' : 'm-strong', {size: wide ? 16 : 14.5, value: `${id}-${i}`}); }); pen.rect(fx, y, 3 * fc, 3 * fc, 'cf-frame'); };
      const lane = (i, on) => { const y = fys[i] + 1.5 * fc, cls = on ? 'cf-lane is-on' : 'cf-lane'; if (wide) { pen.path(`M${px + side * pc + 8} ${py + side * pc / 2}L${fx - 30} ${y}`, on ? 'cf-wire is-on' : 'cf-wire'); pen.arrow(fx - 30, y, fx - 6, y, cls, {head: 10}); } pen.arrow(fx + 3 * fc + 8, y, mx - 8, y, cls, {head: 10}); };
      lane(0, true); title(fx, fys[0], 'hidden filter'); filter(fys[0], hidden, 'hidden', s.open < 0.5); title(mx, mys[0], 'target map', 'm-target m-strong'); field(mys[0], target, 'target');
      title(fx, fys[1], 'our filter', 'm-param m-strong'); title(mx, mys[1], 'our map', 'm-pred m-strong'); lane(1, s.ours > 0);
      if (s.ours) { filter(fys[1], ours, 'ours', false, lift); field(mys[1], map(ours), 'map'); } else { pen.rect(fx, fys[1], 3 * fc, 3 * fc, 'cf-frame is-open'); pen.rect(mx, mys[1], out * mc, out * mc, 'cf-frame is-open'); pen.text(fx + 1.5 * fc, fys[1] + 1.5 * fc + 12, '?', 'm-strong', {size: 32}); }
      if (s.arrows > 0) { const g = slope(ours), big = Math.max(...g.map(Math.abs)); g.forEach((v, i) => { const x = fx + (i % 3 + 0.5) * fc, mid = fys[1] + (Math.floor(i / 3) + 0.76) * fc, long = (3.2 + 4.2 * Math.abs(v) / big) * s.arrows * Math.sign(-v); pen.arrow(x, mid + long, x, mid - long, 'cf-move', {head: 8, 'data-mark': `move-${i}`, 'data-up': long > 0 ? 1 : 0}); }); }
      if (s.ours) { const [nx, ny, long] = m.notes, d = miss(ours), full = miss(start); pen.text(nx, ny, 'steps', 'm-note', {anchor: 'start', size: m.font}); pen.text(nx, ny + 27, comma(n), 'm-strong', {anchor: 'start', size: 24, value: 'step'}); const y = ny + (wide ? 56 : 54); pen.text(nx, y, wide ? 'typical difference' : 'difference of the maps', 'm-note', {anchor: 'start', size: m.font}); pen.rect(nx, y + 8, long, 14, 'cf-track', {rx: 2}); pen.rect(nx, y + 8, long * Math.min(1, d / full), 14, 'cf-miss', {rx: 2, 'data-mark': 'miss'}); pen.text(nx, y + (wide ? 44 : 42), small(d), 'm-loss m-strong', {anchor: 'start', size: wide ? 19 : 17, value: 'miss'}); }
    }
  };
});
