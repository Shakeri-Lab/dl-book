// Across a cut: detach lets the state through and stops the gradient; a reset stops both.
//
// The tracked objects are the blue state going forward and the red gradient coming back. The
// panel's data-* attributes hold a made-up sequence of six steps in two chunks of three.
window.BookScene('detach-cut-excerpt', ({numbers, span}) => {
  const [count] = numbers('steps'), [chunk] = numbers('chunk'), [source] = numbers('source'), [loss] = numbers('loss');
  const steps = [
    {name: 'Predict', caption: 'A long sequence is trained in chunks. What gets across the cut between them?'},
    {name: 'State', caption: `The state is carried across, so step ${loss} still knows about step ${source}.`},
    {name: 'Gradient', caption: `The gradient of step ${loss} runs back to step ${chunk + 1} and stops at the cut.`},
    {name: 'Reset', caption: 'Starting each chunk from zero stops both. Nothing gets across.'},
    {name: 'Takeaway', caption: 'Detach lets the state through and stops the gradient. A reset stops both.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 338], font: 15, x0: 62, gap: 104, r: 20, lanes: [96, 256], names: 'start', back: 38},
      narrow: {viewBox: [330, 360], font: 13, x0: 22, gap: 50, r: 14, lanes: [104, 270], names: 'start', back: 32}
    },
    lit: {'dc-pass': [1, 2], 'dc-zero': [3]},
    state: (step, f) => ({state: step === 0 ? 0 : step === 1 ? span(f, 0.08, 0.7) : 1, grad: step < 2 ? 0 : step === 2 ? span(f, 0.08, 0.6) : 1, second: step < 3 ? 0 : 1, state2: step < 3 ? 0 : step === 3 ? span(f, 0.12, 0.45) : 1, grad2: step < 3 ? 0 : step === 3 ? span(f, 0.5, 0.8) : 1}),
    publish: s => ({reach: s.state === 1 ? loss : 'moving', gradient: s.grad === 1 ? chunk + 1 : 'none', lanes: s.second ? 2 : 1}),
    label: (s, step) => [`Six steps in two chunks with a cut after step ${chunk}.`, `The state of step ${source} reaches step ${loss} across the cut.`, `The gradient of step ${loss} stops at the cut.`, 'A second row starts its second chunk from zero. State and gradient both stop at the cut.', 'Two rows: carry and detach, and reset to zero.'][step],
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, X = i => m.x0 + (i - 1) * m.gap, cut = (X(chunk) + X(chunk + 1)) / 2, r = m.r;
      const lane = (y, name, forward, back, reset) => {
        pen.text(0, y - (wide ? 52 : 50), name, 'm-strong', {anchor: 'start', size: wide ? 17 : 15});
        pen.line(cut, y - (wide ? 42 : 40), cut, y + (wide ? 66 : 62), 'dc-cut');
        for (let i = 1; i < count; i++) if (!(reset && i === chunk)) pen.line(X(i) + r, y, X(i + 1) - r, y, 'dc-link');
        const stop = reset ? cut - 6 : X(loss), end = X(source) + (stop - X(source)) * forward; if (forward > 0) pen.line(X(source), y, end, y, 'dc-state', {'data-mark': reset ? 'state-1' : 'state-0'});
        for (let i = 1; i <= count; i++) { const known = forward > 0 && i >= source && X(i) <= end + 1, taught = back > 0 && i > chunk && X(i) >= X(loss) - (X(loss) - X(chunk + 1)) * back - 1; pen.circle(X(i), y, r, `dc-step${known ? ' is-known' : ''}${taught ? ' is-taught' : ''}`, {'data-mark': `step-${reset ? 1 : 0}-${i}`}); pen.text(X(i), y + 5, String(i), known ? 'dc-on m-strong' : 'm-strong', {size: wide ? 16 : 14}); }
        if (reset) { pen.text(cut + (wide ? 16 : 8), y - (wide ? 26 : 24), 'starts at 0', 'm-strong dc-halo', {anchor: 'start', size: wide ? 14 : 12.5}); }
        if (back > 0) { const from = X(loss), to = cut + 8, yb = y + m.back; pen.text(from, yb + 21, 'loss', 'm-loss m-strong', {size: wide ? 15 : 13}); if (back > 0.08) pen.arrow(from, yb, from + (to - from) * back, yb, 'dc-back', {head: 12, 'data-mark': reset ? 'grad-1' : 'grad-0'}); if (back === 1) pen.line(cut, yb - 11, cut, yb + 11, 'dc-wall'); }
        if (forward === 1) pen.text(cut - (wide ? 12 : 8), y - (wide ? 26 : 24), reset ? 'state stops' : 'state passes', 'm-input m-strong dc-halo', {anchor: 'end', value: reset ? 'state-reset' : 'state-carry', size: wide ? 15 : 12.5});
        if (back === 1) pen.text(cut - (wide ? 12 : 8), y + m.back + 5, 'gradient stops', 'm-loss m-strong dc-halo', {anchor: 'end', value: reset ? 'grad-reset' : 'grad-carry', size: wide ? 15 : 12.5});
      };
      pen.text(cut, wide ? 26 : 34, 'cut', 'm-strong'); lane(m.lanes[0], wide ? 'carry the state, detach it' : 'carry and detach', s.state, s.grad, false);
      if (s.second) lane(m.lanes[1], 'reset to zero', s.state2, s.grad2, true);
    }
  };
});
