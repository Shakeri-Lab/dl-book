// One kernel, slid over one image: nine products, one sum, one output pixel, then repeat.
//
// The tracked object is the window. It lands on a patch, its nine products appear in the
// middle, their sum becomes one output pixel, and then the same window visits every position.
// The panel's data-* attributes hold the image and the kernel; every product and sum is
// computed here with no padding and a step of one pixel.
window.BookScene('convolution-excerpt', ({root, numbers, span, clamp01}) => {
  const [rows, cols] = numbers('shape'), image = numbers('image'), kernel = numbers('kernel'), [shownRow, shownCol] = numbers('patch');
  const pixel = (r, c) => image[r * cols + c], high = rows - 2, wideOut = cols - 2, visits = high * wideOut;
  const products = (r, c) => kernel.map((w, i) => w * pixel(r + Math.floor(i / 3), c + i % 3));
  const total = list => list.reduce((sum, v) => sum + v, 0);
  const output = Array.from({length: visits}, (_, k) => total(products(Math.floor(k / wideOut), k % wideOut)));
  const most = Math.max(...output.map(Math.abs)), home = shownRow * wideOut + shownCol;
  const sweep = f => {
    const u = (visits - 1) * clamp01((f - 0.05) / 0.85) + 1e-9, k = Math.min(visits - 1, Math.floor(u));
    return k === visits - 1 ? k : k + 0.999 * span(u - k, 0.6, 1);
  };
  const show = v => v < 0 ? `−${-v}` : String(v);
  const steps = [
    {name: 'Predict', caption: 'A 3 × 3 kernel will slide over this image. Where will it respond?'},
    {name: 'Place', caption: 'Lay the kernel on one patch: nine weights over nine pixels.'},
    {name: 'Multiply', caption: 'Multiply each pixel by the weight that covers it.'},
    {name: 'Add', caption: `Add the nine products. The sum, ${show(output[home])}, is one output pixel.`},
    {name: 'Slide', caption: 'Slide one pixel and repeat, always with the same nine weights.'},
    {name: 'Takeaway', caption: 'The output is large where the image changes and zero where it is flat.'}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 300], font: 15, cell: 38, image: [10, 60], grid: [282, 62], gw: 62, gh: 54, out: [546, 98], oc: 38, small: 13},
      narrow: {viewBox: [330, 400], font: 13.5, cell: 31, image: [6, 30], grid: [63, 226], gw: 68, gh: 46, out: [211, 61], oc: 28, small: 13}
    },
    lit: {'cv-multiply': [2], 'cv-add': [3], 'cv-slide': [4]},
    state: (step, f) => ({
      land: step === 0 ? 0 : step === 1 ? span(f, 0.1, 0.6) : 1,
      made: step < 2 ? 0 : step === 2 ? Math.floor(9 * clamp01((f - 0.05) / 0.75) + 1e-9) : 9,
      sum: step < 3 ? 0 : step === 3 ? span(f, 0.15, 0.6) : 1,
      // The sweep rests on a patch for most of a visit, then glides to the next one.
      visit: step === 4 ? sweep(f) : home,
      filled: step < 4 ? 0 : step === 4 ? Math.floor(sweep(f)) + 1 : visits
    }),
    publish: s => ({written: s.filled || (s.sum === 1 ? 1 : 0), output: s.filled === visits ? JSON.stringify(output) : 'none'}),
    label: s => `An image ${rows} by ${cols}, dark on the left and bright on the right, and a 3 by 3 kernel.`
      + (s.made === 9 && s.filled === 0 ? ` On the marked patch the products are ${products(shownRow, shownCol).map(show).join(', ')}.` : '')
      + (s.sum === 1 && s.filled === 0 ? ` They add to ${show(output[home])}.` : '')
      + (s.filled === visits ? ` Every row of the ${high} by ${wideOut} output reads ${output.slice(0, wideOut).map(show).join(', ')}.` : ''),
    picture(s, m, pen, step) {
      const wide = m.viewBox[0] > 600, [ix, iy] = m.image, [gx, gy] = m.grid, [ox, oy] = m.out;
      const at = Math.floor(s.visit), glide = s.visit - at, row = Math.floor(at / wideOut), col = at % wideOut;
      const upRow = Math.floor((at + 1) / wideOut), upCol = (at + 1) % wideOut, seenRow = row + (upRow - row) * glide, seenCol = col + (upCol - col) * glide;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        pen.rect(ix + c * m.cell, iy + r * m.cell, m.cell, m.cell, pixel(r, c) ? 'cv-pixel is-bright' : 'cv-pixel');
      }
      pen.text(ix + cols * m.cell / 2, iy - 12, 'image', 'm-input m-strong');
      // The kernel starts as its own grid in the middle and lands on the patch.
      const px = ix + seenCol * m.cell, py = iy + seenRow * m.cell, kx = gx + (3 * m.gw - 3 * m.cell) / 2, ky = gy + (3 * m.gh - 3 * m.cell) / 2;
      const wx = kx + (px - kx) * s.land, wy = ky + (py - ky) * s.land;
      for (let i = 0; i < 9; i++) {
        const cx = wx + (i % 3) * m.cell, cy = wy + Math.floor(i / 3) * m.cell;
        if (s.land < 1) pen.rect(cx, cy, m.cell, m.cell, 'cv-weight', {'fill-opacity': 1 - 0.6 * s.land});
      }
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const covered = s.land === 1 && r > seenRow - 1 && r < seenRow + 3 && c > seenCol - 1 && c < seenCol + 3;
        if (!covered) pen.text(ix + (c + 0.5) * m.cell, iy + (r + 0.5) * m.cell + 5, String(pixel(r, c)), pixel(r, c) ? 'cv-on-bright' : 'm-note', {size: 14});
      }
      for (let i = 0; i < 9; i++) {
        const cx = wx + (i % 3) * m.cell, cy = wy + Math.floor(i / 3) * m.cell;
        if (s.land === 1) pen.rect(cx + 2, cy + 2, m.cell - 4, m.cell - 4, 'cv-weight is-on', {rx: 3});
        pen.text(cx + m.cell / 2, cy + m.cell / 2 + 5, show(kernel[i]), 'm-param m-strong', {size: 15, value: `w-${i}`});
      }
      pen.rect(wx, wy, 3 * m.cell, 3 * m.cell, 'cv-window', {'data-mark': 'window', rx: 2});
      if (s.land === 0) pen.text(gx + 1.5 * m.gw, ky - 12, 'kernel: nine weights', 'm-param m-strong');
      // Nine products, one per covered pixel.
      if (step >= 2) {
        const list = products(row, col);
        pen.text(gx + 1.5 * m.gw, gy - 12, 'pixel × weight', 'm-strong');
        for (let i = 0; i < 9; i++) {
          const cx = gx + (i % 3) * m.gw, cy = gy + Math.floor(i / 3) * m.gh, on = i < s.made;
          pen.rect(cx, cy, m.gw, m.gh, on ? 'cv-product' : 'cv-product is-waiting');
          if (!on) continue;
          const x = pixel(row + Math.floor(i / 3), col + i % 3);
          pen.text(cx + m.gw / 2, cy + (wide ? 21 : 18), `${x} × ${kernel[i] < 0 ? `(${show(kernel[i])})` : show(kernel[i])}`, 'm-note', {size: m.small});
          pen.text(cx + m.gw / 2, cy + (wide ? 43 : 37), show(list[i]), list[i] ? 'm-strong' : 'm-note', {size: 17, value: `p-${i}`});
        }
        if (s.made > 0 && step === 2 && s.made < 9) {
          const i = s.made - 1, cx = px + (i % 3) * m.cell, cy = py + Math.floor(i / 3) * m.cell;
          pen.rect(cx, cy, m.cell, m.cell, 'cv-now'); pen.rect(gx + (i % 3) * m.gw, gy + Math.floor(i / 3) * m.gh, m.gw, m.gh, 'cv-now');
        }
      }
      for (let k = 0; k < visits; k++) {
        const r = Math.floor(k / wideOut), c = k % wideOut, on = k < s.filled || (s.sum === 1 && k === home);
        const x = ox + c * m.oc, y = oy + r * m.oc;
        pen.rect(x, y, m.oc, m.oc, on ? output[k] ? 'cv-out is-on' : 'cv-out' : 'cv-out is-waiting', {'data-mark': `out-${k}`});
        if (on) pen.text(x + m.oc / 2, y + m.oc / 2 + 5, show(output[k]), output[k] ? 'cv-on-out m-strong' : 'm-note', {size: 15, value: `out-${k}`});
      }
      pen.text(ox + wideOut * m.oc / 2, oy - 12, 'output', 'm-pred m-strong');
      if (step >= 2 && s.made === 9) {
        const value = total(products(row, col)), sx = gx + 1.5 * m.gw, sy = gy + 3 * m.gh + (wide ? 26 : 24);
        if (step >= 3) pen.text(sx, sy, `sum = ${show(value)}`, 'm-pred m-strong', {size: 17, value: 'sum'});
        if (s.sum > 0 && s.sum < 1) {
          const tx = ox + (home % wideOut + 0.5) * m.oc, ty = oy + (Math.floor(home / wideOut) + 0.5) * m.oc + 5;
          pen.text(sx + 26 + (tx - sx - 26) * s.sum, sy + (ty - sy) * s.sum, show(value), 'm-pred m-strong', {size: 19});
        }
      }
      if (step === 4) pen.rect(ox + col * m.oc, oy + row * m.oc, m.oc, m.oc, 'cv-window');
    }
  };
});
