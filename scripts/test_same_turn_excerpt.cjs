#!/usr/bin/env node
// Test-only checks for the Chapter 14 rotary-position scene. Nothing here ships. The
// arrows are turned with rotation matrices, one place at a time.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'same-turn', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The angle between them is still 40° and the score still 0\.77/, anchors: ['same-turn-playback-help'], wide: [713, 330], narrow: [330, 440]});
registerDialTests(NAME, {probe: 8, read: f => f.root.dataset.at});

const once = 20 * Math.PI / 180, C = Math.cos(once), S = Math.sin(once), unit = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
const turn = (v, places) => { for (let i = 0; i < places; i++) v = [C * v[0] - S * v[1], S * v[0] + C * v[1]]; return v; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1], score = (i, j) => dot(turn(unit(30), i), turn(unit(10), j));
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
const arrow = (f, id) => unit(Number(f.$(`[data-mark="${id}"]`).dataset.angle));

test('turn: the rule is the chapter\'s', t => { const source = chapterSource(NAME); assert(source.includes('define $\\widetilde{\\vect{q}}_i=R_i\\vect{q}_i$ and\n$\\widetilde{\\vect{k}}_j=R_j\\vect{k}_j$')); assert(source.includes('R_i^\\top=R_{-i}')); });
test('turn: the arrows stand where the matrices put them, and the score is their product', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const place of [0, 1, 5, 9, 10]) { drag(f, place); const q = turn(unit(30), place), k = turn(unit(10), place + 3); [[arrow(f, 'query'), q], [arrow(f, 'key'), k]].forEach(([a, b]) => { close(a[0], b[0], 1e-9); close(a[1], b[1], 1e-9); }); assert.equal(text(f, 'score'), dot(q, k).toFixed(2)); close(Number(f.root.dataset.score), dot(q, k), 1e-9); }
});
test('turn: wherever both words stand, the score is the same', t => { const f = fixture(t, NAME, {width: 713}), seen = new Set(); f.load(); f.open(); for (let place = 0; place <= 10; place++) { drag(f, place); seen.add(text(f, 'score') + text(f, 'between') + text(f, 'apart')); } assert.deepEqual([...seen], ['0.7740°3 apart']); });
test('turn: the steps say what the matrices give', t => {
  const f = fixture(t, NAME, {width: 713}), said = () => f.$('[data-caption]').textContent; f.load(); f.open();
  f.seek(end(0)); assert.equal(text(f, 'score'), undefined); close(dot(arrow(f, 'query'), arrow(f, 'key')), dot(unit(30), unit(10)), 1e-9);
  f.seek(end(1)); assert.deepEqual([text(f, 'turn-q'), text(f, 'turn-k'), text(f, 'score')], ['20°', '80°', undefined]);
  f.seek(end(2)); assert(said().includes(`40° gives ${score(1, 4).toFixed(2)}`)); assert.equal(text(f, 'score'), score(1, 4).toFixed(2));
  f.seek(end(3)); assert.deepEqual([text(f, 'turn-q'), text(f, 'turn-k'), text(f, 'score')], ['140°', '200°', score(7, 10).toFixed(2)]);
  f.seek(end(4)); assert(said().includes(`falls to ${score(7, 12).toFixed(2)}`)); assert.deepEqual([text(f, 'apart'), text(f, 'between'), text(f, 'score')], ['5 apart', '80°', score(7, 12).toFixed(2)]);
});
test('turn: while both words move, the score does not flicker', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let s = scene.beats[3]; s < scene.beats[4]; s += 0.1) { f.seek(s); assert.equal(text(f, 'score'), '0.77'); } });
test('turn: at both ends of the row the names stay inside the picture', t => { for (const width of [713, 330]) { const f = fixture(t, NAME, {width}); f.load(); f.open(); for (const place of [0, 10]) { drag(f, place); for (const i of [0, 1]) { const x = Number(f.$(`[data-value="name-${i}"]`).getAttribute('x')); assert(x >= 20 && x <= width - 20); } } } });
test('turn: the notes and the check answer', t => {
  const f = fixture(t, NAME), said = f.root.textContent; close(score(0, 3 + 18), score(0, 3), 1e-12); assert(said.includes('repeat itself after 18 places')); close(score(100, 103), score(1, 4), 1e-9); assert.match(f.$('.mechanism-check p').textContent, /^It is 0\.77 again.*2,000° and 2,060°/); assert(dot(unit(30), turn(unit(100), 2)) < dot(unit(30), turn(unit(100), 14)), 'a greater distance can also score higher');
});
