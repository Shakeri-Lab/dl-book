// Through LeNet, the maps get smaller and more numerous; then dense layers decide.
//
// The tracked object is the data on its way from one image to ten scores. The panel's data-*
// attributes hold the chapter's layers; every size is computed here with its size formula.
window.BookScene('lenet-flow-excerpt', ({numbers, span}) => {
  const [depth, start] = numbers('input'), convs = numbers('convs'), [pool] = numbers('pool'), head = numbers('head'), out = (n, k, p, s) => Math.floor((n + 2 * p - k) / s) + 1;
  const maps = [{n: depth, size: start}], ops = [];
  for (let i = 0; i < convs.length; i += 3) { const [count, k, p] = convs.slice(i, i + 3), last = maps[maps.length - 1].size, size = out(last, k, p, 1); maps.push({n: count, size}, {n: count, size: out(size, pool, 0, pool)}); ops.push(['conv', `${count} kernels`], ['pooling', '']); }
  const final = maps[maps.length - 1], flat = final.n * final.size ** 2, lengths = [flat, ...head];
  const steps = [
    {name: 'Predict', caption: `An image of ${start} × ${start} pixels goes in, ten scores come out. What happens between?`},
    {name: 'First kernels', caption: `${maps[1].n} kernels write ${maps[1].n} maps. Padding keeps their size at ${maps[1].size} × ${maps[1].size}.`},
    {name: 'Pooling', caption: `Pooling halves every map to ${maps[2].size} × ${maps[2].size}.`},
    {name: 'Again', caption: `${maps[3].n} kernels write ${maps[3].n} smaller maps, and pooling halves them to ${maps[4].size} × ${maps[4].size}.`},
    {name: 'Dense layers', caption: `That leaves ${flat} numbers. Three dense layers turn them into ${head[head.length - 1]} scores.`},
    {name: 'Takeaway', caption: 'The maps get smaller and more numerous, then dense layers decide.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 350], font: 15, maps: [[56, 92], [210, 92], [368, 92], [512, 92], [652, 92]], scale: 2.7, sheet: 3.4, rows: false, bars: [[70, 282], [260, 282], [450, 282], [620, 282]], tall: 100},
      narrow: {viewBox: [330, 560], font: 13.5, maps: [[52, 46], [52, 142], [52, 232], [52, 302], [52, 360]], scale: 2.3, sheet: 2.2, rows: true, bars: [[52, 414], [52, 456], [52, 494], [52, 530]], tall: 26}
    },
    lit: {'lf-shape': [1, 2, 3]},
    state: (step, f) => ({maps: step === 0 ? 1 : step === 1 ? 1 + span(f, 0.05, 0.5) : step === 2 ? 2 + span(f, 0.05, 0.5) : step === 3 ? 3 + span(f, 0.03, 0.35) + span(f, 0.45, 0.8) : 5, bars: step < 4 ? 0 : step === 4 ? span(f, 0.03, 0.25) + span(f, 0.3, 0.45) + span(f, 0.5, 0.65) + span(f, 0.7, 0.85) : 4}),
    publish: s => ({maps: Math.floor(s.maps + 1e-9), bars: Math.floor(s.bars + 1e-9)}),
    label: s => `The data so far: ${maps.slice(0, Math.floor(s.maps + 1e-9)).map(v => `${v.n} by ${v.size} by ${v.size}`).join(', ')}` + (s.bars >= 1 ? `, then ${lengths.slice(0, Math.floor(s.bars + 1e-9)).join(', ')} numbers.` : '.'),
    picture(s, m, pen, step) {
      const newest = s.bars ? -1 : Math.ceil(s.maps - 1e-9) - 1;
      maps.forEach((v, i) => {
        const grow = Math.max(0, Math.min(1, s.maps - i)); if (grow <= 0) return;
        const [cx, cy] = m.maps[i], side = v.size * m.scale, spread = (v.n - 1) * m.sheet, x0 = cx - (side + spread) / 2, y0 = cy - (side - spread * 0.6) / 2, now = i === newest && step;
        for (let k = v.n - 1; k >= 0; k--) { if (k > (v.n - 1) * grow) continue; pen.rect(x0 + k * m.sheet, y0 - k * m.sheet * 0.6, side, side, i ? 'lf-map' : 'lf-image', {'data-mark': `sheet-${i}`}); }
        if (!m.rows) { const base = 162; pen.text(cx, base, i ? `${v.n} maps` : `${v.n} image`, now ? 'm-pred m-strong' : i ? 'm-pred' : 'm-input m-strong', {value: `count-${i}`}); pen.text(cx, base + 20, `${v.size} × ${v.size}`, now ? 'm-pred m-strong' : i ? 'm-pred' : 'm-input m-strong', {value: `size-${i}`}); }
        else pen.text(128, cy + 5, i ? `${v.n} maps, ${v.size} × ${v.size}` : `${v.n} image, ${v.size} × ${v.size}`, now ? 'm-pred m-strong' : i ? 'm-pred' : 'm-input m-strong', {anchor: 'start', size: 15, value: `count-${i}`});
        if (!i) return;
        const [name, detail] = ops[i - 1], [px, py] = m.maps[i - 1];
        if (!m.rows) { const reach = j => (maps[j].size * m.scale + (maps[j].n - 1) * m.sheet) / 2, a = px + reach(i - 1) + 8, b = cx - reach(i) - 8; pen.arrow(a, 100, b, 100, 'lf-arrow', {head: 9}); pen.text((a + b) / 2, 22, name, now ? 'm-strong' : 'm-note', {size: 14}); if (detail) pen.text((a + b) / 2, 40, detail, now ? 'm-param m-strong' : 'm-param', {size: 13}); }
        else { pen.text(290, cy + 5, name, now ? 'm-strong' : 'm-note', {anchor: 'middle', size: 13}); if (detail) pen.text(290, cy + 21, detail, 'm-param', {size: 13}); }
      });
      lengths.forEach((length, i) => {
        const grow = Math.max(0, Math.min(1, s.bars - i)); if (grow <= 0) return;
        const [cx, cy] = m.bars[i], last = i === lengths.length - 1, h = Math.max(3, length / flat * m.tall) * grow;
        if (!m.rows) { pen.rect(cx - 9, cy - h / 2, 18, h, 'lf-bar', {'data-mark': `bar-${i}`}); pen.text(cx + 18, cy + 6, `${length} ${last ? 'scores' : 'numbers'}`, i === 3 || step === 5 ? 'm-pred m-strong' : 'm-pred', {anchor: 'start', value: `length-${i}`}); if (i) { const before = m.bars[i - 1][0]; pen.arrow(before + 122, cy, cx - 16, cy, 'lf-arrow', {head: 9}); pen.text((before + 122 + cx - 16) / 2, cy - 14, 'dense', 'm-note', {size: 14}); } else pen.path(`M${m.maps[4][0]} 192V214H${cx}V${cy - m.tall / 2 - 8}`, 'lf-turn'); }
        else { const w = Math.max(3, length / flat * 88) * grow; pen.rect(cx - w / 2, cy - 7, w, 14, 'lf-bar', {'data-mark': `bar-${i}`}); pen.text(128, cy + 5, `${length} ${last ? 'scores' : 'numbers'}`, last ? 'm-pred m-strong' : 'm-pred', {anchor: 'start', size: 15, value: `length-${i}`}); pen.text(290, cy + 5, i ? 'dense' : 'flatten', 'm-note', {size: 13}); }
      });
      if (!m.rows && s.bars > 0) pen.text((m.maps[4][0] + m.bars[0][0]) / 2, 208, 'flatten: all numbers in one row', 'm-note', {size: 14});
    }
  };
});
