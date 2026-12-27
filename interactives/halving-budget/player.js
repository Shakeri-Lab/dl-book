// Successive halving: train everything a little, keep the best third, repeat.
//
// Area is cost: settings across, epochs upwards. The tracked object is the filled staircase
// inside the square that full training would fill. The panel's data-* attributes hold the
// chapter's rungs; the cost of every round is computed here.
window.BookScene('halving-budget-excerpt', ({numbers, span}) => {
  const [settings] = numbers('configs'), epochs = numbers('rungs'), kept = numbers('keep'), last = epochs[epochs.length - 1], full = settings * last;
  const cost = epochs.map((e, i) => kept[i] * (e - (i ? epochs[i - 1] : 0))), spent = n => cost.slice(0, n).reduce((a, b) => a + b, 0), total = spent(cost.length);
  const steps = [
    {name: 'Predict', caption: `${settings} settings, ${last} epochs each: ${full} epochs. Can a search spend less?`},
    {name: 'Round 1', caption: `Train all ${settings} settings for just one epoch. That costs ${cost[0]}.`},
    {name: 'Round 2', caption: `Keep the best ${kept[1]} and train them on to epoch ${epochs[1]}. That adds ${cost[1]}.`},
    {name: 'Rounds 3 and 4', caption: `Again keep a third: ${kept[2]} settings to epoch ${epochs[2]}, then one to epoch ${epochs[3]}.`},
    {name: 'Takeaway', caption: `Dropping weak settings early cost ${total} epochs instead of ${full}, one ninth.`}
  ];
  return {
    steps, shown: 3,
    modes: {
      wide: {viewBox: [713, 338], font: 16, box: [64, 22, 270], table: [390, 74, 42, 306]},
      narrow: {viewBox: [330, 490], font: 13.5, box: [44, 22, 270], table: [14, 366, 27, 302]}
    },
    lit: {'hv-done': [4]},
    state: (step, f) => ({rounds: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.65) : step === 2 ? 1 + span(f, 0.1, 0.65) : step === 3 ? 2 + span(f, 0.05, 0.4) + span(f, 0.5, 0.85) : 4, full: step === 0 || step === 4 ? 1 : 0}),
    publish: s => { const n = Math.floor(s.rounds + 1e-9); return {rounds: n, spent: spent(n)}; },
    label: s => { const n = Math.floor(s.rounds + 1e-9); return `A square of ${settings} settings by ${last} epochs. ${n ? `After ${n} round${n > 1 ? 's' : ''}, ${spent(n)} of its ${full} epochs are used.` : 'Nothing is used yet.'}`; },
    picture(s, m, pen, step) {
      const [bx, by, side] = m.box, wide = m.viewBox[0] > 600, unit = side / settings, up = side / last, Y = e => by + side - e * up;
      pen.rect(bx, by, side, side, s.full ? 'hv-full' : 'hv-square');
      epochs.forEach((e, i) => {
        const done = Math.max(0, Math.min(1, s.rounds - i)), from = i ? epochs[i - 1] : 0; if (done <= 0) return;
        const h = (e - from) * up * done; pen.rect(bx, Y(from) - h, kept[i] * unit, h, `hv-round is-${i}`, {'data-mark': `round-${i}`});
        for (let k = 1; k < kept[i]; k++) pen.line(bx + k * unit, Y(from) - h, bx + k * unit, Y(from), 'hv-split');
      });
      for (const e of epochs) { pen.line(bx - 6, Y(e), bx, Y(e), 'm-axis'); pen.text(bx - 10, Y(e) + (e === 1 ? 8 : e === 3 ? 2 : 5), String(e), 'm-note', {anchor: 'end', size: 13}); }
      pen.text(bx + side / 2, by + side + 24, `${settings} settings`, 'm-strong'); pen.text(bx - (wide ? 40 : 30), by + side / 2, 'epochs', 'm-strong', {transform: `rotate(-90 ${bx - (wide ? 40 : 30)} ${by + side / 2})`});
      if (s.full) pen.text(bx + side * 0.6, by + side * 0.34, `all in full: ${full}`, 'm-strong hv-all', {size: wide ? 18 : 16, value: 'full'});
      const [tx, ty, gap, width] = m.table, n = Math.floor(s.rounds + 1e-9); if (!n) return;
      pen.text(tx, ty - gap + 8, 'round', 'm-strong', {anchor: 'start'}); pen.text(tx + width * 0.52, ty - gap + 8, 'settings × epochs', 'm-strong'); pen.text(tx + width, ty - gap + 8, 'cost', 'm-strong', {anchor: 'end'});
      cost.slice(0, n).forEach((c, i) => {
        const y = ty + i * gap, now = step < 4 && i === n - 1 ? 'm-strong' : '';
        pen.rect(tx, y - 12, 14, 14, `hv-round is-${i}`); pen.text(tx + 24, y, String(i + 1), now, {anchor: 'start'}); pen.text(tx + width * 0.52, y, `${kept[i]} × ${epochs[i] - (i ? epochs[i - 1] : 0)}`, now, {value: `trade-${i}`}); pen.text(tx + width, y, String(c), now, {anchor: 'end', value: `cost-${i}`});
      });
      const y = ty + n * gap; pen.line(tx, y - gap * 0.62, tx + width, y - gap * 0.62, 'm-axis'); pen.text(tx, y + 2, step === 4 ? 'total' : 'so far', 'm-strong', {anchor: 'start'}); pen.text(tx + width, y + 2, `${spent(n)}${step === 4 ? ` of ${full}` : ''}`, 'm-strong hv-sum', {anchor: 'end', size: wide ? 20 : 17, value: 'spent'});
    }
  };
});
