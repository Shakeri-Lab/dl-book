// Half the patch width: four times the tokens, sixteen times the attention scores.
//
// Left, the image cut into patches; right, the grid of scores between all pairs of tokens.
// The tracked object is the old score grid, which then becomes one tile of the new one. The
// panel's data-* attributes hold the image and patch sizes; every count is computed here.
window.BookScene('attention-bill-excerpt', ({numbers, clamp01}) => {
  const [width] = numbers('imageWidth'), [height] = numbers('imageHeight'), [big] = numbers('patchStart'), [small] = numbers('patchEnd');
  const tokens = patch => width / patch * (height / patch), scores = patch => tokens(patch) ** 2, show = v => v.toLocaleString('en-US');
  const times = tokens(small) / tokens(big), tiles = scores(small) / scores(big), words = {4: 'four', 16: 'sixteen'};
  const steps = [
    {name: 'Predict', caption: 'Cut an image into patches half as wide. How many more scores does attention need?'},
    {name: 'Tokens', caption: `Patches of ${big} pixels cut this image into ${tokens(big)} tokens.`},
    {name: 'Scores', caption: `Each token is scored against each token: ${tokens(big)} × ${tokens(big)} = ${show(scores(big))} scores.`},
    {name: 'Smaller patches', caption: `Patches of ${small} pixels give ${tokens(small)} tokens, ${words[times]} times as many.`},
    {name: 'New grid', caption: `Both sides of the grid grow ${words[times]}fold, so it holds ${words[tiles]} old grids.`},
    {name: 'Takeaway', caption: `Half the patch width: ${words[times]} times the tokens, ${words[tiles]} times the scores.`}
  ];
  return {
    steps, shown: 2,
    modes: {
      wide: {viewBox: [713, 320], font: 16, image: [30, 34, 224], grid: [420, 34, 224]},
      narrow: {viewBox: [330, 520], font: 14, image: [75, 28, 180], grid: [75, 288, 180]}
    },
    lit: {'ab-count': [2, 4, 5]},
    state: (step, f) => ({patch: step < 3 ? big : small, cut: step === 0 ? 0 : 1, one: step < 2 ? 0 : 1, tiles: step < 4 ? 0 : step === 4 ? Math.round(clamp01((f - 0.05) / 0.6) * tiles) : tiles}),
    publish: s => ({patch: s.patch, tokens: tokens(s.patch), tiles: s.tiles}),
    label: s => `An image of ${width} by ${height} pixels` + (s.cut ? ` cut into ${tokens(s.patch)} patches of ${s.patch} pixels.` : '.') + (s.one ? ` The score grid has ${show(s.tiles ? scores(small) : scores(big))} entries.` : ''),
    picture(s, m, pen, step) {
      const [ix, iy, side] = m.image, [gx, gy, full] = m.grid, wide = m.viewBox[0] > 600, unit = full / Math.sqrt(tiles);
      // A simple landscape, so that the square reads as an image.
      pen.rect(ix, iy, side, side, 'ab-sky'); pen.circle(ix + side * 0.76, iy + side * 0.24, side * 0.09, 'ab-sun');
      pen.path(`M${ix} ${iy + side}V${iy + side * 0.66}L${ix + side * 0.3} ${iy + side * 0.38}L${ix + side * 0.55} ${iy + side * 0.7}L${ix + side * 0.75} ${iy + side * 0.54}L${ix + side} ${iy + side * 0.78}V${iy + side}Z`, 'ab-hill');
      if (s.cut) { const n = width / s.patch; for (let i = 0; i <= n; i++) { pen.line(ix + side * i / n, iy, ix + side * i / n, iy + side, 'ab-cut'); pen.line(ix, iy + side * i / n, ix + side, iy + side * i / n, 'ab-cut'); } }
      pen.text(ix + side / 2, iy - 11, s.cut ? `patches of ${s.patch} pixels` : `an image, ${width} × ${height} pixels`, 'm-strong');
      if (s.cut) pen.text(ix + side / 2, iy + side + 26, `${tokens(s.patch)} tokens`, 'm-input m-strong', {size: wide ? 20 : 18, value: 'tokens'});
      if (!s.one) return;
      pen.text(s.tiles ? gx + full / 2 : gx, gy - 11, s.tiles ? `${tokens(small)} × ${tokens(small)} scores` : `${tokens(big)} × ${tokens(big)} scores`, 'm-strong', {anchor: s.tiles ? 'middle' : 'start'});
      if (s.tiles) pen.rect(gx, gy, full, full, 'ab-empty');
      const n = Math.sqrt(tiles);
      for (let i = 0; i < Math.max(1, s.tiles); i++) pen.rect(gx + i % n * unit, gy + Math.floor(i / n) * unit, unit, unit, i ? 'ab-tile' : 'ab-tile is-old', {'data-mark': 'tile'});
      if (s.tiles !== 1) pen.text(gx + unit / 2, gy + unit / 2 + 5, 'old', 'ab-old-text m-strong', {size: wide ? 16 : 14, opacity: s.tiles ? 1 : 0});
      if (s.tiles === 0) pen.text(gx + unit + 14, gy + unit / 2 + 7, show(scores(big)), 'm-strong', {anchor: 'start', size: wide ? 20 : 18, value: 'scores'});
      if (s.tiles === tiles) pen.text(gx + full / 2, gy + full + 26, `${show(scores(small))} scores`, 'm-strong', {size: wide ? 20 : 18, value: 'scores'});
    }
  };
});
