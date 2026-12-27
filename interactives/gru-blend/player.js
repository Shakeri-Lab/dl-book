// One gate, two jobs: what it does not keep of the old state, it writes from the candidate.
//
// The tracked object is the new state on the line between the two. The panel's data-*
// attributes hold two made-up values; the blend is computed here.
window.BookScene('gru-blend-excerpt', ({numbers, span}) => {
  const [old] = numbers('old'), [fresh] = numbers('candidate'), [half] = numbers('keep'), blend = keep => keep * old + (1 - keep) * fresh, show = v => String(Number(v.toFixed(3)));
  const steps = [
    {name: 'Predict', caption: `A GRU mixes its old state ${show(old)} with a new candidate ${show(fresh)}. Where does it land?`},
    {name: 'Keep all', caption: `With the gate at 1 it keeps the old state: ${show(blend(1))}.`},
    {name: 'Half and half', caption: `At ${show(half)} it lands halfway: half of ${show(old)} plus half of ${show(fresh)} is ${show(blend(half))}.`},
    {name: 'Keep nothing', caption: `At 0 the candidate takes over completely: ${show(blend(0))}.`},
    {name: 'Takeaway', caption: 'One gate does two jobs. What it does not keep, it writes new.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 320], font: 16, bar: [56, 34, 600, 34], line: [56, 656, 178], sum: 296},
      narrow: {viewBox: [330, 316], font: 13.5, bar: [10, 32, 310, 30], line: [14, 316, 168], sum: 292}
    },
    lit: {'gb-keeps': [1, 2], 'gb-writes': [2, 3]},
    state: (step, f) => ({keep: step < 2 ? 1 : step === 2 ? 1 - (1 - half) * span(f, 0.08, 0.6) : step === 3 ? half * (1 - span(f, 0.08, 0.6)) : half, shown: step === 0 ? 0 : 1}),
    dial: {value: s => s.keep, set: (s, keep) => ({keep, shown: 1, mine: true}), text: keep => `keep ${show(keep)}, new state ${show(blend(keep))}`},
    publish: s => ({keep: s.keep, state: Number(blend(s.keep).toFixed(6))}),
    label: s => `The old state ${show(old)} and the candidate ${show(fresh)} on a line.` + (s.shown ? ` With the gate at ${show(s.keep)} the new state is ${show(blend(s.keep))}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [bx, by, bw, bh] = m.bar, [x0, x1, y] = m.line, X = v => x0 + v * (x1 - x0), cut = bx + bw * (1 - s.keep);
      if (s.shown) {
        pen.rect(bx, by, bw, bh, 'gb-fresh-bar', {rx: 4}); pen.rect(cut, by, bx + bw - cut, bh, 'gb-old-bar', {rx: 4, 'data-mark': 'keep'});
        pen.text(bx, by - 10, `write ${show(1 - s.keep)}`, 'gb-fresh-text m-strong', {anchor: 'start', value: 'write'}); pen.text(bx + bw, by - 10, `keep ${show(s.keep)}`, 'gb-old-text m-strong', {anchor: 'end', value: 'keep'}); pen.text(bx + bw / 2, by - 10, 'the gate', 'm-strong');
      }
      pen.line(x0 - 6, y, x1 + 6, y, 'm-axis'); for (const v of [0, 0.5, 1]) { pen.line(X(v), y, X(v), y + 7, 'm-axis'); pen.text(X(v), y + 25, show(v), 'm-note'); }
      pen.line(X(fresh), y, X(old), y, 'gb-between');
      pen.rect(X(fresh) - 9, y - 9, 18, 18, 'gb-fresh', {rx: 2}); pen.circle(X(old), y, 10, 'gb-old');
      pen.text(X(fresh), y - 46, 'candidate', 'gb-fresh-text m-strong'); pen.text(X(fresh), y - 24, show(fresh), 'gb-fresh-text m-strong', {size: wide ? 20 : 18}); pen.text(X(old), y - 46, 'old state', 'gb-old-text m-strong'); pen.text(X(old), y - 24, show(old), 'gb-old-text m-strong', {size: wide ? 20 : 18});
      if (!s.shown) return;
      const x = X(blend(s.keep)); pen.circle(x, y, 17, 'gb-new', {'data-mark': 'state'}); pen.line(x, y + 19, x, y + 40, 'gb-lead'); pen.text(x, y + 60, `new state ${show(blend(s.keep))}`, 'm-pred m-strong gb-halo', {size: wide ? 20 : 17, value: 'state'});
      const steady = s.mine || [0, half, 1].some(v => Math.abs(v - s.keep) < 1e-9) || step === 4; pen.text((x0 + x1) / 2, m.sum, `${show(s.keep)} × ${show(old)} + ${show(1 - s.keep)} × ${show(fresh)} = ${show(blend(s.keep))}`, 'm-strong', {size: wide ? 18 : 15.5, value: 'sum', opacity: steady ? 1 : 0.35});
    }
  };
});
