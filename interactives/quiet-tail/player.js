// Padding: the cell goes on reading after the text has ended, and its state drifts away.
//
// The tracked object is the state, three numbers as small bars. The state after the last character
// is the summary that the decoder should get; its outline follows into the padding. Below, the same
// steps with a mask. The characters' numbers and the 21 weights are made up, and every state is
// computed with the recurrence and the masked update of the chapters.
window.BookScene('quiet-tail-excerpt', ({root, numbers, span, clamp01}) => {
  const text = root.dataset.text.split(''), code = JSON.parse(root.dataset.codes), [few, many] = numbers('pads'), square = name => { const v = numbers(name); return [0, 1, 2].map(r => v.slice(3 * r, 3 * r + 3)); }, U = square('input'), W = square('state'), bias = numbers('bias'), size = text.length;
  const next = (h, x) => bias.map((b, i) => Math.tanh(b + U[i].reduce((s, u, j) => s + u * x[j], 0) + W[i].reduce((s, w, j) => s + w * h[j], 0))), states = [[0, 0, 0]]; for (let t = 0; t < size + many; t++) states.push(next(states[t], t < size ? code[text[t]] : [0, 0, 0]));
  const summary = states[size], change = t => Math.hypot(...states[t].map((v, i) => v - summary[i])), show = v => v.toFixed(2);
  const steps = [
    {name: 'Predict', caption: 'A short text is filled up with zeros. Can the zeros change what was read?'},
    {name: 'Read', caption: 'The cell reads five characters. Its last state is the summary for the decoder.'},
    {name: 'Padding', caption: 'A zero is still a step. The cell updates its state, and the summary drifts away.'},
    {name: 'More', caption: 'In a batch with longer texts, the same text gets more zeros and another summary.'},
    {name: 'Mask', caption: 'A mask marks the text with 1. Where it is 0, the old state is kept.'},
    {name: 'Takeaway', caption: 'Padding is read like text, unless a mask tells the cell to stop.'}
  ];
  return {
    steps, shown: 4,
    modes: {
      wide: {viewBox: [713, 334], font: 16, from: 92, pitch: 56, tile: [42, 34], top: 10, rows: [72, 222], tall: 64, scale: 31, bar: 10, alone: 66},
      narrow: {viewBox: [330, 340], font: 13.5, from: 46, pitch: 25.7, tile: [22, 30], top: 8, rows: [72, 230], tall: 64, scale: 31, bar: 5.5, alone: 70}
    },
    lit: {'qt-mask': [4]},
    state: (step, f) => { const pads = step < 3 ? few : step === 3 ? Math.round(few + (many - few) * clamp01((f - 0.08) / 0.6)) : many; return {pads, slide: step < 4 ? 0 : step === 4 ? span(f, 0, 0.14) : 1, read: step === 0 ? 0 : step === 1 ? Math.floor(size * clamp01((f - 0.02) / 0.75) + 1e-9) : step === 2 ? size + Math.floor(few * clamp01((f - 0.02) / 0.7) + 1e-9) : size + pads, masked: step < 4 ? 0 : step === 4 ? Math.floor((size + many) * clamp01((f - 0.16) / 0.66) + 1e-9) : size + many, asked: step === 0}; },
    dial: {value: s => s.pads, set: (s, n) => ({pads: Math.round(n), read: size + Math.round(n), masked: size + Math.round(n), slide: 1, asked: false}), text: n => `${Math.round(n)} ${Math.round(n) === 1 ? 'zero' : 'zeros'}`},
    publish: s => ({pads: s.pads, read: s.read, masked: s.masked, change: s.read < size ? '' : show(change(s.read))}),
    label: s => s.read === 0 ? `The text ${text.join('')} followed by ${s.pads} zeros.` : `The cell has read ${Math.min(size, s.read)} characters` + (s.read > size ? ` and ${s.read - size} zeros, and its state has moved by ${show(change(s.read))}.` : '.') + (s.masked >= size ? ' With a mask the state stays as it was after the text.' : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, {pitch, tall, scale, bar} = m, down = m.alone * (1 - s.slide), head = m.top + down, above = m.rows[0] + down, [tw, th] = m.tile, X = t => m.from + (t + 0.5) * pitch, count = size + s.pads, name = (y, word, tone = 'm-note') => pen.text(wide ? 8 : 0, y + 5, word, tone, {anchor: 'start', size: m.font});
      const state = (t, h, y, {ghost, last}) => { const x = X(t), mid = y + tall / 2; pen.rect(x - tw / 2, y, tw, tall, `qt-box${last ? ' is-last' : ''}`, {rx: 4}); pen.line(x - tw / 2 + 2, mid, x + tw / 2 - 2, mid, 'qt-zero'); h.forEach((v, i) => pen.rect(x + (i - 1) * (bar + 1.5) - bar / 2, v > 0 ? mid - v * scale : mid, bar, Math.abs(v) * scale, `qt-bar${v > 0 ? '' : ' is-down'}`, {'data-mark': `${ghost === undefined ? 'kept' : 'read'}-${t}-${i}`})); if (ghost) summary.forEach((v, i) => pen.rect(x + (i - 1) * (bar + 1.5) - bar / 2, v > 0 ? mid - v * scale : mid, bar, Math.abs(v) * scale, 'qt-ghost')); };
      name(head + th / 2, 'text', 'm-input m-strong');
      for (let t = 0; t < count; t++) { pen.rect(X(t) - tw / 2, head, tw, th, t < size ? 'qt-char' : 'qt-pad', {rx: 4}); pen.text(X(t), head + th / 2 + 6, t < size ? (text[t] === ' ' ? '␣' : text[t]) : '0', t < size ? 'qt-on m-strong' : 'm-note', {size: wide ? 20 : 16}); }
      if (s.asked) { pen.text(X(size + 1), above + 44, '?', 'm-strong', {size: 34}); return; }
      const row = (y, upto, pick, id) => {
        for (let t = 0; t < Math.min(upto, count); t++) { if (t > 0) pen.line(X(t - 1) + tw / 2, y + tall / 2, X(t) - tw / 2, y + tall / 2, 'qt-pass'); state(t, pick(t), y, {ghost: id === 'read' ? t >= size : undefined, last: t === Math.min(upto, count) - 1 && t >= size - 1}); }
        // The last state so far goes to the decoder; its distance from the summary is written below it.
        if (upto >= size) { const t = Math.min(upto, count) - 1, far = id === 'read' ? change(t + 1) : 0, right = t > size + 1; pen.text(right ? X(t) + tw / 2 : X(t), y + tall + (wide ? 21 : 18), wide ? 'this state goes to the decoder' : 'to the decoder', 'm-strong', {anchor: right ? 'end' : 'middle', size: m.font}); if (t >= size || s.masked > 0) pen.text(right ? X(t) + tw / 2 : X(t), y + tall + (wide ? 42 : 37), `moved by ${show(far)}`, `${far > 0 ? 'm-loss' : 'm-pred'} m-strong`, {anchor: right ? 'end' : 'middle', size: wide ? 18 : 15.5, value: `moved-${id}`}); }
      };
      name(above + tall / 2, 'state', 'm-pred m-strong'); if (s.read > size) pen.text(X(size) - tw / 2, above - 7, 'dashed: the summary', 'm-loss', {anchor: 'start', size: m.font}); row(above, s.read, t => states[t + 1], 'read');
      if (s.masked > 0) { const y = m.rows[1]; name(y - 24, 'mask', 'm-param m-strong'); name(y + tall / 2, 'state', 'm-pred m-strong'); for (let t = 0; t < Math.min(s.masked, count); t++) pen.text(X(t), y - 18, t < size ? '1' : '0', `m-param m-strong`, {size: wide ? 18 : 15.5, value: `mask-${t}`}); row(y, s.masked, t => states[Math.min(t + 1, size)], 'kept'); }
    }
  };
});
