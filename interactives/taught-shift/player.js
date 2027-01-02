// Data augmentation: moved copies teach a model which changes leave the answer the same.
//
// A model that compares a picture with stored pictures and answers with the nearest one. The tracked
// object is the share of right answers for noisy letters that are moved sideways, first with four
// stored pictures and then with moved copies of them. Noise comes from a fixed seed.
window.BookScene('taught-shift-excerpt', ({root, numbers, span, num}) => {
  const shapes = JSON.parse(root.dataset.letters), names = Object.keys(shapes), cells = names.map(n => shapes[n].flatMap((row, i) => [...row].map((c, j) => c === '#' ? [i, j] : null).filter(Boolean))), [size] = numbers('frame'), [noise] = numbers('noise'), [seed] = numbers('seed'), [tries] = numbers('tries'), [usual, most] = numbers('reach'), [near, far, edge] = numbers('shifts'), [who, which] = numbers('shown'), start = (size - 5) / 2, kinds = names.length;
  // Every drawing is scored against every stored picture: twice the overlap minus the size of the letter.
  let s0 = seed; const next = () => (s0 = s0 * 48271 % 2147483647) / 2147483647, draw = () => { const a = next(), b = next(); return noise * Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); }, right = Array.from({length: most + 1}, () => Array(2 * edge + 1).fill(0)), samples = {}, answers = {};
  for (let s = -edge; s <= edge; s++) for (let c = 0; c < kinds; c++) for (let k = 0; k < tries; k++) { const x = Array.from({length: size * size}, draw); for (const [i, j] of cells[c]) x[(start + i) * size + start + j + s] += 1; const score = []; for (let move = -most; move <= most; move++) cells.forEach((set, g) => { let sum = -set.length; for (const [i, j] of set) sum += 2 * x[(start + i) * size + start + j + move]; score.push([sum, g, Math.abs(move)]); }); for (let reach = 0; reach <= most; reach++) { let top = null; for (const q of score) if (q[2] <= reach && (!top || q[0] > top[0])) top = q; if (top[1] === c) right[reach][s + edge]++; if (c === who && k === which) (answers[s] ??= [])[reach] = top[1]; } if (c === who && k === which) samples[s] = x; }
  const total = kinds * tries, share = (reach, s) => right[reach][s + edge] / total, pc = v => `${Math.round(100 * v)}%`, guess = 1 / kinds, pixels = n => `${n} ${n === 1 ? 'pixel' : 'pixels'}`;
  const steps = [
    {name: 'Predict', caption: `All training letters stand in the middle. Will the model know one moved by ${near} pixels?`},
    {name: 'Alone', caption: `In the middle ${pc(share(0, 0))} are right. Moved ones are only guessed.`},
    {name: 'Copies', caption: `Add copies of the training letters, moved by up to ${usual} pixels, with the same names.`},
    {name: 'Taught', caption: `Now letters moved by up to ${usual} pixels are known as well.`},
    {name: 'Beyond', caption: `Moved by ${far}, a letter is lost as before. No copy ever showed this.`},
    {name: 'Takeaway', caption: 'Copies teach the model which changes do not matter, and only those.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, thumbs: [10, 34, 70, 84], photo: [10, 142, 165], say: [192, 176], chart: [420, 704, 44, 268]},
      narrow: {viewBox: [330, 414], font: 13.5, thumbs: [4, 24, 62, 86], photo: [4, 116, 110], say: [126, 140], chart: [46, 324, 262, 372]}
    },
    lit: {'ts-copy': [2, 3]},
    state: (step, f) => ({reach: step < 2 ? 0 : usual, ghosts: step < 2 ? 0 : step === 2 ? span(f, 0.1, 0.7) : 1, move: step === 0 ? near : step === 1 ? Math.round(near * span(f, 0.35, 0.8)) : step === 4 ? near + Math.round((far - near) * span(f, 0.1, 0.5)) : near, mix: step < 3 ? 0 : step === 3 ? span(f, 0.1, 0.6) : 1, grow: step === 0 ? 0 : step === 1 ? span(f, 0.02, 0.3) : 1, asked: step === 0}),
    dial: {value: s => s.reach, set: (s, reach) => ({reach: Math.round(reach), ghosts: 1, move: near, mix: 1, grow: 1, asked: false}), text: n => Math.round(n) === 0 ? 'no copies' : `up to ${pixels(Math.round(n))}`},
    publish: s => { const used = s.mix === 1 ? s.reach : 0; return {reach: s.reach, moved: s.move, stored: kinds * (2 * s.reach + 1), share: share(used, s.move).toFixed(5), answer: names[answers[s.move][used]]}; },
    label: s => { const used = s.mix === 1 ? s.reach : 0; return s.asked ? `Four stored letters and a noisy ${names[who]}, moved by ${near} pixels.` : `With ${kinds * (2 * s.reach + 1)} stored pictures, ${pc(share(used, s.move))} of the letters moved by ${pixels(s.move)} are right.`; },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [tx, ty, ts, gap] = m.thumbs, [px, py, ps] = m.photo, unit = ts / size, used = s.mix === 1 ? s.reach : 0;
      pen.text(tx, ty - 9, s.ghosts > 0 && s.reach ? `${kinds * (2 * Math.round(s.reach * s.ghosts) + 1)} stored pictures` : `${kinds} stored pictures`, 'm-strong', {anchor: 'start', size: m.font, value: 'stored'});
      cells.forEach((set, g) => { const x = tx + g * gap, shape = move => set.map(([i, j]) => `M${num(x + (start + j + move) * unit)} ${num(ty + (start + i) * unit)}h${num(unit)}v${num(unit)}h${num(-unit)}z`).join(''); pen.rect(x, ty, ts, ts, 'ts-frame', {rx: 2}); const wideNow = Math.round(s.reach * s.ghosts); for (let move = 1; move <= wideNow; move++) for (const sign of [-1, 1]) pen.path(shape(sign * move), 'ts-ghost', {'data-mark': `ghost-${g}-${sign * move}`}); pen.path(shape(0), 'ts-letter', {'data-mark': `letter-${g}`}); });
      // The noisy new letter, its squares joined into one path per shade.
      const x = samples[s.move], tone = ps / size, shades = Array.from({length: 10}, () => []); x.forEach((v, n) => { const q = Math.max(0, Math.min(9, Math.floor((v + 0.6) / 2 * 10))); if (q > 0) shades[q].push(`M${num(px + n % size * tone)} ${num(py + Math.floor(n / size) * tone)}h${num(tone)}v${num(tone)}h${num(-tone)}z`); }); pen.rect(px, py, ps, ps, 'ts-frame', {rx: 2}); shades.forEach((d, q) => { if (d.length) pen.path(d.join(''), 'ts-pixel', {opacity: (q / 9).toFixed(2), 'data-mark': `shade-${q}`}); });
      const [sx, sy] = m.say, answer = names[answers[s.move][used]], good = answer === names[who], big = wide ? 20 : 17; pen.text(sx, sy - (wide ? 18 : 12), `a new ${names[who]}, moved`, 'm-note', {anchor: 'start', size: m.font}); pen.text(sx, sy + (wide ? 6 : 8), `by ${pixels(s.move)}`, 'm-input m-strong', {anchor: 'start', size: big, value: 'moved'}); if (!s.asked) { pen.text(sx, sy + (wide ? 54 : 44), 'the model says', 'm-note', {anchor: 'start', size: m.font}); pen.text(sx, sy + (wide ? 80 : 66), `${answer}, ${good ? 'right' : 'wrong'}`, `${good ? 'm-pred' : 'm-loss'} m-strong`, {anchor: 'start', size: big, value: 'answer'}); }
      const [c0, c1, d0, d1] = m.chart; if (s.asked) { pen.text((c0 + c1) / 2, (d0 + d1) / 2 + 12, '?', 'm-strong', {size: 34}); return; }
      const pitch = (c1 - c0) / (2 * edge + 1), Y = v => d1 - v * (d1 - d0); pen.text(c0, d0 - (wide ? 20 : 17), `right answers, moved by ${s.move}`, 'm-strong', {anchor: 'start', size: m.font}); pen.text(c1, d0 - (wide ? 18 : 16), pc(share(used, s.move)), 'm-strong', {anchor: 'end', size: wide ? 24 : 19, value: 'share'}); for (const v of [0, 0.5, 1]) pen.text(c0 - 6, Y(v) + 5, pc(v), 'm-note', {anchor: 'end', size: m.font});
      for (let move = -edge; move <= edge; move++) { const v = (share(0, move) + (share(s.reach, move) - share(0, move)) * s.mix) * s.grow, taught = s.mix > 0 && Math.abs(move) <= s.reach; pen.rect(c0 + (move + edge) * pitch + 2, Y(v), pitch - 4, d1 - Y(v), `ts-bar ${taught || move === 0 ? 'is-known' : ''} ${move === s.move ? 'is-now' : ''}`, {'data-mark': `bar-${move}`}); if (move % (wide ? 1 : 2) === 0) pen.text(c0 + (move + edge + 0.5) * pitch, d1 + (wide ? 20 : 17), String(move).replace('-', '−'), move === s.move ? 'm-input m-strong' : 'm-note', {size: m.font}); }
      pen.line(c0, d1, c1, d1, 'm-axis'); pen.line(c0, Y(guess), c1, Y(guess), 'ts-guess', {'data-mark': 'guess'}); pen.text((c0 + c1) / 2, d1 + (wide ? 42 : 34), 'moved by, in pixels', 'm-note', {size: m.font});
    }
  };
});
