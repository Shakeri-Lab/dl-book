// The score is an arrow that points uphill in density, and it is zero where the ground is flat.
//
// One density with two humps and one point on it. The tracked object is the arrow at the
// point. In the valley two thin arrows show the pull of each hump. The panel's data-*
// attributes hold the chapter's mixture; every score is computed here.
window.BookScene('score-field-excerpt', ({numbers, span}) => {
  const means = numbers('means'), priors = numbers('priors'), [scale] = numbers('scale'), [low, high] = numbers('domain'), stops = numbers('stops');
  const read = x => { const each = means.map((mu, j) => priors[j] * Math.exp(-((x - mu) ** 2) / (2 * scale * scale)) / (scale * Math.sqrt(2 * Math.PI))), density = each[0] + each[1], parts = means.map((mu, j) => each[j] / density * (mu - x) / (scale * scale)); return {density, parts, score: parts[0] + parts[1]}; };
  const signed = (v, d = 1) => { const text = Math.abs(v).toFixed(d); return Number(text) === 0 ? '0' : `${v < 0 ? '−' : '+'}${text}`; }, plain = v => String(Number(v.toFixed(1))).replace('-', '−');
  const steps = [
    {name: 'Predict', caption: 'The score points uphill in density. Which way does it point at this spot?'},
    {name: 'Slope', caption: `Uphill is to the left, so the score is negative: ${signed(read(stops[0]).score)}.`},
    {name: 'Outside', caption: `From outside it points back in. The farther out, the stronger: ${signed(read(stops[1]).score)}.`},
    {name: 'Top', caption: 'On top of a hump the ground is flat. The score is 0.'},
    {name: 'Valley', caption: 'In the valley both humps pull equally hard. The score is 0 here too.'},
    {name: 'Takeaway', caption: 'The score leads uphill from everywhere, except from a flat top or valley.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 328], font: 16, left: 20, right: 693, base: 214, tall: 620, unit: 46, field: 0.5, size: 36, row: 288, r: 9, pull: 54},
      narrow: {viewBox: [330, 310], font: 13.5, left: 6, right: 324, base: 190, tall: 560, unit: 23, field: 1, size: 32, row: 262, r: 8, pull: 66}
    },
    lit: {'sf-sloping': [1, 2, 3], 'sf-pulling': [4]},
    state: (step, f) => { const path = [stops[0], stops[0], ...stops.slice(1), stops[stops.length - 1]], t = step >= 2 && step <= 4 ? span(f, 0.05, 0.45) : 1, from = path[Math.max(0, step - 1)]; return {x: from + (path[step] - from) * t, arrow: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.5) : 1, pulls: step === 4 ? span(f, 0.45, 0.7) : 0, field: step === 5 ? span(f, 0.05, 0.6) : 0, rest: t === 1 ? 1 : 0}; },
    dial: {value: s => s.x, set: (s, x) => ({x, arrow: 1, pulls: 0, field: 0, rest: 1}), text: x => `x = ${plain(x)}`},
    publish: s => ({x: s.x, score: read(s.x).score}),
    label: s => s.field === 1 ? 'Arrows along the axis point toward the nearer hump and shrink to zero at its top and in the valley.' : `A density with two humps and a point at ${plain(s.x)}.` + (s.arrow === 1 ? ` The score there is ${signed(read(s.x).score)}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, at = x => m.left + (x - low) / (high - low) * (m.right - m.left), top = x => m.base - m.tall * read(x).density, curve = Array.from({length: 161}, (_, i) => { const x = low + (high - low) * i / 160; return `${at(x).toFixed(1)} ${top(x).toFixed(1)}`; });
      pen.path(`M${m.left} ${m.base}L${curve.join('L')}L${m.right} ${m.base}Z`, 'sf-hump'); pen.line(m.left, m.base, m.right, m.base, 'm-axis');
      for (const x of [-4, -2, 0, 2, 4]) pen.text(at(x), m.base + 23, plain(x), 'm-note'); pen.text(at(0), m.base - m.tall * 0.235, '↑ more likely', 'm-note');
      if (s.field) {
        for (let x = low + m.field; x < high - 1e-9; x += m.field) { const v = read(x).score; if (Math.abs(v) < 0.001) pen.circle(at(x), m.row, 7, 'sf-zero', {'data-mark': `field-${plain(x)}`}); else pen.arrow(at(x), m.row, at(x) + v / (1 + Math.abs(v)) * m.size * s.field, m.row, 'sf-score', {head: 11, 'data-mark': `field-${plain(x)}`}); }
        pen.text(m.left, m.row - 23, 'the score at every point', 'm-loss m-strong', {anchor: 'start'}); pen.text(at(0), m.row + 28, '0', 'm-loss m-strong', {value: 'middle'}); for (const mu of means) pen.text(at(mu), m.row + 28, '0', 'm-loss m-strong'); return;
      }
      const now = read(s.x), x = at(s.x), y = top(s.x), tip = x + now.score * m.unit * s.arrow; pen.line(x, y, x, m.base, 'sf-guide');
      if (s.pulls) now.parts.forEach((v, j) => pen.arrow(x, y - m.pull, x + v * m.unit * s.pulls, y - m.pull, 'sf-pull', {head: 11, 'data-mark': `pull-${j}`})); if (s.pulls === 1) { pen.text(x - (wide ? 12 : 5), y - m.pull - 13, 'left', 'm-strong', {anchor: 'end'}); pen.text(x + (wide ? 12 : 5), y - m.pull - 13, 'right', 'm-strong', {anchor: 'start'}); }
      if (s.arrow && Math.abs(tip - x) > 1.5) pen.arrow(x, y, tip, y, 'sf-score is-main', {head: 17, 'data-mark': 'score'}); else if (s.arrow === 1 && s.rest) pen.circle(x, y, m.r + 7, 'sf-zero', {'data-mark': 'zero'});
      pen.circle(x, y, m.r, 'sf-probe', {'data-mark': 'probe'}); if (!s.arrow) pen.text(x, y - 18, '?', 'm-strong sf-halo', {size: 26});
      if (s.arrow === 1 && s.rest) { // Behind the arrow where there is room for the label, otherwise above it.
        const flat = Math.abs(now.score) < 0.05, side = now.score < 0 ? -1 : 1, room = side < 0 ? m.right - x : x - m.left, fits = room > (wide ? 118 : 46), above = flat || !fits;
        pen.text(above ? x : x - side * (m.r + 8), above ? y - 24 : y + 7, wide || flat ? `score ${signed(now.score)}` : signed(now.score), 'm-loss m-strong sf-halo', {anchor: flat ? 'middle' : (side < 0) === fits ? 'start' : 'end', size: wide ? 20 : 16, value: 'score'}); }
    }
  };
});
