#!/usr/bin/env node
// Test-only checks for the Chapter 18 scene on DPO. Nothing here ships. The resting point is found again
// by minimizing the chapter's loss with slopes taken from small differences.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'straight-votes', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /A has doubled from 20% to 40% and B has halved from 40% to 20%/, anchors: ['straight-votes-playback-help'], wide: [713, 322], narrow: [330, 404]});
registerDialTests(NAME, {probe: 65, read: f => f.root.dataset.votes});

const OLD = [0.2, 0.4, 0.4], policy = z => { const e = z.map(Math.exp), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); }, logit = z => { const p = policy(z), s = p.map((v, i) => Math.log(v) - Math.log(OLD[i])); return s[0] - s[1]; };
// The chapter's loss, averaged over the votes for A and the votes for B.
const loss = (z, votes) => { const m = logit(z); return votes * Math.log(1 + Math.exp(-m)) + (1 - votes) * Math.log(1 + Math.exp(m)); }, slope = (z, votes) => z.map((_, i) => { const e = 1e-5, up = [...z], low = [...z]; up[i] += e; low[i] -= e; return (loss(up, votes) - loss(low, votes)) / (2 * e); });
const train = (votes, steps, rate) => { let z = OLD.map(Math.log); for (let k = 0; k < steps; k++) { const g = slope(z, votes); z = z.map((v, i) => v - rate * g[i]); } return z; }, forecast = z => 1 / (1 + Math.exp(-logit(z))), pc = v => `${Math.round(100 * v)}%`;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`), chances = f => [f.root.dataset.a, f.root.dataset.b, f.root.dataset.others].map(Number);

test('votes: the chapter\'s loss', () => { const source = chapterSource(NAME); assert(source.includes('\\beta\\left[s_\\theta(x,y_w)-s_\\theta(x,y_l)\\right]')); });
test('votes: training on the loss ends at the shown chances, for all votes', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const votes of [50, 60, 75, 80, 90, 95]) { drag(f, votes); const z = train(votes / 100, 800, 1), p = policy(z); chances(f).forEach((v, i) => close(v, p[i], 2e-4)); close(Number(f.root.dataset.forecast), votes / 100, 1e-5); p.forEach((v, i) => { const shown = Number(print(f, `growth-${i}`).slice(2)); close(shown, v / OLD[i], 0.006); }); } });
test('votes: the path follows gradient steps on the loss', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); chances(f).forEach((v, i) => close(v, policy(train(0.8, 2, 0.6))[i], 2e-4)); let last = 0.5; for (let s = scene.beats[2] + 0.1; s < scene.beats[4]; s += 0.3) { f.seek(s); const now = Number(f.root.dataset.forecast); assert(now >= last - 1e-9 && now <= 0.800001); last = now; } close(last, 0.8, 1e-5); });
test('votes: the forecast is the share of A in the two growth factors', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const votes of [55, 70, 85]) { drag(f, votes); const [a, b] = chances(f).map((v, i) => v / OLD[i]); close(a / (a + b), votes / 100, 1e-4); } });
test('votes: bars and marks stand on one scale', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); [0.4, 0.2, 0.4].forEach((v, i) => { close(Number(mark(f, `bar-${i}`).getAttribute('width')) / 246 * 0.88, v, 1e-3); close((Number(mark(f, `old-${i}`).getAttribute('x1')) - 76) / 246 * 0.88, OLD[i], 1e-3); }); close(Number(mark(f, 'goal').getAttribute('x1')), 418 + 282 * 0.8, 1e-3); close(Number(mark(f, 'forecast').getAttribute('width')) / Number(mark(f, 'votes').getAttribute('width')), 1, 1e-6); });
test('votes: the arrows push A up and B down while the forecast is too low', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); assert(mark(f, 'push-0') && mark(f, 'push-1')); assert.equal(print(f, 'gap'), `${Math.round(100 * (0.8 - forecast(train(0.8, 2, 0.6))))} points`); f.seek(end(3)); assert.equal(mark(f, 'push-0'), null); assert.equal(print(f, 'gap'), undefined); });
test('votes: a larger penalty moves the chances less', () => { const rest = beta => { let m = 0; for (let k = 0; k < 20000; k++) m += 0.1 * beta * (0.8 - 1 / (1 + Math.exp(-beta * m))); return m; }; assert(rest(2) < rest(1)); close(rest(1), Math.log(4), 1e-4); });
test('votes: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent, p = policy(train(0.8, 800, 1)); assert.deepEqual(p.map(pc), ['40%', '20%', '40%']); close(p[0] / 0.2 / (p[1] / 0.4), 4, 1e-3); for (const said of ['the forecast is a tie, 50%', 'factors of 2 and 0.5 stand in the ratio of 80 to 20', 'A ends at 40%']) assert(text.includes(said), said); });
test('votes: the check answer', t => { const a = 0.3 / 0.1, b = 0.3 / 0.3; close(a / (a + b), 0.75, 1e-12); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /3 \/ \(3 \+ 1\), which is 75%/); });
