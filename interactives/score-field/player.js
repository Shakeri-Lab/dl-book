// The score of a two-hump density: two weighted pulls, one arrow.
//
// One picture on one axis: the density above, a probe, and below it the pull toward each
// hump's center and their sum. The tracked object is the probe. The last step replaces the
// probe with the same arrow drawn at many points, which is the score field. The panel's
// data-* attributes mirror the chapter's mixture.
window.BookScene('score-field-excerpt', ({root, numbers, span}) => {
  const means = numbers('means'), priors = numbers('priors'), [scale] = numbers('scale'), [low, high] = numbers('domain');
  const read = x => {
    const each = means.map((mu, j) => priors[j] * Math.exp(-((x - mu) ** 2) / (2 * scale * scale)) / (scale * Math.sqrt(2 * Math.PI)));
    const density = each[0] + each[1], weights = each.map(p => p / density);
    const pulls = means.map(mu => (mu - x) / (scale * scale)), parts = pulls.map((pull, j) => weights[j] * pull);
    return {density, weights, pulls, parts, score: parts[0] + parts[1]};
  };
  const signed = v => { const text = Math.abs(v).toFixed(2); return Number(text) === 0 ? '0' : `${v < 0 ? '−' : '+'}${text}`; };
  const share = w => `${(100 * w).toFixed(Math.min(w, 1 - w) < 0.005 ? 1 : 0)}%`;
  const steps = [
    {name: 'Predict', caption: 'The score points uphill in density. What is it halfway between two humps?'},
    {name: 'Pulls', caption: 'Take x = −1. Each hump’s center pulls the point toward itself.'},
    {name: 'Weights', caption: 'Weight each pull by how likely that hump is to have made the point.'},
    {name: 'Sum', caption: 'Add the two. At −1 the score points left, up the nearer hump.'},
    {name: 'Middle', caption: 'In the middle, the two pulls are equal and opposite. The score is zero.'},
    {name: 'Right side', caption: 'Past the middle, the right hump takes over and the arrow flips.'},
    {name: 'Takeaway', caption: 'The score points uphill everywhere. In the valley between humps it is zero.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 356], font: 15, left: 20, right: 693, base: 164, tall: 480, unit: 40, rows: [218, 262, 312], label: 4, lift: 5, field: 0.5, size: 36, title: 14.5},
      narrow: {viewBox: [330, 372], font: 13.5, left: 8, right: 322, base: 150, tall: 420, unit: 21, rows: [218, 270, 326], label: 4, lift: -17, field: 1, size: 33, title: 13}
    },
    lit: {'sf-weighing': [2], 'sf-adding': [3, 4, 5]},
    state(step, f) {
      return {
        x: step < 4 ? -1 : step === 4 ? -1 + span(f, 0.05, 0.6) : step === 5 ? span(f, 0.05, 0.6) : 1,
        pull: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.6) : 1,
        weigh: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.6) : 1,
        sum: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.5) : 1,
        field: step === 6 ? span(f, 0.05, 0.6) : 0
      };
    },
    publish: s => { const now = read(s.x); return {x: s.x, score: now.score, weights: JSON.stringify(now.weights), parts: JSON.stringify(now.parts)}; },
    label: s => s.field === 1 ? 'Arrows along the axis point toward the nearer hump and shrink to zero at the midpoint.'
      : `A density with humps at ${means.join(' and ').replace('-', '−')}.` + (s.pull ? ` Probe at ${s.x.toFixed(2).replace('-', '−')}.` : '') + (s.sum === 1 ? ` Score ${signed(read(s.x).score)}.` : ''),
    picture(s, m, pen, step) {
      const at = x => m.left + (x - low) / (high - low) * (m.right - m.left), wide = m.viewBox[0] > 600;
      const curve = [];
      for (let i = 0; i <= 160; i++) { const x = low + (high - low) * i / 160; curve.push(`${at(x).toFixed(1)} ${(m.base - m.tall * read(x).density).toFixed(1)}`); }
      pen.path(`M${m.left} ${m.base}L${curve.join('L')}L${m.right} ${m.base}Z`, 'sf-hump');
      pen.text(m.label, 18, 'density p(x)', 'm-note', {anchor: 'start', size: m.title});
      pen.line(m.left, m.base, m.right, m.base, 'm-axis');
      [-4, -2, 0, 2, 4].forEach(x => pen.text(at(x), m.base + 19, String(x).replace('-', '−'), 'm-note', {size: 13.5}));
      if (step === 0) { const y = m.base - m.tall * read(0).density; pen.circle(at(0), y, 7, 'sf-probe'); pen.text(at(0), y - 16, '?', 'm-strong', {size: 22}); return; }
      const now = read(s.x), px = at(s.x);
      if (s.field === 0) {
        pen.line(px, m.base - m.tall * now.density, px, m.base, 'sf-guide');
        pen.line(px, m.base + 26, px, m.rows[2] + 14, 'sf-guide');
        pen.circle(px, m.base - m.tall * now.density, 7, 'sf-probe', {'data-mark': 'probe'});
        ['left hump', 'right hump'].forEach((name, j) => {
          const y = m.rows[j], raw = now.pulls[j], length = raw + (now.parts[j] - raw) * s.weigh;
          pen.text(m.label, y + m.lift, s.weigh === 1 ? `${name} × ${share(now.weights[j])}` : name, 'm-note', {anchor: 'start', size: m.title, value: `weight-${j}`});
          if (s.weigh > 0 && s.weigh < 1) pen.arrow(px, y, px + raw * m.unit, y, 'sf-raw', {head: 9});
          pen.arrow(px, y, px + length * m.unit * s.pull, y, 'sf-pull', {head: 10, 'data-mark': `pull-${j}`});
          if (s.pull === 1 && (s.weigh === 0 || s.weigh === 1)) {
            const tip = px + length * m.unit, side = raw < 0 ? -1 : 1;
            pen.text(tip + side * 8, y + 5, signed(length), 'm-strong', {anchor: side < 0 ? 'end' : 'start', value: `pull-${j}`});
          }
        });
        if (s.sum > 0) {
          const y = m.rows[2], tip = px + now.score * m.unit * s.sum, side = now.score < -1e-9 ? -1 : 1;
          pen.text(m.label, y + m.lift, wide ? 'score: the sum' : 'score', 'm-strong m-loss', {anchor: 'start', size: m.title});
          pen.arrow(px, y, tip, y, 'sf-score', {head: 14, 'data-mark': 'score'});
          if (Math.abs(now.score) < 0.02) pen.circle(px, y, 6, 'sf-zero');
          if (s.sum === 1) pen.text(tip + side * 12, y + 6, signed(now.score), 'm-strong m-loss', {anchor: side < 0 ? 'end' : 'start', size: m.font + 2, value: 'score'});
        }
      } else {
        const y = m.rows[1];
        for (let x = low + m.field; x < high - 1e-9; x += m.field) {
          const score = read(x).score;
          if (Math.abs(score) < 1e-9) pen.circle(at(x), y, 5, 'sf-zero', {'data-mark': 'field-zero'});
          else pen.arrow(at(x), y, at(x) + score / (1 + Math.abs(score)) * m.size * s.field, y, 'sf-score', {head: 9, 'data-mark': `field-${x.toFixed(1)}`});
        }
        pen.text(m.label, y - 28, 'score at each x', 'm-strong m-loss', {anchor: 'start', size: m.title});
        pen.text(at(0), y + 30, '0', 'm-strong m-loss', {size: m.font + 1, value: 'middle'});
      }
    }
  };
});
