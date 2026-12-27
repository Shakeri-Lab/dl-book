// A dense unit keeps its score when pixels and weights move together, and only then.
//
// Each column is one pair of pixel and weight. The tracked objects are the eight products.
// The panel's data-* attributes hold a made-up row of pixels, weights, a shuffle and a shift.
window.BookScene('shift-shuffle-excerpt', ({numbers, span}) => {
  const weights = numbers('weights'), pixels = numbers('pixels'), order = numbers('permutation'), [shift] = numbers('shift'), n = weights.length;
  const slot = i => order.indexOf(i), moved = weights.map((_, i) => i >= shift ? pixels[i - shift] : 0), score = list => list.reduce((sum, x, i) => sum + x * weights[i], 0), show = v => v.toFixed(2);
  const first = score(pixels), slid = score(moved);
  const steps = [
    {name: 'Predict', caption: 'A unit multiplies each pixel by its weight and adds up. Does the order matter?'},
    {name: 'Score', caption: `The eight products add up to a score of ${show(first)}.`},
    {name: 'Shuffle both', caption: `Shuffle pixels and weights together. Every pair survives, and the score stays ${show(first)}.`},
    {name: 'Slide pixels', caption: `Slide only the pixels, and each weight meets a different one. The score becomes ${show(slid)}.`},
    {name: 'Takeaway', caption: 'What counts is which weight meets which pixel, not where the pair stands.'}
  ];
  return {
    steps, shown: 1,
    modes: {
      wide: {viewBox: [713, 344], font: 15, left: 110, gap: 72, half: 22, rows: [78, 152, 240], unit: 44, score: 314, bar: 250},
      narrow: {viewBox: [330, 360], font: 13, left: 78, gap: 31, half: 11, rows: [80, 160, 252], unit: 46, score: 334, bar: 100}
    },
    lit: {'sx-sum': [1, 2, 3]},
    // place[i] is the column of pair i; slide moves only the pixels.
    state: (step, f) => ({mix: step === 2 ? span(f, 0.05, 0.6) : 0, slide: step < 3 ? 0 : step === 3 ? span(f, 0.3, 0.7) : 1, back: step === 3 ? 1 - span(f, 0, 0.22) : 0, products: step === 0 ? 0 : step === 1 ? span(f, 0.05, 0.4) : 1, sum: step === 0 ? 0 : step === 1 ? span(f, 0.45, 0.8) : 1}),
    publish: s => ({score: s.slide === 1 ? slid : first}),
    label: s => `Eight pixels above eight weights` + (s.sum === 1 ? `. Their products add up to ${show(s.slide === 1 ? slid : first)}.` : '.'),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, turn = Math.max(s.mix, s.back), X = c => m.left + c * m.gap + m.half, at = i => i + (slot(i) - i) * turn, [r0, r1, r2] = m.rows, settled = s.slide === 0 || s.slide === 1;
      const bar = (x, y, value, cls, id, faint) => pen.rect(x - m.half, value >= 0 ? y - value * m.unit : y, 2 * m.half, Math.max(1, Math.abs(value) * m.unit), cls, {'data-mark': id, opacity: faint});
      for (const [y, name, cls] of [[r0, 'pixels', 'm-input'], [r1, 'weights', 'm-param'], ...(s.products ? [[r2, 'products', '']] : [])]) { pen.text(0, y - 4, name, `${cls} m-strong`, {anchor: 'start'}); pen.line(m.left - 6, y, m.left + (n - 1) * m.gap + 2 * m.half + 6, y, 'm-axis'); }
      for (let i = 0; i < n; i++) {
        const x = X(at(i)), px = X(at(i) + s.slide * shift), gone = i + shift >= n && s.slide > 0;
        pen.text(x, 18, String(i + 1), 'm-note', {size: 13, opacity: s.slide ? 0 : 1});
        if (!gone) bar(px, r0, pixels[i], 'sx-pixel', `pixel-${i}`); else if (s.slide < 1) bar(px, r0, pixels[i], 'sx-pixel', `pixel-${i}`, 1 - s.slide);
        bar(x, r1, weights[i], 'sx-weight', `weight-${i}`);
        if (s.products) { const value = s.slide === 1 ? moved[i] * weights[i] : pixels[i] * weights[i]; bar(x, r2, value * s.products, settled ? 'sx-product' : 'sx-product is-stale', `product-${i}`); }
        if (s.slide === 1 && i < shift) pen.text(X(i), r0 - 8, '0', 'm-note');
      }
      if (s.slide > 0) pen.text(X(n / 2 - 0.5), 18, `pixels moved ${shift} to the right`, 'm-input m-strong');
      if (s.sum) {
        const value = s.slide === 1 ? slid : first; pen.text(0, m.score + 5, 'score', 'm-pred m-strong', {anchor: 'start'});
        if (settled) { pen.rect(m.left, m.score - 11, value * m.bar * s.sum, 22, 'sx-score', {'data-mark': 'score'}); if (s.sum === 1) pen.text(m.left + value * m.bar + 12, m.score + 7, show(value), 'm-pred m-strong', {anchor: 'start', size: wide ? 21 : 18, value: 'score'}); }
        if (step >= 3 && s.slide === 1) { pen.line(m.left + first * m.bar, m.score - 17, m.left + first * m.bar, m.score + 17, 'sx-before', {'data-mark': 'before'}); pen.text(m.left + first * m.bar, m.score - 22, `before ${show(first)}`, 'm-note', {size: 13}); }
      }
    }
  };
});
