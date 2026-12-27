#!/usr/bin/env node
// Test-only checks for the experiment interlude's successive-halving scene. Nothing here
// ships. The cost is counted by running the search one epoch at a time.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'halving-budget', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /cost 81 epochs instead of 729, one ninth/, anchors: ['halving-budget-playback-help'], wide: [713, 338], narrow: [330, 490]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const run = settings => { const rounds = []; let alive = settings, epoch = 0, goal = 1; while (true) { let cost = 0; while (epoch < goal) { epoch++; for (let k = 0; k < alive; k++) cost++; } rounds.push({alive, epoch, cost}); if (alive === 1) return rounds; alive /= 3; goal *= 3; } };
const sum = rounds => rounds.reduce((total, r) => total + r.cost, 0);
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('halving: the rounds and both totals are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME), rounds = run(Number(d.configs));
  assert.deepEqual(rounds.map(r => r.alive), numbers(d.keep)); assert.deepEqual(rounds.map(r => r.epoch), numbers(d.rungs)); assert.equal(sum(rounds), Number(d.total));
  assert(source.includes('$27+9(2)+3(6)+1(18)=81$') && source.includes('Training all 27 for 27 epochs would cost 729.')); assert.equal(27 * 27, Number(d.full));
});
test('halving: the table and the running total follow the count', t => {
  const f = fixture(t, NAME), rounds = run(27); f.load(); f.open();
  for (const [step, n] of [[1, 1], [2, 2], [3, 4], [4, 4]]) {
    f.seek(end(step)); rounds.slice(0, n).forEach((r, i) => assert.equal(text(f, `cost-${i}`), String(r.cost))); assert.equal(text(f, `cost-${n}`), undefined);
    assert.equal(text(f, 'spent'), step === 4 ? '81 of 729' : String(sum(rounds.slice(0, n)))); assert.equal(Number(f.root.dataset.spent), sum(rounds.slice(0, n)));
  }
});
test('halving: every block\'s area is its cost on the square\'s scale', t => {
  const f = fixture(t, NAME, {width: 713}), rounds = run(27); f.load(); f.open(); f.seek(scene.duration);
  rounds.forEach((r, i) => { const block = f.$(`[data-mark="round-${i}"]`); close(Number(block.getAttribute('width')) * Number(block.getAttribute('height')) / 100, r.cost, 0.01); });
});
test('halving: the check answer runs the same rule from 81 settings', t => {
  const answer = fixture(t, NAME).$('.mechanism-check p').textContent, rounds = run(81); assert.equal(rounds.length, 5); assert.equal(sum(rounds), 297); assert.deepEqual(rounds.slice(1).map(r => r.cost), [54, 54, 54, 54]); assert(answer.includes('297 epochs') && answer.includes('6,561')); assert.equal(Math.round(6561 / 297), 22);
});
