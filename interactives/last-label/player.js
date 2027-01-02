// In-context learning: each example in the prompt removes possible tasks, and no weight changes.
//
// Four groups have four labels in a secret order. The tracked object is the set of orders that agree
// with the examples. All 24 orders are listed, and every share is counted from those that are left.
window.BookScene('last-label-excerpt', ({root, numbers, span, num}) => {
  const groups = root.dataset.groups.split(' '), secret = numbers('secret'), turn = numbers('turn'), size = groups.length, orders = []; (function grow(head) { if (head.length === size) return orders.push(head); for (let v = 1; v <= size; v++) if (!head.includes(v)) grow([...head, v]); })([]);
  const agree = (order, k) => turn.slice(0, k).every(g => order[g - 1] === secret[g - 1]), left = Array.from({length: size + 1}, (_, k) => orders.filter(o => agree(o, k))), share = (k, g, v) => left[k].filter(o => o[g] === v).length / left[k].length, skill = k => groups.reduce((s, _, g) => s + Math.max(...secret.map((_, v) => share(k, g, v + 1))), 0) / size, pc = v => `${Math.round(100 * v)}%`, pair = k => `${groups[turn[k] - 1]} is ${secret[turn[k] - 1]}`, last = turn[size - 1] - 1, plural = n => `${n} ${n === 1 ? 'order' : 'orders'}`;
  const steps = [
    {name: 'Predict', caption: 'Four groups have labels 1 to 4 in a secret order. How many examples reveal all?'},
    {name: 'None', caption: `Without examples ${left[0].length} orders are possible. Every label has a chance of ${pc(share(0, last, 1))}.`},
    {name: 'One', caption: `“${pair(0)}” leaves ${left[1].length} orders. For the other groups label ${secret[turn[0] - 1]} is ruled out.`},
    {name: 'Two', caption: `“${pair(1)}” leaves ${left[2].length}. Group ${groups[last]} now has two labels to choose from.`},
    {name: 'Three', caption: `“${pair(2)}” leaves one. Group ${groups[last]} was never shown, and its label is known.`},
    {name: 'Takeaway', caption: 'Examples in the prompt narrow down the task. The weights stay as they are.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 326], font: 16, prompt: [14, 64, 34], table: [214, 62, 50, 46], dots: [462, 62, 40, 44, 6], score: [462, 288], alone: [150, 40]},
      narrow: {viewBox: [330, 378], font: 13.5, prompt: [6, 44, 26], table: [142, 44, 45, 32], dots: [10, 212, 52, 32, 6], score: [172, 364], alone: [90, 60]}
    },
    lit: {'ll-data': [2, 3, 4]},
    state: (step, f) => ({k: step === 0 ? 0 : step === 1 ? 0 : step <= 4 ? (f > 0.25 ? step - 1 : step - 2) : size - 1, tell: step >= 2 && step <= 4 ? 1 : 0, slide: step === 0 ? 0 : step === 1 ? span(f, 0, 0.12) : 1, asked: step === 0}),
    dial: {value: s => s.k, set: (s, k) => ({k: Math.round(k), tell: 1, slide: 1, asked: false}), text: k => `${Math.round(k)} ${Math.round(k) === 1 ? 'example' : 'examples'}`},
    publish: s => ({examples: s.k, orders: left[s.k].length, skill: skill(s.k).toFixed(5)}),
    label: s => s.asked ? 'A prompt without examples and four groups with unknown labels.' : `With ${s.k} ${s.k === 1 ? 'example' : 'examples'} ${plural(left[s.k].length)} ${left[s.k].length === 1 ? 'is' : 'are'} left, and ${pc(skill(s.k))} of the answers can be right.`,
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [px, top, line] = m.prompt, dx = m.alone[0] * (1 - s.slide), py = top + m.alone[1] * (1 - s.slide), big = wide ? 19 : 16.5;
      // The prompt with the examples that were given so far.
      const wideBox = wide ? 150 : 104; pen.text(px + dx, py - (wide ? 20 : 15), 'prompt', 'm-strong', {anchor: 'start', size: m.font}); for (let k = 0; k < size; k++) { const given = k < s.k, y = py + k * line; pen.rect(px + dx, y, wideBox, line - 6, `ll-line ${given ? 'is-given' : ''} ${given && k === s.k - 1 && s.tell ? 'is-new' : ''}`, {rx: 4}); if (given) pen.text(px + dx + wideBox / 2, y + line / 2 + 3, pair(k), 'm-strong', {size: big, value: `example-${k + 1}`}); }
      if (s.asked) { groups.forEach((g, i) => pen.text(px + dx + wideBox + (wide ? 60 : 44), py + i * line + line / 2 + 3, `${g} is ?`, 'm-input m-strong', {size: big})); return; } if (s.slide < 1) return;
      const [tx, ty, cw, ch] = m.table; pen.text(tx + 2 * cw, ty - (wide ? 32 : 26), 'label', 'm-target m-strong', {size: m.font}); secret.forEach((_, v) => pen.text(tx + (v + 0.5) * cw, ty - 9, String(v + 1), 'm-target m-strong', {size: m.font})); groups.forEach((g, i) => { const y = ty + i * ch, shown = turn.slice(0, s.k).includes(i + 1); pen.text(tx - 10, y + ch / 2 + 5, g, 'm-input m-strong', {anchor: 'end', size: big}); secret.forEach((_, v) => { const p = share(s.k, i, v + 1); pen.rect(tx + v * cw, y, cw - 3, ch - 3, 'll-empty', {rx: 2}); pen.rect(tx + v * cw, y, cw - 3, ch - 3, shown ? 'll-cell is-shown' : 'll-cell', {rx: 2, 'fill-opacity': p.toFixed(4), 'data-mark': `cell-${i + 1}-${v + 1}`}); if (p > 0) pen.text(tx + (v + 0.5) * cw - 1, y + ch / 2 + 4, pc(p), p > 0.55 ? 'll-on m-strong' : 'm-strong', {size: wide ? 15 : 13.5, value: `share-${i + 1}-${v + 1}`}); }); });
      // All orders as small tiles; those that an example rules out fade.
      const [ox, oy, ow, oh, columns] = m.dots; pen.text(ox, oy - (wide ? 20 : 14), 'possible orders', 'm-strong', {anchor: 'start', size: m.font}); pen.text(ox + columns * ow - 4, oy - (wide ? 18 : 13), String(left[s.k].length), 'm-param m-strong', {anchor: 'end', size: wide ? 24 : 19, value: 'orders'}); const on = [], off = []; orders.forEach((o, i) => (agree(o, s.k) ? on : off).push(`M${num(ox + i % columns * ow)} ${num(oy + Math.floor(i / columns) * oh)}h${ow - 6}v${oh - 8}h${6 - ow}z`)); if (off.length) pen.path(off.join(''), 'll-order is-out', {'data-mark': 'out', 'data-count': off.length}); pen.path(on.join(''), 'll-order', {'data-mark': 'left', 'data-count': on.length}); if (left[s.k].length === 1) { const i = orders.indexOf(left[s.k][0]); pen.text(ox + i % columns * ow + (ow - 6) / 2, oy + Math.floor(i / columns) * oh + (oh - 8) / 2 + 5, left[s.k][0].join(''), 'll-on m-strong', {size: wide ? 13.5 : 14}); }
      const [sx, sy] = m.score; pen.text(sx, sy, 'right answers', 'm-note', {anchor: 'start', size: m.font}); pen.text(wide ? ox + columns * ow - 4 : 322, sy + 1, pc(skill(s.k)), 'm-pred m-strong', {anchor: 'end', size: wide ? 22 : 19, value: 'skill'}); if (wide) { pen.text(px, 288, 'weights changed', 'm-note', {anchor: 'start', size: m.font}); pen.text(px + 150, 289, '0', 'm-strong', {anchor: 'end', size: 22, value: 'changed'}); } else { pen.text(px, 364, 'changed weights', 'm-note', {anchor: 'start', size: m.font}); pen.text(px + 134, 365, '0', 'm-strong', {anchor: 'end', size: 17, value: 'changed'}); }
    }
  };
});
