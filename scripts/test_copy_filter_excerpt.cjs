#!/usr/bin/env node
// Test-only checks for the Chapter 8 kernel-learning scene. Nothing here ships. The
// steps are repeated with gradients measured on the maps themselves, by nudging each number.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'copy-filter', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /After 10 steps the difference is 0\.64, after 100 steps 0\.09/, anchors: ['copy-filter-playback-help'], wide: [713, 342], narrow: [330, 458], labels: 46}); // two filters of nine numbers are the point of the picture
registerDialTests(NAME, {probe: 1.5, read: f => f.root.dataset.exponent});

const SOBEL = [-1, 0, 1, -2, 0, 2, -1, 0, 1], picture = f => [...f.root.dataset.image].map(c => parseInt(c, 16) / 15);
const filter = (x, k) => { const out = []; for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) { let sum = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) sum += k[3 * a + b] * x[14 * (r + a) + c + b]; out.push(sum); } return out; };
const loss = (x, k, goal) => filter(x, k).reduce((s, v, i) => s + (v - goal[i]) ** 2, 0) / 144;
// The loss is quadratic, so a central difference is its exact slope.
const learn = (f, count) => { const x = picture(f), goal = filter(x, SOBEL); let k = numbers(f.root.dataset.start); for (let n = 0; n < count; n++) k = k.map((v, i) => { const at = d => loss(x, k.map((w, j) => j === i ? w + d : w), goal); return v - 0.25 * (at(0.5) - at(-0.5)); }); return {k, miss: Math.sqrt(loss(x, k, goal))}; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent, nine = (f, id) => SOBEL.map((_, i) => text(f, `${id}-${i}`)), show = v => String(Number((Math.abs(v) < 0.05 ? 0 : v).toFixed(1))).replace('-', '−');
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('copy: the hidden filter and the loss are the chapter\'s', t => { const source = chapterSource(NAME); assert(source.includes('mystery = torch.tensor([[-1., 0., 1.],\n                        [-2., 0., 2.],\n                        [-1., 0., 1.]])')); assert(source.includes('imgs = X_tr[:256]') && source.includes('for step in range(601):')); assert.deepEqual(numbers(fixture(t, NAME).root.dataset.hidden), SOBEL); });
test('copy: after any number of steps our filter is where measured slopes lead', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const e of [0, 0.5, 1, 1.7]) { drag(f, e); const n = Number(f.root.dataset.step); assert.equal(n, e ? Math.round(10 ** e) : 0); const {k, miss} = learn(f, n); JSON.parse(f.root.dataset.filter).forEach((v, i) => close(v, k[i], 1e-5)); assert.deepEqual(nine(f, 'ours'), k.map(show)); close(Number(text(f, 'miss')), miss, miss >= 0.1 ? 0.0051 : 0.00051); }
});
test('copy: the maps are drawn from the two filters', t => {
  const f = fixture(t, NAME, {width: 713}), x = picture(f), goal = filter(x, SOBEL), most = Math.max(...goal.map(Math.abs)); f.load(); f.open(); drag(f, 1); const k = JSON.parse(f.root.dataset.filter); for (const [id, list] of [['target', goal], ['map', filter(x, k)]]) list.forEach((v, i) => { const n = f.$(`[data-mark="${id}-${i}"]`), a = Math.min(1, Math.abs(v) / most); if (a < 0.0199) assert.equal(n, null); else if (a > 0.0201) { assert(n.classList.contains(v > 0 ? 'cf-up' : 'cf-down')); close(Number(n.getAttribute('fill-opacity')), a, 1.1e-3); } });
});
test('copy: the arrows point the way each number moves in the next step', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); const before = numbers(f.root.dataset.start), after = learn(f, 1).k; before.forEach((v, i) => assert.equal(f.$(`[data-mark="move-${i}"]`).dataset.up, after[i] > v ? '1' : '0'));
});
test('copy: the difference falls with every step, and the steps say the right values', t => {
  const f = fixture(t, NAME, {width: 713}), said = f.$('.mechanism-transcript').textContent; f.load(); f.open(); let last = 9; for (let e = 0; e <= 3; e += 0.1) { drag(f, Number(e.toFixed(1))); const now = Number(text(f, 'miss')); assert(now <= last); last = now; }
  assert(said.includes(`The typical difference is ${learn(f, 0).miss.toFixed(2)}`)); assert(said.includes(`After 10 steps the difference is ${learn(f, 10).miss.toFixed(2)}, after 100 steps ${learn(f, 100).miss.toFixed(2)}`)); const start = numbers(f.root.dataset.start); assert.equal(Math.min(...start), -0.3); assert.equal(Math.max(...start), 0.4);
});
test('copy: in the end every number is within 0.02 of the hidden one, which stays covered until then', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3)); assert.deepEqual(nine(f, 'hidden'), Array(9).fill('?')); const far = Math.max(...learn(f, 1000).k.map((v, i) => Math.abs(v - SOBEL[i]))); assert(far < 0.02 && far > 0.01); f.seek(end(4)); assert(f.$('[data-caption]').textContent.includes('within 0.02')); assert.deepEqual(nine(f, 'hidden'), SOBEL.map(show)); assert.deepEqual(nine(f, 'ours'), SOBEL.map(show));
});
test('copy: a picture of one tone teaches only the sum', t => { const flat = Array(196).fill(0.6), other = [0.5, 0, 0, 0, -0.5, 0, 0, 0, 0]; filter(flat, SOBEL).forEach((v, i) => close(v, filter(flat, other)[i], 1e-12)); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^No\. Every patch is then the same/); });
