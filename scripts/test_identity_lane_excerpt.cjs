#!/usr/bin/env node
// Test-only checks for the Chapter 9 residual-gradient scene. Nothing here ships. What
// arrives at x is measured by finite differences of u = x + F(x).
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'identity-lane', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Only 1 − 0\.9 = 0\.1 arrives/, anchors: ['identity-lane-playback-help'], wide: [713, 344], narrow: [330, 380]});
registerDialTests(NAME, {probe: -0.5, read: f => f.root.dataset.slope});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const back = (g, slope, shortcut = 1) => { const u = x => shortcut * x + slope * (x - 0.3) + 0.2; return g * (u(1 + 1e-5) - u(1 - 1e-5)) / 2e-5; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent.replace('−', '-');
const width = (f, i) => Number(f.$(`[data-mark="part-${i}"]`)?.getAttribute('width'));

test('residual: the block and its gradient are the chapter\'s', t => { fixture(t, NAME); const source = chapterSource(NAME); assert(source.includes('u = F(x) + x') && source.includes('\\left(\\frac{\\partial F}{\\partial x} + I\\right).')); });
test('residual: what arrives is the derivative of the whole block', t => {
  const f = fixture(t, NAME), slopes = numbers(f.root.dataset.slopes); f.load(); f.open();
  slopes.forEach((slope, i) => { f.seek(end(i + 2)); close(Number(text(f, 'value-2')), back(1, slope), 1e-6); close(Number(text(f, 'value-0')) + Number(text(f, 'value-1')), Number(text(f, 'value-2')), 1e-9); close(Number(f.root.dataset.arrives), back(1, slope), 1e-6); });
});
test('residual: the shortcut alone carries exactly 1', t => { const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(1)); assert.equal(text(f, 'value-0'), '1'); assert.equal(text(f, 'value-2'), undefined); close(Number(f.root.dataset.arrives), back(1, 0), 1e-9); });
test('residual: the bars share one scale and point the right way', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); close(width(f, 0), 150, 1e-6); close(width(f, 1), 75, 1e-6); close(width(f, 2), 225, 1e-6);
  f.seek(end(4)); const against = f.$('[data-mark="part-1"]'); assert(against.classList.contains('is-against')); close(Number(against.getAttribute('x')) + width(f, 1), 336, 1e-6);
});
test('residual: the check answer chains two blocks', t => { close(back(1, 0.5) * back(1, -0.5), 0.75, 1e-6); close(back(1, 0.5, 0) * back(1, -0.5, 0), -0.25, 1e-6); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^0\.75 with the shortcuts.*−0\.25\.$/s); });
