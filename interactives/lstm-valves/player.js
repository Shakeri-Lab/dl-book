// Three gates around one memory: what it keeps, what it adds, and what it shows.
//
// The memory stands in the middle. The old memory comes in from above, a new value from the
// left, and the output leaves to the right, each through its own gate. The tracked object is the
// memory. The data-* attributes hold round example values; sums and the tanh are computed here.
window.BookScene('lstm-valves-excerpt', ({numbers, span}) => {
  const [old] = numbers('carry'), [fresh] = numbers('candidate'), [shut, keep] = numbers('forget'), [, add] = numbers('input'), [, half] = numbers('output');
  const kept = old * keep, memory = kept + fresh * add, out = open => open * Math.tanh(memory), show = v => v < 1e-9 ? '0' : v.toFixed(Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? 1 : 2);
  const steps = [
    {name: 'Predict', caption: 'An LSTM carries a memory. If its output gate closes, is the memory lost?'},
    {name: 'Forget', caption: `The forget gate is half open. Half of the old memory gets through: ${show(kept)}.`},
    {name: 'Add', caption: `The input gate opens and adds the new value ${show(fresh)}. The memory is ${show(memory)}.`},
    {name: 'Show', caption: `The output gate is half open. It shows part of the memory: ${show(out(half))}.`},
    {name: 'Close', caption: `Now the output gate closes. The output is 0, and the memory still holds ${show(memory)}.`},
    {name: 'Takeaway', caption: 'Three gates decide what the memory keeps, what it adds and what it shows.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 380], font: 16, unit: 110, bar: 92, mid: 340, left: 104, right: 576, west: 222, east: 458, floor: 350, sky: 142, north: 172},
      narrow: {viewBox: [330, 380], font: 13.5, unit: 110, bar: 54, mid: 165, left: 34, right: 296, west: 101, east: 229, floor: 350, sky: 142, north: 172}
    },
    lit: {'lv-forget': [1], 'lv-input': [2], 'lv-output': [3, 4]},
    state: (step, f) => ({
      forget: step === 0 ? shut : step === 1 ? shut + (keep - shut) * span(f, 0.05, 0.25) : keep, input: step < 2 ? 0 : step === 2 ? add * span(f, 0.03, 0.22) : add, output: step < 3 ? 0 : step === 3 ? half * span(f, 0.05, 0.25) : step === 4 ? half * (1 - span(f, 0.15, 0.5)) : 0,
      old: step === 0 ? 0 : step === 1 ? span(f, 0.28, 0.75) : 1, fresh: step < 2 ? 0 : step === 2 ? span(f, 0.25, 0.75) : 1, shown: step < 3 ? 0 : step === 3 ? span(f, 0.28, 0.8) : 1
    }),
    dial: {value: s => s.output, set: (s, open) => ({forget: keep, input: add, output: open, old: 1, fresh: 1, shown: 1, mine: true}), text: open => `${Math.round(100 * open)}% open`},
    publish: s => ({memory: (s.old === 1 ? kept : 0) + (s.fresh === 1 ? fresh * add : 0), output: s.shown === 1 ? out(s.output) : 0, open: s.output}),
    label: s => s.shown === 1 ? `The memory is ${show(memory)}. The output gate is ${Math.round(100 * s.output)}% open, and the output is ${show(out(s.output))}.` : s.fresh === 1 ? `The new value has joined. The memory is ${show(memory)}.` : s.old === 1 ? `The old memory has passed the forget gate. The memory is ${show(kept)}.` : 'An empty place for the memory, with the old memory above it, a new value to its left and the output to its right.',
    picture(s, m, pen, step) {
      const live = s.mine ? 3 : step, wide = m.viewBox[0] > 600, w = m.bar, u = m.unit, shelf = m.floor - kept * u, big = wide ? 20 : 17;
      const block = (x, base, value, cls, id) => pen.rect(x - w / 2, base - value * u, w, value * u, cls, {rx: 3, 'data-mark': id}), value = (x, y, v, id, cls = 'm-input') => pen.text(x, y - 9, show(v), `m-strong ${cls}`, {size: big, value: id});
      // The three ways, each with its own gate; the things that move are drawn over them.
      const flow = (x1, y1, x2, y2) => pen.arrow(x1, y1, x2, y2, 'lv-way', {head: 12}), g = w / 2 + 5, high = shelf - fresh * u / 2, low = m.floor - memory * u / 2;
      flow(m.mid, m.sky + 6, m.mid, m.floor - memory * u - 30); flow(m.left + g, high, m.mid - g, high); flow(m.mid + g, low, m.right - g, low);
      block(m.mid, m.floor, memory, 'lv-place', 'place');
      const passing = (from, to, t, gate, whole, part) => { const at = from + (to - from) * t, through = Math.max(0, Math.min(1, (at - gate) / 14 + 0.5)); return [at, whole + (part - whole) * through]; };
      if (s.old < 1) { const [base, tall] = passing(m.sky, m.floor, s.old, m.north + kept * u, old, kept); if (s.old > 0) block(m.mid, m.sky, old, 'lv-ghost', 'was-old'); block(m.mid, base, tall, 'lv-old', 'old'); } else { block(m.mid, m.sky, old, 'lv-ghost', 'was-old'); block(m.mid, m.floor, kept, 'lv-old', 'kept'); }
      if (s.fresh < 1) { if (s.fresh > 0) block(m.left, shelf, fresh, 'lv-ghost', 'was-new'); block(m.left + (m.mid - m.left) * s.fresh, shelf, fresh, 'lv-new', 'new'); } else { block(m.left, shelf, fresh, 'lv-ghost', 'was-new'); block(m.mid, shelf, fresh * add, 'lv-new', 'added'); }
      if (s.shown > 0) { const [x, tall] = passing(m.mid, m.right, s.shown, m.east, Math.tanh(memory), out(s.output)); if (live === 4 || live === 5) block(m.right, m.floor, out(half), 'lv-ghost', 'was-out'); if (s.shown > 0.25) block(x, m.floor, tall, 'lv-out', 'output'); }
      const line = x => pen.line(x - w / 2 - 6, m.floor, x + w / 2 + 6, m.floor, 'm-axis'); line(m.mid); line(m.right); pen.line(m.left - w / 2 - 6 + (wide ? 0 : 6), shelf, m.left + w / 2 + 6, shelf, 'm-axis');
      const gate = (x, y, across, open, name, now, on) => {
        const long = across ? w / 2 + 8 : wide ? 46 : 42, leaf = (long - 4) * (1 - open), box = (cx, cy, a, b, cls) => across ? pen.rect(cx - a, cy - b, 2 * a, 2 * b, cls, {rx: 4}) : pen.rect(cx - b, cy - a, 2 * b, 2 * a, cls, {rx: 4});
        box(x, y, long, 11, `lv-gate${now ? ' is-now' : ''}`); if (leaf > 0.3) for (const k of [-1, 1]) { const c = k * (long - 4 - leaf / 2); across ? box(x + c, y, leaf / 2, 7, 'lv-door') : box(x, y + c, leaf / 2, 7, 'lv-door'); }
        const state = open < 1e-9 ? 'closed' : open > 1 - 1e-9 ? 'open' : Math.abs(open - 0.5) < 1e-9 ? 'half open' : `${Math.round(100 * open)}% open`, cls = now ? 'm-strong' : 'm-note', [tx, ty, anchor] = across ? [x - long - 10, y - 3, 'end'] : name === 'input gate' ? [x, y + long + 20, 'middle'] : [x, y - long - 28, 'middle'];
        pen.text(tx, ty, name, cls, {anchor}); if (on) pen.text(tx, ty + 18, state, cls, {anchor, value: `gate-${name}`});
      };
      gate(m.mid, m.north, true, s.forget, 'forget gate', live === 1, s.old > 0 || step >= 1); gate(m.west, high, false, s.input, 'input gate', live === 2, s.fresh > 0 || step >= 2); gate(m.east, low, false, s.output, 'output gate', live === 3 || live === 4, s.shown > 0 || step >= 3);
      pen.text(m.mid + w / 2 + 12, m.sky - old * u / 2 + 5, 'old memory', 'm-note', {anchor: 'start'}); pen.text(m.left, shelf + 22, wide ? 'new value' : 'new', 'm-note'); pen.text(m.right, m.floor + 23, 'output', 'm-pred m-strong');
      if (s.old === 0) value(m.mid, m.sky - old * u, old, 'old'); if (s.fresh === 0) value(m.left, shelf - fresh * u, fresh, 'new');
      if (s.old === 1 && (s.fresh === 0 || s.fresh === 1)) value(m.mid, m.floor - (s.fresh ? memory : kept) * u, s.fresh ? memory : kept, 'memory');
      if (s.shown === 1) value(m.right, m.floor - out(s.output) * u, out(s.output), 'shown', 'm-pred');
      const same = s.shown === 1 && (s.mine || step >= 4) && s.output === 0; pen.text(m.mid, m.floor + 23, same ? 'memory: unchanged' : 'memory', `m-strong ${same ? 'm-pred' : 'm-input'}`, {value: same ? 'same' : 'name'});
    }
  };
});
