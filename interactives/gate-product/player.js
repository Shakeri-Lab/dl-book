// Eighty forget gates in a row: what is left of one word's gradient is a power of the gate.
//
// One plot. Across: steps passed, 0 to 80. Up: the fraction of the word's gradient that is
// left. The tracked object is the forget-gate value f, set by the bias through a sigmoid;
// the reader can drag the bias. The panel's data-* attributes hold the horizon, the default
// gate and the chapter's +1 bias; the last gate is a declared example of "close to one".
window.BookScene('gate-product-excerpt', ({root, numbers, span, clamp01}) => {
  const [half] = numbers('half'), [bias] = numbers('bias'), [horizon] = numbers('horizon'), [open] = numbers('open');
  const sigmoid = b => 1 / (1 + Math.exp(-b)), logit = f => Math.log(f / (1 - f));
  const gates = [half, sigmoid(bias), open];
  const show = f => String(Number(f.toFixed(2)));
  // The step by which nine tenths of the gradient is gone.
  const tenth = f => Math.log(0.1) / Math.log(f);
  const percent = v => v >= 0.0995 ? `${Math.round(100 * v)}%` : v >= 0.00995 ? `${(100 * v).toFixed(1)}%` : 'almost nothing';
  const signed = b => `${b < 0 ? '−' : '+'}${Math.abs(b).toFixed(1)}`;
  const steps = [
    {name: 'Predict', caption: 'A word enters at step 1. How much of its gradient is left 80 steps on?'},
    {name: 'Gate 0.5', caption: 'Each step multiplies it by the forget gate. At 0.5, half is lost every step.'},
    {name: 'Bias +1', caption: 'A bias of +1 opens the gate to 0.73. The word lasts a little longer.'},
    {name: 'Gate 0.98', caption: 'Push the gate to 0.98, and a fifth of the word survives all 80 steps.'},
    {name: 'Takeaway', caption: 'Only a gate held very close to 1 carries a word across 80 steps.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 330], font: 15, left: 62, right: 690, top: 34, base: 276, labels: [[150, 226], [196, 160], [470, 110]]},
      narrow: {viewBox: [330, 330], font: 13.5, left: 48, right: 320, top: 34, base: 276, labels: [[86, 230], [108, 188], [176, 92]]}
    },
    lit: {'gp-gate-on': [2, 3], 'gp-power-on': [1, 4]},
    state(step, f) {
      return {drawn: gates.map((_, i) => step > i + 1 ? 1 : step === i + 1 ? clamp01((f - 0.05) / 0.7) : 0), focus: step >= 1 && step <= 3 ? step - 1 : -1, mine: null, bias: step === 0 ? 0 : logit(gates[Math.min(step, 3) - 1])};
    },
    dial: {value: s => s.bias, set: (s, b) => ({...s, mine: sigmoid(b), bias: b, drawn: [1, 1, 1], focus: -1}), text: b => `bias ${signed(b)}, gate ${show(sigmoid(b))}`},
    publish: s => { const f = s.mine ?? sigmoid(s.bias); return {bias: s.bias, gate: f, left: f ** horizon}; },
    label: (s, step) => s.mine !== null ? `Gate ${show(s.mine)}: ${percent(s.mine ** horizon)} is left after ${horizon} steps.`
      : step === 0 ? 'An empty plot: fraction of the gradient left, against steps passed.'
      : gates.filter((_, i) => s.drawn[i] === 1).map(f => `Gate ${show(f)}: ${percent(f ** horizon)} left after ${horizon} steps.`).join(' '),
    picture(s, m, pen, step) {
      const X = k => m.left + k / horizon * (m.right - m.left), Y = v => m.base - v * (m.base - m.top);
      pen.line(m.left, m.base, m.right, m.base, 'm-axis'); pen.line(m.left, m.top - 6, m.left, m.base, 'm-axis');
      [0, 0.5, 1].forEach(v => pen.text(m.left - 9, Y(v) + 5, `${100 * v}%`, 'm-note', {anchor: 'end', size: 13}));
      [0, 20, 40, 60, 80].forEach(k => pen.text(X(k), m.base + 21, String(k), 'm-note', {size: 13}));
      pen.text((m.left + m.right) / 2, m.base + 43, 'steps passed', 'm-note', {size: 14});
      pen.text(m.left + 10, m.top - 14, 'gradient left', 'm-note', {anchor: 'start', size: 14});
      const curve = (f, upto) => {
        const d = [];
        for (let k = 0; k <= horizon * upto + 1e-9; k += 0.5) d.push(`${X(k).toFixed(1)} ${Y(f ** k).toFixed(1)}`);
        return `M${d.join('L')}`;
      };
      const quiet = i => s.mine !== null || (s.focus >= 0 && s.focus !== i);
      gates.forEach((f, i) => {
        if (s.drawn[i] === 0) return;
        const dim = quiet(i) ? 0.4 : 1;
        pen.path(curve(f, s.drawn[i]), `gp-curve is-${i}`, {opacity: dim, 'data-mark': `curve-${i}`});
        if (s.drawn[i] < 1) return;
        const [x, y] = m.labels[i];
        pen.text(x, y, `gate ${show(f)}`, `m-strong gp-text-${i}`, {anchor: 'start', opacity: dim, value: `gate-${i}`});
        if (s.focus === i || (step === 4 && (i === 2 || m.viewBox[0] > 600))) {
          pen.text(x, y + 19, i < 2 ? `under 10% after ${Math.ceil(tenth(f))} steps` : `${percent(f ** horizon)} left after ${horizon}`, 'm-note', {anchor: 'start', size: 13.5, opacity: dim, value: `left-${i}`});
          if (i < 2) pen.circle(X(tenth(f)), Y(0.1), 4.5, `gp-dot is-${i}`, {opacity: dim}); else pen.circle(X(horizon), Y(f ** horizon), 5.5, `gp-dot is-${i}`, {opacity: dim});
        }
      });
      if (s.mine !== null) {
        pen.path(curve(s.mine, 1), 'gp-curve is-mine', {'data-mark': 'curve-mine'});
        pen.circle(X(horizon), Y(s.mine ** horizon), 6, 'gp-dot is-mine');
        pen.text(m.right, m.top - 14, `yours: ${percent(s.mine ** horizon)} left`, 'm-strong', {anchor: 'end', value: 'mine'});
      }
      pen.circle(X(0), Y(1), 6.5, 'gp-word');
      if (step === 0 && s.mine === null) { pen.text(X(0) + 14, Y(1) + 5, 'the word, all of it', 'm-input m-strong', {anchor: 'start'}); pen.text(X(horizon) - 6, Y(0.4), '?', 'm-strong', {anchor: 'end', size: 26}); }
    }
  };
});
