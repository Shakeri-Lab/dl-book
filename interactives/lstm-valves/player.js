// Three gates: what the memory forgets, what it adds, and what it shows.
//
// The tracked object is the memory bar on the upper lane. The panel's data-* attributes hold
// round example values and gate openings; the sums and the tanh are computed here.
window.BookScene('lstm-valves-excerpt', ({numbers, span}) => {
  const [old] = numbers('carry'), [fresh] = numbers('candidate'), [, keep] = numbers('forget'), [, add] = numbers('input'), [, half] = numbers('output');
  const kept = old * keep, memory = kept + fresh * add, out = open => open * Math.tanh(memory), show = v => v.toFixed(v === 0 || Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? 1 : 2);
  const steps = [
    {name: 'Predict', caption: 'An LSTM carries a memory. If its output gate closes, is the memory lost?'},
    {name: 'Forget', caption: `The forget gate is half open. It keeps half of the old memory: ${show(kept)}.`},
    {name: 'Add', caption: `The input gate opens and adds the new value ${show(fresh)}. The memory is ${show(memory)}.`},
    {name: 'Show', caption: `The output gate is half open. It shows part of the memory: ${show(out(half))}.`},
    {name: 'Close', caption: `Now the output gate closes. The output is 0, and the memory still holds ${show(memory)}.`},
    {name: 'Takeaway', caption: 'Three gates decide what the memory forgets, what it adds and what it shows.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 344], font: 15, unit: 56, bar: 34, lane: 104, old: 66, forget: 198, rest: 280, plus: 360, memory: 520, low: 268, fresh: 66, input: 198, tanh: 142, output: 208, out: 326},
      narrow: {viewBox: [330, 430], font: 13, unit: 54, bar: 26, lane: 104, old: 24, forget: 80, rest: 113, plus: 147, memory: 262, low: 300, fresh: 24, input: 80, tanh: 152, output: 232, out: 400}
    },
    lit: {'lv-forget': [1], 'lv-input': [2], 'lv-output': [3, 4]},
    state: (step, f) => ({
      forget: step === 0 ? 1 : step === 1 ? 1 - (1 - keep) * span(f, 0.05, 0.25) : keep, input: step < 2 ? 0 : step === 2 ? add * span(f, 0.03, 0.2) : add,
      output: step < 3 ? 0 : step === 3 ? half * span(f, 0.05, 0.25) : step === 4 ? half * (1 - span(f, 0.15, 0.5)) : 0,
      old: step === 0 ? 0 : step === 1 ? span(f, 0.3, 0.8) : 1, fresh: step < 2 ? 0 : step === 2 ? span(f, 0.22, 0.6) : 1, joined: step < 2 ? 0 : step === 2 ? span(f, 0.62, 0.85) : 1, shown: step < 3 ? 0 : step === 3 ? span(f, 0.3, 0.85) : 1
    }),
    publish: s => ({memory: s.joined ? memory : s.old === 1 ? kept : old, output: s.shown === 1 ? out(s.output) : 0}),
    label: (s, step) => ['A memory bar of height 1 in front of three gates.', `The memory has passed the forget gate and is ${show(kept)}.`, `The new value has joined. The memory is ${show(memory)}.`, `The output is ${show(out(half))}, and the memory is ${show(memory)}.`, `The output is 0, and the memory is still ${show(memory)}.`, `All three gates, the memory at ${show(memory)} and the output at 0.`][step],
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, w = m.bar, u = m.unit, big = wide ? 18 : 16;
      const bar = (x, base, value, cls, id, text = show(value)) => { pen.rect(x - w / 2, base - value * u, w, value * u, cls, {'data-mark': id}); if (text) pen.text(x, base - value * u - 7, text, 'm-input m-strong', {size: big, value: id}); };
      // Lanes first: memory above, new value below, output downwards.
      pen.arrow(m.old - w / 2 - 6, m.lane, m.memory + w / 2 + (wide ? 60 : 40), m.lane, 'lv-lane', {head: 13});
      pen.path(`M${m.fresh - w / 2} ${m.low}H${m.plus}V${m.lane + 14}`, 'lv-pipe'); pen.path(`M${m.memory} ${m.lane}V${m.out}`, 'lv-pipe');
      const gate = (x, y, down, open, name, active, on) => {
        const long = 24, gap = 40 * open / 2, thick = 13;
        pen.rect(x - (down ? long : thick), y - (down ? thick : long), 2 * (down ? long : thick), 2 * (down ? thick : long), active ? 'lv-gate is-now' : 'lv-gate', {rx: 4});
        for (const side of [-1, 1]) { const length = 20 - gap; if (length > 0.2) { const at = side < 0 ? -20 : gap; if (down) pen.rect(x + at, y - 9, length, 18, 'lv-door'); else pen.rect(x - 9, y + at, 18, length, 'lv-door'); } }
        const state = open === 0 ? 'closed' : open === 1 ? 'open' : Math.abs(open - 0.5) < 1e-9 ? 'half open' : '';
        if (down) { pen.text(x - 32, y - 2, name, active ? 'm-strong' : 'm-note', {anchor: 'end'}); if (on) pen.text(x - 32, y + 16, state, active ? 'm-strong' : 'm-note', {anchor: 'end', value: `gate-${name}`}); }
        else { pen.text(x, y + 42, name, active ? 'm-strong' : 'm-note'); if (on) pen.text(x, y + 59, state, active ? 'm-strong' : 'm-note', {value: `gate-${name}`}); }
      };
      gate(m.forget, m.lane, false, s.forget, 'forget gate', step === 1, step >= 1); gate(m.input, m.low, false, s.input, 'input gate', step === 2, step >= 2); gate(m.memory, m.output, true, s.output, 'output gate', step === 3 || step === 4, step >= 3);
      pen.rect(m.memory - 24, m.tanh - 12, 48, 24, 'lv-tanh', {rx: 4}); pen.text(m.memory, m.tanh + 5, 'tanh', '', {size: 13});
      pen.circle(m.plus, m.lane, 14, 'lv-plus'); pen.text(m.plus, m.lane + 7, '+', 'm-strong', {size: 21});
      pen.text(m.old, m.lane + 22, wide ? 'old memory' : 'old', 'm-input'); pen.text(m.memory + (wide ? w / 2 + 10 : 0), wide ? m.lane - 12 : m.lane - 1.0 * u - 28, 'memory', 'm-input m-strong', {anchor: wide ? 'start' : 'middle'}); pen.text(m.fresh, m.low + 22, wide ? 'new value' : 'new', 'm-input'); pen.text(m.memory + w / 2 + 10, m.out - 4, 'output', 'm-input m-strong', {anchor: 'start', size: wide ? 15 : 12.5});
      // The old memory leaves an outline behind, passes its gate and waits at the sum.
      if (s.old > 0) pen.rect(m.old - w / 2, m.lane - old * u, w, old * u, 'lv-ghost');
      if (s.joined < 1) { const x = m.old + (m.rest - m.old) * s.old, through = Math.max(0, Math.min(1, (x - m.forget + 12) / 24)), value = s.joined ? kept : old - (old - kept) * through; if (!s.joined) bar(x, m.lane, value, 'lv-value', 'memory', through === 0 || through === 1 ? show(value) : ''); }
      if (step < 2 || s.fresh < 0.02) { if (step) bar(m.fresh, m.low, fresh, 'lv-value is-new', 'fresh'); }
      else { pen.rect(m.fresh - w / 2, m.low - fresh * u, w, fresh * u, 'lv-ghost'); if (s.fresh < 1) { const across = m.plus - m.fresh, up = m.low - m.lane - 20, far = s.fresh * (across + up); bar(m.fresh + Math.min(far, across), m.low - Math.max(0, far - across), fresh, 'lv-value is-new', 'fresh', ''); } }
      if (s.joined) {
        const x = m.plus + (m.memory - m.plus) * s.joined; bar(x, m.lane, memory, 'lv-value', 'memory', s.joined === 1 ? show(memory) : '');
        if (step >= 4 && s.output === 0) pen.text(x + w / 2 + 10, m.lane - (wide ? 32 : 24), 'unchanged', 'm-pred m-strong', {anchor: 'start', size: wide ? 15 : 12.5, value: 'same', opacity: wide ? 1 : 0});
      }
      if (s.shown > 0) {
        const y = m.lane + (m.out - m.lane) * s.shown, squashed = y > m.tanh ? Math.tanh(memory) : memory, value = y > m.output ? squashed * s.output : squashed;
        if (s.shown < 1) pen.rect(m.memory - w / 2, y - value * u / 2, w, value * u, 'lv-value is-out'); else { pen.line(m.memory - w / 2 - 4, m.out, m.memory + w / 2 + 4, m.out, 'm-axis'); if (step >= 4) pen.rect(m.memory - w / 2, m.out - out(half) * u, w, out(half) * u, 'lv-ghost'); bar(m.memory, m.out, out(s.output), 'lv-value is-out', 'output', ''); if (s.output === 0 || s.output === half) pen.text(m.memory - w / 2 - 9, m.out - 2, s.output ? show(out(half)) : '0', 'm-input m-strong', {anchor: 'end', size: big, value: 'shown'}); }
      }
    }
  };
});
