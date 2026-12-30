#!/usr/bin/env node
// Test-only checks for the Chapter 20 zero-shot scene. Nothing here ships. The
// cosines are dot products of coordinates, and the shares are ratios.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'name-it', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The share of the dog fell from 80% to 31%/, anchors: ['name-it-playback-help'], wide: [713, 318], narrow: [330, 408]});
registerDialTests(NAME, {probe: 120, read: f => f.root.dataset.turn});

const arrow = deg => { const a = deg / 180 * Math.PI; return [Math.cos(a), Math.sin(a)]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1], NAMES = ['dog', 'cat', 'truck', 'fox'], PLACES = [40, 100, 165, 68];
const share = (turn, count) => { const s = PLACES.slice(0, count).map(a => dot(arrow(turn), arrow(a)) / 0.1); return s.map(v => 1 / s.reduce((sum, u) => sum + Math.exp(u - v), 0)); }, percent = p => p < 0.005 ? '0%' : `${Math.round(100 * p)}%`;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('names: the descriptions and angles are declared, and the rule is the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset; assert.deepEqual(d.names.split(' '), NAMES); assert.deepEqual(numbers(d.angles), PLACES); assert(chapterSource(NAME).includes('retrieve the description closest to a new image'));
});
test('names: bars, numbers and arrows follow the angles, however the picture is turned', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const turn of [0, 30, 62, 84, 120, 180]) { drag(f, turn); const p = share(turn, 4); p.forEach((v, i) => { close(Number(f.$(`[data-mark="share-${i}"]`).getAttribute('width')), 250 * v, 0.02); assert.equal(text(f, `share-${i}`), percent(v)); }); const nearest = PLACES.map((a, i) => [Math.abs(a - turn), NAMES[i]]).sort((a, b) => a[0] - b[0])[0][1]; assert.equal(f.root.dataset.winner, nearest); assert.equal(f.root.querySelectorAll('.ni-bar.is-chosen').length, 1);
    const m = f.$('[data-mark="picture"]').getAttribute('d').match(/-?[\d.]+/g).map(Number), way = Math.atan2(m[1] - m[5], m[4] - m[0]) * 180 / Math.PI; close(way, turn, 0.2); }
});
test('names: three descriptions say dog, the fourth says fox, and only the shares of the others change', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(1)); assert.equal(f.root.dataset.winner, 'dog'); assert.equal(text(f, 'share-0'), '80%'); assert.equal(text(f, 'share-3'), undefined); f.seek(end(2)); assert.equal(text(f, 'truth'), 'in truth: a fox, not on the list'); f.seek(end(3)); assert.equal(f.root.dataset.winner, 'fox'); assert.equal(text(f, 'share-3'), '61%'); f.seek(end(4)); assert.equal(text(f, 'share-0'), '31%');
  const old = share(62, 3), now = share(62, 4); close(now[0] / now[1], old[0] / old[1], 1e-9); close(Number(f.$('[data-mark="was-0"]').getAttribute('x1')), 452 + 250 * old[0], 0.02);
});
test('names: the check answer: one more near description lowers the share again', t => {
  const p = [...PLACES, 55].map(a => dot(arrow(62), arrow(a)) / 0.1), fox = 1 / p.reduce((sum, u) => sum + Math.exp(u - p[3]), 0); assert(fox < share(62, 4)[3]); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^No\. The share compares the descriptions on the list/);
});
