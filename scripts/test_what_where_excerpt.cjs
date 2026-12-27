#!/usr/bin/env node
// Test-only checks for the Chapter 8 channels-and-pooling scene. Nothing here ships. The maps
// are rebuilt from the declared square and kernel with a padded image, then pooled in blocks.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'what-where', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /first map reads 4 and the second 0/, anchors: ['what-where-playback-help'], wide: [713, 334], narrow: [330, 430]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const declared = f => {
  const d = f.root.dataset, n = Number(d.size), [from, to] = numbers(d.square), k = numbers(d.kernel), [r1, c1, r2, c2] = numbers(d.probes);
  const padded = Array.from({length: n + 2}, (_, r) => Array.from({length: n + 2}, (_, c) => Number(r > from && r <= to && c > from && c <= to)));
  const V = [0, 1, 2].map(r => k.slice(3 * r, 3 * r + 3)), H = [0, 1, 2].map(r => [0, 1, 2].map(c => V[c][r]));
  const scan = K => Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => {
    let sum = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) sum += K[a][b] * padded[i + a][j + b];
    return Math.abs(sum);
  }));
  const pool = map => Array.from({length: n / 2}, (_, i) => Array.from({length: n / 2}, (_, j) => Math.max(map[2 * i][2 * j], map[2 * i][2 * j + 1], map[2 * i + 1][2 * j], map[2 * i + 1][2 * j + 1])));
  return {n, from, to, V, maps: [scan(V), scan(H)], pool, side: [r1, c1], top: [r2, c2]};
};
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
// Total ink, area times strength, of the dark cells inside one square frame.
const ink = (f, x, y, side) => [...f.root.querySelectorAll('[data-drawing] .ww-on')].reduce((sum, node) => {
  const [cx, cy, w, h] = ['x', 'y', 'width', 'height'].map(key => Number(node.getAttribute(key)));
  return cx >= x - 0.01 && cy >= y - 0.01 && cx + w <= x + side + 0.01 && cy + h <= y + side + 0.01 ? sum + w * h * (Number(node.getAttribute('fill-opacity')) - 0.12) / 0.88 : sum;
}, 0);

test('maps: the square, the kernel and the two detectors are the chapter\'s', t => {
  const d = declared(fixture(t, NAME)), source = chapterSource(NAME);
  assert(source.includes(`square[${d.from}:${d.to}, ${d.from}:${d.to}] = 1.0`));
  assert(source.includes(`sobel_v = torch.tensor([${d.V.map(row => `[${row.map(v => `${v}.`).join(', ')}]`).join(', ')}])`));
  assert(source.includes('sobel_v.T.contiguous()') && source.includes('F.max_pool2d(F.relu(self.conv1(x)), 2)'));
});
test('maps: the drawn maps carry the computed responses, and each appears in its own step', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f), unit = 112 / d.n; f.load(); f.open();
  const total = map => map.flat().reduce((a, b) => a + b, 0) / 4 * unit ** 2;
  const drawn = () => [ink(f, 216, 28, 112), ink(f, 216, 198, 112), ink(f, 418, 56, 56), ink(f, 418, 226, 56)];
  f.seek(end(0)); assert.deepEqual(drawn(), [0, 0, 0, 0]);
  f.seek(end(1)); close(drawn()[0], total(d.maps[0]), 0.5); assert.equal(drawn()[1], 0);
  f.seek(end(2)); close(drawn()[1], total(d.maps[1]), 0.5); assert.equal(drawn()[2], 0);
  f.seek(end(3)); close(drawn()[2], total(d.pool(d.maps[0])), 0.5); close(drawn()[3], total(d.pool(d.maps[1])), 0.5);
});
test('maps: the table is read from the pooled blocks that hold the two places', t => {
  for (const width of [713, 330]) {
    const f = fixture(t, NAME, {width}), d = declared(f); f.load(); f.open();
    f.seek(end(3)); assert.equal(text(f, 'side-0'), undefined);
    f.seek(scene.duration);
    for (const place of ['side', 'top']) d.maps.forEach((map, i) => {
      const [r, c] = d[place], value = d.pool(map)[Math.floor(r / 2)][Math.floor(c / 2)];
      assert.equal(text(f, `${place}-${i}`).replace(/^\D*/, ''), String(value));
    });
  }
});
test('maps: the two places lie on the side and the top, and one shared maximum would confuse them', t => {
  const d = declared(fixture(t, NAME)), read = ([r, c]) => d.maps.map(map => d.pool(map)[Math.floor(r / 2)][Math.floor(c / 2)]);
  assert(d.side[1] === d.from && d.side[0] > d.from && d.side[0] < d.to); assert(d.top[0] === d.from && d.top[1] > d.from && d.top[1] < d.to);
  assert.deepEqual(read(d.side), [4, 0]); assert.deepEqual(read(d.top), [0, 4]);
  assert.equal(Math.max(...read(d.side)), Math.max(...read(d.top)));
});
