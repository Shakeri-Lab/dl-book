// Response masking: a slot is scored by the word it must predict, one slot ahead.
//
// One picture: the words the model reads, the prediction made at each slot, and the word each
// prediction must match. The targets are the same words, carried down and moved one slot to
// the left with their colors, so the first word of the answer lands under the last word of
// the prompt. The panel's data-* attributes mirror the audit's first sequence and its mask.
window.BookScene('mask-predictor-excerpt', ({root, numbers, span, num}) => {
  const names = root.dataset.tokenLabels.split('|');
  const tokens = numbers('tokensA').map(id => names[id]), answer = numbers('maskA').map(Boolean);
  const first = answer.indexOf(true), last = tokens.length - 1;
  const scored = i => i < last && answer[i + 1];
  const steps = [
    {name: 'Predict', caption: '“why” ends the prompt. Is the prediction made at that slot scored?'},
    {name: 'Predictions', caption: 'At every slot, the model predicts the next word.'},
    {name: 'Shift', caption: 'So the targets are the same words, moved one slot to the left.'},
    {name: 'Mask', caption: 'A prediction is scored when its target belongs to the answer.'},
    {name: 'Boundary', caption: 'So “why” is scored: it must predict “birds”, the first word of the answer.'},
    {name: 'Audit', caption: 'Change every unscored prediction, and the total does not move.'},
    {name: 'Takeaway', caption: 'The mask follows the word being predicted, one slot ahead of the prediction.'}
  ];
  return {
    steps, shown: 3,
    modes: {
      wide: {viewBox: [713, 316], font: 15, at: i => 108 + 86 * i + 40, w: 78, h: 36, read: 66, guess: 134, target: 204, total: 284, head: 14},
      narrow: {viewBox: [330, 398], font: 13.5, at: i => 74 + 44 * i + 18, w: 76, h: 30, read: 46, guess: 126, target: 200, total: 284, head: 12.5}
    },
    lit: {'mp-on': [3, 4, 6]},
    state(step, f) {
      return {
        out: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.6) : 1,
        drop: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.35) : 1,
        slide: step < 2 ? 0 : step === 2 ? span(f, 0.45, 0.85) : 1,
        gate: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1,
        changed: step === 5 ? span(f, 0.1, 0.4) : 0,
        focus: step === 0 || step === 4
      };
    },
    publish: s => ({scored: s.gate === 1 ? tokens.map((_, i) => scored(i) ? i : '').filter(String).join(' ') : ''}),
    label: s => `The model reads ${tokens.join(' ')}.`
      + (s.slide === 1 ? ` Targets, one slot to the left: ${tokens.slice(1).join(' ')}.` : '')
      + (s.gate === 1 ? ` Scored predictions: slots ${tokens.map((_, i) => scored(i) ? i : '').filter(String).join(', ')}.` : ''),
    picture(s, m, pen, step) {
      const flat = m.viewBox[0] > 600, place = (i, level) => flat ? [m.at(i), level] : [level, m.at(i)];
      const head = (name, level) => flat ? pen.text(4, level + 5, name, 'm-note', {anchor: 'start', size: m.head}) : pen.text(level, 40, name, 'm-note', {size: m.head});
      const role = i => answer[i] ? 'is-answer' : tokens[i] === '[PAD]' ? 'is-pad' : 'is-prompt';
      const tile = (i, x, y, name, opacity = 1) => {
        pen.rect(x - m.w / 2, y - m.h / 2, m.w, m.h, `mp-tile ${role(i)}`, {rx: 5, opacity, 'data-mark': name});
        pen.text(x, y + 5, tokens[i], answer[i] ? 'm-target m-strong' : 'm-input', {opacity});
      };
      // The question's slot, and later the answer to it: one outlined slot.
      if (s.focus) {
        const far = step === 0 ? m.read + (flat ? m.h : m.w) / 2 + 5 : m.total + 16, near = m.read - (flat ? m.h : m.w) / 2 - 5;
        const [x, y] = place(first - 1, 0);
        if (flat) pen.rect(x - 42, near, 84, far - near, 'mp-focus', {rx: 7}); else pen.rect(near, y - 21, far - near, 42, 'mp-focus', {rx: 7});
      }
      // Who wrote what.
      const groups = [['prompt', 0, first - 1, 'm-input'], ['answer', first, answer.lastIndexOf(true), 'm-target']];
      if (flat) groups.forEach(([name, a, b, cls]) => {
        pen.line(m.at(a) - 38, 34, m.at(b) + 38, 34, `mp-brace ${cls}`);
        pen.text((m.at(a) + m.at(b)) / 2, 24, name, `m-strong ${cls}`);
      });
      else groups.forEach(([name, , , cls], k) => { pen.rect(8 + k * 96, 5, 14, 14, `mp-tile ${k ? 'is-answer' : 'is-prompt'}`, {rx: 3}); pen.text(28 + k * 96, 17, name, `m-strong ${cls}`, {anchor: 'start'}); });
      head('reads', m.read);
      if (s.out > 0) head('predicts', m.guess);
      if (s.slide > 0) head('must match', m.target);
      if (s.gate > 0) head('scored', m.total);
      tokens.forEach((_, i) => tile(i, ...place(i, m.read), `read-${i}`));
      const r = 10, step1 = (a, b, t) => a + (b - a) * t;
      const join = (i, from, to, t, cls, opacity) => {
        const [x1, y1] = place(i, from), [x2, y2] = place(i, to);
        pen.arrow(x1, y1, step1(x1, x2, t), step1(y1, y2, t), cls, {opacity, head: 7});
      };
      tokens.forEach((_, i) => {
        if (i === last) return;
        const [gx, gy] = place(i, m.guess), off = s.gate > 0 && !scored(i);
        if (s.out > 0) join(i, m.read + (flat ? m.h : m.w) / 2 + 2, m.guess - r - 3, s.out, 'mp-pass', off ? 0.5 : 1);
        if (s.out === 1) {
          pen.circle(gx, gy, r, `mp-guess${off ? ' is-off' : ''}`, {'data-mark': `guess-${i}`});
          if (off && s.changed > 0) pen.path(`M${num(gx - 6)} ${num(gy)}q3 ${num(-7 * s.changed)} 6 0t6 0`, 'mp-changed');
        }
        if (s.gate > 0) {
          const [lx, ly] = place(i, m.total);
          if (scored(i)) {
            join(i, m.target + (flat ? m.h : m.w) / 2 + 3, m.total - 14, s.gate, 'mp-score', 1);
            if (s.gate === 1) { pen.circle(lx, ly, 12, 'mp-loss', {'data-mark': `score-${i}`}); pen.path(`M${num(lx - 5)} ${num(ly)}l4 4 7 -8`, 'mp-check'); }
          } else if (s.gate === 1) pen.text(lx, ly + 5, '×0', 'm-note', {size: 14, value: `gate-${i}`});
        }
      });
      // The copy of the words: down to the target row, then one slot to the left.
      if (s.drop > 0) tokens.forEach((_, i) => {
        if (i === 0 && s.slide === 1) return;
        const [x0, y0] = place(i, step1(m.read, m.target, s.drop)), [x1, y1] = flat ? [x0 - 86 * s.slide, y0] : [x0, y0 - 44 * s.slide];
        tile(i, x1, y1, `target-${i - 1}`, i === 0 ? 1 - s.slide : 1);
      });
    }
  };
});
