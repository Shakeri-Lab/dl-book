// Several heads: one set of weights can only mix two words, two sets keep them apart.
//
// A sentence with two animals and what the word between them reads. The tracked objects are the
// two animals. The weights are made up and pure; the readings are computed from the weights and
// the order of the words.
window.BookScene('two-heads-excerpt', ({root, span, num}) => {
  const words = root.dataset.words.split(' '), reader = Number(root.dataset.reader), [before, after] = root.dataset.pair.split(' ').map(Number), Reader = words[reader][0].toUpperCase() + words[reader].slice(1), names = [words[before], words[after]], half = '½';
  const order = swapped => words.map((w, i) => !swapped ? w : i === before ? words[after] : i === after ? words[before] : w), said = swapped => order(swapped).join(' ');
  const steps = [
    {name: 'Predict', caption: `“${Reader}” needs to know who ${words[reader]} whom. Is one set of weights enough?`},
    {name: 'One head', caption: `One head has one set of weights. It reads half of ${names[0]} and half of ${names[1]}.`},
    {name: 'Swap', caption: `Swap the two animals. The mixture is the same, so who ${words[reader]} whom is lost.`},
    {name: 'Two heads', caption: 'Two heads have separate weights. One reads the animal before, the other the animal after.'},
    {name: 'Swap back', caption: 'Swap them back. Now the two readings change places, and the sentences differ.'},
    {name: 'Takeaway', caption: 'Each head reads its own word, and the results stay side by side.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 318], font: 17, box: [112, 42], gap: 16, x: 44, y: 104, rise: 74, rows: [212, 268], head: 184, read: [330, 200, 36], verdict: 690, label: 15},
      narrow: {viewBox: [330, 318], font: 14, box: [60, 34], gap: 6, x: 3, y: 100, rise: 66, rows: [204, 262], head: 178, read: [168, 108, 32], verdict: 326, label: 13.5}
    },
    lit: {'th-reading': [1, 3], 'th-joining': [4]},
    state: (step, f) => ({turned: step < 2 ? 0 : step === 2 ? span(f, 0.05, 0.4) : step === 3 ? 1 : step === 4 ? 1 - span(f, 0.05, 0.4) : 0, heads: step === 0 ? 0 : step < 3 ? 1 : 2, first: step === 0 ? 0 : step === 1 || step === 3 ? span(f, 0.3, 0.55) : 1, second: step === 2 || step === 4 ? span(f, 0.45, 0.65) : step === 5 ? 1 : 0, asked: step === 0}),
    publish: s => ({heads: s.heads, order: said(s.turned >= 0.5), same: s.second === 1 ? Number(s.heads === 1) : ''}),
    label: s => `The sentence “${said(s.turned >= 0.5)}”.` + (s.heads === 1 ? ` One head lets “${words[reader]}” read half of each animal.` : s.heads === 2 ? ` Two heads let “${words[reader]}” read the animal before it and the animal after it separately.` : '') + (s.second === 1 ? s.heads === 1 ? ' Both sentences give the same reading.' : ' The two sentences give different readings.' : ''),
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [w, h] = m.box, X = i => m.x + i * (w + m.gap), mid = i => X(i) + w / 2, kind = name => name === names[0] ? 'is-one' : name === names[1] ? 'is-two' : 'is-plain';
      // The arcs belong to the places, so they stay when the animals change places.
      const arc = (i, cls, label, lift) => { const a = mid(i), b = mid(reader) + Math.sign(i - reader) * (wide ? 20 : 11), y = m.y - 3; pen.path(`M${num(a)} ${y}C${num(a)} ${y - lift} ${num(b)} ${y - lift} ${num(b)} ${y - 9}`, `th-arc ${cls}`, {'data-mark': `arc-${i}`}); pen.path(`M${num(b - 6)} ${y - 10}L${num(b)} ${y}L${num(b + 6)} ${y - 10}Z`, `th-tip ${cls}`); pen.text((a + b) / 2, y - 0.75 * lift - 9, label, `m-strong th-name ${cls}`, {size: m.label, value: `arc-${i}`}); };
      if (s.heads === 1) { arc(before, 'is-shared', '50%', m.rise); arc(after, 'is-shared', '50%', m.rise); } else if (s.heads === 2) { arc(before, 'is-head-1', 'head 1', m.rise); arc(after, 'is-head-2', 'head 2', m.rise); }
      words.forEach((word, i) => { const goes = i === before ? after : i === after ? before : i, x = X(i) + (X(goes) - X(i)) * s.turned, lift = goes === i ? 0 : (i < goes ? 1 : -1) * Math.sin(Math.PI * s.turned) * (h + 8), y = m.y + lift; pen.rect(num(x), num(y), w, h, `th-word ${i === reader ? 'is-reader' : kind(word)}`, {rx: 6, 'data-mark': `word-${i}`}); pen.text(x + w / 2, y + h / 2 + 6, word, i === before || i === after || i === reader ? 'm-strong' : 'm-note', {size: m.font}); });
      if (s.asked) { pen.text(mid(reader), m.y - 28, '?', 'm-strong', {size: 32}); return; }
      const [rx, rw, rh] = m.read; pen.text(rx, m.head, `“${words[reader]}” reads`, 'm-note', {anchor: 'start', size: m.label});
      const row = (y, swapped, seen, id) => { if (seen <= 0) return; pen.text(m.x + (wide ? 0 : 3), y + rh / 2 + 5, said(swapped), 'm-strong', {anchor: 'start', size: wide ? 17 : 13, opacity: seen, value: `said-${id}`}); const now = order(swapped);
        if (s.heads === 1) { pen.rect(rx, y, rw, rh, 'th-read is-mix', {rx: 5, opacity: seen, 'data-mark': `mix-${id}`}); pen.text(rx + rw / 2, y + rh / 2 + 6, `${half} ${names[0]} + ${half} ${names[1]}`, 'm-strong', {size: wide ? 17 : 13.2, opacity: seen, value: `read-${id}`}); }
        else [now[before], now[after]].forEach((name, k) => { const part = rw / 2 - 3, x = rx + k * (part + 6); pen.rect(x, y, part, rh, `th-read ${kind(name)}`, {rx: 5, opacity: seen, 'data-mark': `read-${id}-${k}`}); pen.text(x + part / 2, y + rh / 2 + 6, name, 'm-strong', {size: wide ? 17 : 14, opacity: seen, value: `read-${id}-${k}`}); }); };
      // The first row is the sentence that the step starts from, the second the swapped one.
      const start = s.heads === 2; row(m.rows[0], start, s.first, 0); row(m.rows[1], !start, s.second, 1);
      if (s.second === 1) pen.text(m.verdict, (m.rows[0] + m.rows[1] + rh) / 2 + 6, s.heads === 1 ? 'same' : 'differ', `m-strong ${s.heads === 1 ? 'm-loss' : 'm-pred'}`, {anchor: 'end', size: wide ? 21 : 14.5, value: 'verdict'});
    }
  };
});
