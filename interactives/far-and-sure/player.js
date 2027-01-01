// Confident far from the data: a softmax knows its borders and nothing of distance to the examples.
//
// A small ReLU network has learned three classes in a plane. The tracked object is one point and the
// confidence of the network there. The point walks away from all the data, and the view zooms out with
// it. Points and weights are stored in the panel; every confidence is computed from them.
window.BookScene('far-and-sure-excerpt', ({numbers, span, clamp01, num}) => {
  const flat = numbers('points'), P = Array.from({length: flat.length / 2}, (_, i) => flat.slice(2 * i, 2 * i + 2)), A = numbers('inner'), a = numbers('innerBias'), B = numbers('outer'), b = numbers('outerBias'), hidden = a.length, [way] = numbers('way'), home = numbers('home'), [edge, middle, end] = numbers('distances'), rad = way * Math.PI / 180, ray = r => [r * Math.cos(rad), r * Math.sin(rad)], known = Math.max(...P.map(p => Math.hypot(...p)));
  const scores = ([x, y]) => { const h = a.map((v, i) => Math.max(0, v + A[2 * i] * x + A[2 * i + 1] * y)); return b.map((v, k) => h.reduce((s, u, i) => s + u * B[hidden * k + i], v)); }, soft = z => { const top = Math.max(...z), e = z.map(v => Math.exp(v - top)), sum = e[0] + e[1] + e[2]; return e.map(v => v / sum); }, sure = p => { const q = soft(scores(p)), top = Math.max(...q); return {top, of: q.indexOf(top)}; }, pc = v => v > 0.995 ? '>99%' : `${Math.round(100 * v)}%`, names = ['circles', 'squares', 'triangles'];
  const steps = [
    {name: 'Predict', caption: 'A model has learned three classes. How sure is it far away from all of them?'},
    {name: 'At home', caption: `Inside a class it is sure, ${pc(sure(home).top)}, and it has seen many such points.`},
    {name: 'Between', caption: `Between two classes it hesitates: ${pc(sure(ray(edge)).top)}.`},
    {name: 'Away', caption: 'Now walk away from all the data. The confidence climbs again.'},
    {name: 'Far out', caption: `At a distance of ${end} the model is certain, about a place it has never seen.`},
    {name: 'Takeaway', caption: 'Confidence grows with the distance from the border. It cannot tell familiar from strange.'}
  ];
  return {
    steps, shown: 3,
    modes: {
      wide: {viewBox: [713, 326], font: 16, box: [6, 6, 352, 314], cell: 16, r: 5, chart: [424, 700, 60, 168], lines: [424, 700, 218, 290]},
      narrow: {viewBox: [330, 404], font: 13.5, box: [2, 2, 326, 220], cell: 14, r: 4.2, chart: [44, 322, 260, 372], lines: null}
    },
    lit: {'fs-far': [3, 4]},
    state: (step, f) => { const go = span(f, 0.08, 0.6), r = step < 2 ? 0 : step === 2 ? edge : step === 3 ? edge + (middle - edge) * clamp01((f - 0.06) / 0.72) : step === 4 ? middle + (end - middle) * clamp01((f - 0.05) / 0.6) : end, from = home, to = ray(edge); return {r, p: step === 0 ? null : step === 1 ? home : step === 2 ? from.map((v, j) => v + (to[j] - v) * go) : ray(r), on: step < 2 ? 0 : step === 2 ? (go === 1 ? 1 : 0) : 1, asked: step === 0}; },
    dial: {value: s => s.r, set: (s, r) => ({r, p: ray(r), on: 1, asked: false}), text: r => `distance ${r.toFixed(1)}`},
    publish: s => s.p ? {distance: num(s.r), point: s.p.map(v => v.toFixed(5)).join(' '), confidence: sure(s.p).top.toFixed(6), answer: sure(s.p).of} : {distance: num(s.r), point: '', confidence: '', answer: ''},
    label: s => s.p ? `At a distance of ${Math.hypot(...s.p).toFixed(1)} from the middle the model is ${pc(sure(s.p).top)} sure of the ${names[sure(s.p).of]}.` : 'Three classes of points in a plane, and what a model has learned from them.',
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [bx, by, bw, bh] = m.box, span0 = 2.75, view = Math.max(span0, s.p ? Math.hypot(...s.p) * 1.16 : 0), u = bw / 2 / view, cx = bx + bw / 2, cy = by + bh / 2, X = x => cx + x * u, Y = y => cy - y * u;
      // The plane in small squares, tinted by answer and by three grades of confidence; equal neighbors are joined.
      const runs = {}, c = m.cell; for (let y = by; y < by + bh - 0.5; y += c) { let last = '', from = bx; const row = Math.min(c, by + bh - y), flush = x => { if (last) (runs[last] ??= []).push(`M${num(from)} ${num(y)}h${num(x - from)}v${num(row)}h${num(from - x)}z`); }; for (let x = bx; x < bx + bw - 0.5; x += c) { const q = sure([(x + c / 2 - cx) / u, (cy - y - c / 2) / u]), key = `${q.of}${q.top < 0.7 ? 'a' : q.top < 0.95 ? 'b' : 'c'}`; if (key !== last) { flush(x); last = key; from = x; } } flush(bx + bw); } for (const [key, parts] of Object.entries(runs).sort()) pen.path(parts.join(''), `fs-land is-${key[0]} is-${key[1]}`);
      const mark = ([x, y], k, r, cls, id) => { const px = X(x), py = Y(y); if (k === 0) pen.circle(px, py, r, cls, {'data-mark': id}); else if (k === 1) pen.rect(px - r * 0.9, py - r * 0.9, 1.8 * r, 1.8 * r, cls, {'data-mark': id}); else pen.path(`M${num(px)} ${num(py - 1.2 * r)}L${num(px + 1.15 * r)} ${num(py + 0.85 * r)}L${num(px - 1.15 * r)} ${num(py + 0.85 * r)}Z`, cls, {'data-mark': id}); }, tiny = Math.max(1.6, m.r * Math.sqrt(span0 / view)); P.forEach((p, i) => mark(p, Math.floor(i / 12), tiny, `fs-point is-${Math.floor(i / 12)}`, `point-${i}`)); pen.rect(bx, by, bw, bh, 'fs-frame', {rx: 3});
      if (s.on && s.r > edge + 0.01) { pen.circle(cx, cy, known * u, 'fs-known', {'data-mark': 'known'}); pen.line(X(0), Y(0), X(s.p[0]), Y(s.p[1]), 'fs-way'); }
      if (s.p) { pen.circle(X(s.p[0]), Y(s.p[1]), wide ? 11 : 9.5, 'fs-ring', {'data-mark': 'ring'}); pen.circle(X(s.p[0]), Y(s.p[1]), 3.4, 'fs-spot'); }
      const [x0, x1, y0, y1] = m.chart; if (s.asked) { pen.text((x0 + x1) / 2, (y0 + y1) / 2 + (wide ? 40 : 10), '?', 'm-strong', {size: 34}); return; }
      const q = sure(s.p), T = r => x0 + r / end * (x1 - x0), V = v => y1 - (v - 0.3) / 0.7 * (y1 - y0), fine = Array.from({length: 61}, (_, i) => s.r * i / 60); pen.text(x0 - (wide ? 44 : 40), y0 - (wide ? 24 : 16), 'confidence', 'm-pred m-strong', {anchor: 'start', size: m.font}); pen.text(x1, y0 - (wide ? 24 : 16), pc(q.top), 'm-pred m-strong', {anchor: 'end', size: wide ? 25 : 21, value: 'confidence'}); if (!s.on) { pen.rect(x0, y0 - (wide ? 8 : 4), x1 - x0, wide ? 20 : 15, 'fs-track', {rx: 3}); pen.rect(x0, y0 - (wide ? 8 : 4), (x1 - x0) * q.top, wide ? 20 : 15, 'fs-bar', {rx: 3, 'data-mark': 'bar'}); return; }
      pen.rect(x0, y0, T(known) - x0, y1 - y0, 'fs-zone'); pen.text(x0 + 6, y1 - 8, 'data', 'm-note', {anchor: 'start', size: m.font}); pen.line(x0, y1, x1, y1, 'm-axis'); pen.line(x0, y0, x0, y1, 'm-axis'); for (const v of [0.5, 1]) { pen.text(x0 - 6, V(v) + 5, `${100 * v}%`, 'm-note', {anchor: 'end', size: m.font}); pen.line(x0, V(v), x1, V(v), 'fs-grid'); } pen.path('M' + fine.map(r => `${num(T(r))} ${num(V(sure(ray(r)).top))}`).join('L'), 'fs-curve', {'data-mark': 'curve'}); pen.circle(T(s.r), V(q.top), wide ? 7 : 6, 'fs-now', {'data-mark': 'now'});
      const axis = (y, x) => { for (const r of [0, 5, 10]) pen.text(T(r), y, String(r), 'm-note', {size: m.font}); if (x) pen.text(x1 - 18, y, 'distance', 'm-note', {anchor: 'end', size: m.font}); }; if (!m.lines) { axis(y1 + 19, true); return; }
      const [l0, l1, s0, s1] = m.lines, all = [0, end].flatMap(r => scores(ray(r))), lo = Math.min(...all), hi = Math.max(...all), S = v => s1 - (v - lo) / (hi - lo) * (s1 - s0); pen.text(l0 - 44, s0 - 12, 'the three scores', 'm-param m-strong', {anchor: 'start', size: m.font}); pen.line(l0, s1, l1, s1, 'm-axis'); [0, 1, 2].forEach(k => pen.path('M' + fine.map(r => `${num(T(r))} ${num(S(scores(ray(r))[k]))}`).join('L'), `fs-score is-${k}`, {'data-mark': `score-${k}`})); axis(s1 + 22, true);
    }
  };
});
