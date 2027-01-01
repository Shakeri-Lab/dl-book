// PCA needs centered data: otherwise the first direction only points to the middle of the cloud.
//
// The plane holds twelve points and the line that SVD finds for them, always through the origin. The
// tracked object is this line; while the cloud slides to the origin, it turns. The points are made up,
// and the line is the leading direction of the table as it stands, computed for every position.
window.BookScene('off-center-excerpt', ({numbers, span, num}) => {
  const flat = numbers('points'), P = flat.filter((_, i) => i % 2 === 0).map((x, i) => [x, flat[2 * i + 1]]), mean = [0, 1].map(j => P.reduce((s, p) => s + p[j], 0) / P.length), far = Math.hypot(...mean);
  const look = c => { const Q = P.map(p => p.map((v, j) => v - (1 - c) * mean[j])), M = (i, j) => Q.reduce((s, q) => s + q[i] * q[j], 0) / Q.length, a = M(0, 0), b = M(0, 1), d = M(1, 1), turn = Math.atan2(2 * b, a - d) / 2, left = (a + d) / 2 - Math.hypot((a - d) / 2, b), u = [Math.cos(turn), Math.sin(turn)]; return {Q, u, left: Math.max(0, left), angle: ((turn * 180 / Math.PI) % 180 + 180) % 180}; }, two = v => v.toFixed(2);
  const steps = [
    {name: 'Predict', caption: 'SVD looks for the strongest direction of these points. Which line will it find?'},
    {name: 'Origin', caption: 'SVD measures from the origin. To it, every point is a long arrow.'},
    {name: 'Line', caption: 'The best line points to the middle of the cloud. Across it, much is left over.'},
    {name: 'Center', caption: 'Subtract the mean. The cloud slides to the origin, and the line turns.'},
    {name: 'Direction', caption: 'Now the line runs along the cloud, and very little is left over.'},
    {name: 'Takeaway', caption: 'Center first. Then the first direction shows how the points differ.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 322], font: 16, origin: [96, 214], unit: 47, box: [6, 6, 400, 308], notes: [446, 84], long: 250, r: 7},
      narrow: {viewBox: [330, 360], font: 13.5, origin: [76, 184], unit: 38.5, box: [2, 4, 326, 264], notes: [4, 296], long: 322, r: 5.5}
    },
    lit: {'oc-left': [2, 4], 'oc-mean': [3]},
    state: (step, f) => ({c: step < 3 ? 1 : step === 3 ? 1 - span(f, 0.12, 0.8) : 0, rays: step === 1 ? span(f, 0.08, 0.6) : step === 2 ? 1 - span(f, 0, 0.15) : 0, line: step < 2 ? 0 : step === 2 ? span(f, 0.15, 0.45) : 1, drops: step < 2 ? 0 : step === 2 ? span(f, 0.5, 0.75) : 1, asked: step === 0}),
    dial: {value: s => s.c * far, set: (s, v) => ({c: Math.min(1, v / far), rays: 0, line: 1, drops: 1, asked: false}), text: v => `${v.toFixed(1)} units`},
    publish: s => { const {angle, left} = look(s.c); return {distance: num(s.c * far), angle: angle.toFixed(4), left: left.toFixed(6)}; },
    label: s => { const {angle, left} = look(s.c); return `Twelve points whose center lies ${two(s.c * far)} from the origin.` + (s.line === 1 ? ` The line that SVD finds has an angle of ${Math.round(angle)}°, and ${two(left)} is left over.` : ''); },
    picture(s, m, pen) {
      const wide = m.viewBox[0] > 600, [ox, oy] = m.origin, u = m.unit, [bx, by, bw, bh] = m.box, X = x => ox + x * u, Y = y => oy - y * u, {Q, u: dir, left, angle} = look(s.c), middle = mean.map(v => v * s.c);
      pen.rect(bx, by, bw, bh, 'oc-plane', {rx: 4}); pen.line(bx, oy, bx + bw, oy, 'oc-axis'); pen.line(ox, by, ox, by + bh, 'oc-axis');
      // Where the cloud came from, and the way by which every point was moved.
      if (s.c < 1) { P.forEach(p => pen.circle(X(p[0]), Y(p[1]), m.r, 'oc-before')); pen.arrow(X(mean[0]), Y(mean[1]), X(middle[0]), Y(middle[1]), 'oc-move', {head: 11, 'data-mark': 'move'}); pen.text(X(mean[0] * 0.62) + 6, Y(mean[1] * 0.62) + (wide ? 30 : 26), '− mean', 'm-param m-strong oc-halo', {anchor: 'start', size: m.font, opacity: s.c > 0.5 ? 0 : 1}); }
      // The line is cut where it leaves the plane.
      if (s.line > 0) { const reach = sign => Math.min(...[[sign * dir[0], ox, bx, bx + bw], [-sign * dir[1], oy, by, by + bh]].map(([d, o, lo, hi]) => Math.abs(d) < 1e-9 ? Infinity : ((d > 0 ? hi : lo) - o) / d)) * s.line, a = reach(-1), b = reach(1); pen.line(ox - a * dir[0], oy + a * dir[1], ox + b * dir[0], oy - b * dir[1], 'oc-line', {'data-mark': 'line'}); }
      Q.forEach((q, i) => { if (s.rays > 0) pen.arrow(ox, oy, X(q[0] * s.rays), Y(q[1] * s.rays), 'oc-ray', {head: 9, opacity: s.rays < 1 && s.line > 0 ? s.rays : undefined, 'data-mark': `ray-${i}`}); const t = q[0] * dir[0] + q[1] * dir[1]; if (s.drops > 0) pen.line(X(q[0]), Y(q[1]), X(q[0] + (t * dir[0] - q[0]) * s.drops), Y(q[1] + (t * dir[1] - q[1]) * s.drops), 'oc-drop', {'data-mark': `drop-${i}`}); });
      Q.forEach((q, i) => pen.circle(X(q[0]), Y(q[1]), m.r, 'oc-point', {'data-mark': `point-${i}`}));
      const mx = X(middle[0]), my = Y(middle[1]), arm = wide ? 8 : 7; if (!s.asked) { pen.path(`M${num(mx - arm)} ${num(my - arm)}L${num(mx + arm)} ${num(my + arm)}M${num(mx - arm)} ${num(my + arm)}L${num(mx + arm)} ${num(my - arm)}`, 'oc-mean', {'data-mark': 'mean'}); if (s.c === 1) pen.text(mx + (wide ? 33 : 27), my + (wide ? 17 : 15), 'mean', 'm-param m-strong oc-halo', {anchor: 'start', size: m.font}); }
      pen.circle(ox, oy, 4, 'oc-origin'); if (s.c === 1) pen.text(ox + 8, oy + (wide ? 20 : 17), 'origin', 'm-note oc-halo', {anchor: 'start', size: m.font}); if (s.asked) { pen.text(X(1.3), Y(1.9), '?', 'm-strong', {size: 34}); return; }
      if (s.drops < 1) return;
      const [nx, ny] = m.notes, full = 1.6; pen.text(nx, ny, wide ? 'left over by one direction' : 'left over by one direction', 'm-loss m-strong', {anchor: 'start', size: m.font}); pen.text(nx + m.long, ny, two(left), 'm-strong', {anchor: 'end', size: wide ? 20 : 17, value: 'left'}); pen.rect(nx, ny + 9, m.long, wide ? 20 : 15, 'oc-track', {rx: 3}); pen.rect(nx, ny + 9, m.long * Math.min(1, left / full), wide ? 20 : 15, 'oc-bar', {rx: 3, 'data-mark': 'left'}); const ay = ny + (wide ? 84 : 48); pen.text(nx, ay, 'angle of the line', 'm-pred m-strong', {anchor: 'start', size: m.font}); pen.text(nx + m.long, ay, `${Math.round(angle)}°`, 'm-strong', {anchor: 'end', size: wide ? 20 : 17, value: 'angle'});
    }
  };
});
