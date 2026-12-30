// Zero-shot naming: the classes are sentences, and the nearest one names the picture.
//
// A picture and a few descriptions are arrows on one half circle. The tracked object is the list
// of descriptions with their shares. All angles are made up; cosines and shares are computed from
// them with the temperature in data-*.
window.BookScene('name-it-excerpt', ({root, numbers, span, num}) => {
  const names = root.dataset.names.split(' '), angles = numbers('angles'), [picture] = numbers('picture'), [heat] = numbers('heat'), old = names.length - 1, last = names[old];
  const near = (turn, i) => Math.cos((turn - angles[i]) * Math.PI / 180), shares = (turn, count) => { const e = angles.slice(0, count).map((_, i) => Math.exp(near(turn, i) / heat)), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); }, percent = p => p < 0.005 ? '0%' : `${Math.round(100 * p)}%`, best = p => p.indexOf(Math.max(...p)), before = shares(picture, old), full = shares(picture, old + 1);
  const steps = [
    {name: 'Predict', caption: 'A picture and three descriptions. Can a model name the picture without new training?'},
    {name: 'Nearest', caption: `All are arrows on one circle. The nearest description wins: ${names[best(before)]}, with ${percent(before[best(before)])}.`},
    {name: 'Missing', caption: `But the picture shows a ${last}. ${percent(before[best(before)])} only means the best of these three.`},
    {name: 'Add a sentence', caption: `Write one more description. No weight changes, and the picture is now called a ${last}.`},
    {name: 'Shares', caption: `The ${names[best(before)]} fell from ${percent(before[best(before)])} to ${percent(full[best(before)])}, although neither its arrow nor the picture moved.`},
    {name: 'Takeaway', caption: 'The classes are sentences. The answer is always one of those on the list.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 318], font: 16, center: [232, 286], r: 170, list: [452, 66, 58, 250], label: 17},
      narrow: {viewBox: [330, 408], font: 13.5, center: [174, 168], r: 118, list: [6, 226, 48, 318], label: 14.5}
    },
    lit: {'ni-choosing': [1], 'ni-listing': [2, 3, 4]},
    state: (step, f) => ({turn: picture, count: step < 3 ? old : old + 1, shown: step === 0 ? 0 : step === 1 ? span(f, 0.3, 0.6) : 1, fresh: step < 3 ? 0 : step === 3 ? span(f, 0.05, 0.35) : 1, was: step === 4, asked: step === 0, truth: step === 2}),
    dial: {value: s => s.turn, set: (s, turn) => ({turn, count: old + 1, shown: 1, fresh: 1, was: false, asked: false, truth: false}), text: turn => `${Math.round(turn)}°`},
    publish: s => { const p = shares(s.turn, s.count); return {turn: s.turn, winner: s.shown === 1 ? names[best(p)] : '', share: p[best(p)]}; },
    label: s => { const p = shares(s.turn, s.count); return `A picture and ${s.count} descriptions as arrows on a half circle.` + (s.shown === 1 ? ` ${names.slice(0, s.count).map((n, i) => `${n} ${percent(p[i])}`).join(', ')}. The picture is called a ${names[best(p)]}.` : ''); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [cx, cy] = m.center, at = (deg, r) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)], p = shares(s.turn, s.count), win = best(p), [lx, ly, pitch, long] = m.list;
      const arc = Array.from({length: 61}, (_, i) => at(3 * i, m.r).map(num).join(' ')); pen.path(`M${arc.join('L')}`, 'ni-rim'); pen.line(cx - m.r, cy, cx + m.r, cy, 'm-axis');
      names.slice(0, s.count).forEach((name, i) => { const seen = i === old ? s.fresh : 1, chosen = s.shown === 1 && i === win, [x, y] = at(angles[i], m.r - 2), [tx, ty] = at(angles[i], m.r + 13), cos = Math.cos(angles[i] * Math.PI / 180); pen.arrow(cx, cy, cx + (x - cx) * Math.max(0.12, seen), cy + (y - cy) * Math.max(0.12, seen), `ni-arrow${i === old ? ' is-new' : ''}${chosen ? ' is-chosen' : ''}`, {head: 9, opacity: seen, 'data-mark': `arrow-${i}`}); pen.text(tx, ty + 5, name, `m-strong ${i === old ? 'm-param' : 'm-input'}`, {anchor: cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle', size: m.label, opacity: seen}); });
      const [px, py] = at(s.turn, m.r - 26); pen.arrow(cx, cy, px, py, 'ni-arrow is-picture', {head: 13, 'data-mark': 'picture'}); const [qx, qy] = at(s.turn, m.r * 0.42), flip = Math.cos(s.turn * Math.PI / 180) < 0; pen.text(qx + (flip ? -12 : 12), qy + 16, 'picture', 'm-pred m-strong ni-halo', {anchor: flip ? 'end' : 'start', size: m.label}); pen.circle(cx, cy, 5, 'ni-hub');
      pen.text(lx, ly - (wide ? 34 : 28), wide ? 'shares among the descriptions' : 'shares of the descriptions', 'm-note', {anchor: 'start', size: wide ? 15 : 13});
      names.slice(0, s.count).forEach((name, i) => { const seen = i === old ? s.fresh : 1, y = ly + i * pitch, chosen = s.shown === 1 && i === win; pen.text(lx, y, `“a photo of a ${name}”`, chosen ? 'm-strong' : 'm-note', {anchor: 'start', size: m.font, opacity: seen}); pen.rect(lx, y + 8, long, 16, 'ni-track', {rx: 2, opacity: seen}); if (s.shown > 0) { pen.rect(lx, y + 8, num(long * p[i] * s.shown), 16, `ni-bar${chosen ? ' is-chosen' : ''}`, {rx: 2, opacity: seen, 'data-mark': `share-${i}`}); pen.text(lx + long, y, percent(p[i]), 'm-strong', {anchor: 'end', size: wide ? 18 : 15.5, opacity: seen, value: `share-${i}`}); }
        if (s.was && i < old) { const x = lx + long * before[i]; pen.line(num(x), y + 4, num(x), y + 28, 'ni-was', {'data-mark': `was-${i}`}); } });
      if (s.was) pen.text(lx + long * before[best(before)] - 7, ly + 21, 'before', 'm-note', {anchor: 'end', size: wide ? 14.5 : 13}); if (s.asked) pen.text(lx + long / 2, ly + 3 * pitch + 14, '?', 'm-strong', {size: 32}); if (s.truth) pen.text(lx, ly + 3 * pitch + (wide ? 8 : 4), `in truth: a ${last}, not on the list`, 'm-loss m-strong', {anchor: 'start', size: m.font, value: 'truth'});
    }
  };
});
