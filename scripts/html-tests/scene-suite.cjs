#!/usr/bin/env node
// The checks every one-picture scene built with window.BookScene shares: the transport,
// one state per beat under reduced motion, the visual grammar, readable label sizes, the
// two layouts, and a fixture that the chapter still owns. A scene's own suite calls
// registerSceneSuite() and adds what is particular to it: its arithmetic, evaluated
// independently, and the marks that carry it.
const assert = require('node:assert/strict');
const test = require('node:test');
const {
  entry, chapterSource, fixture, registerTransportTests, registerBeatHoldTest,
  registerGrammarTests, registerLegibilityTest
} = require('./excerpt-harness.cjs');

// `labels` is the most text a picture may hold at once; a scene that needs more says why where it
// raises the number.
function registerSceneSuite(name, {witness, anchors, wide, narrow, labels = 40}) {
  registerTransportTests(name, {witness, anchors});
  registerBeatHoldTest(name);
  registerGrammarTests(name);
  registerLegibilityTest(name);
  const scene = entry(name);
  test(`${name}: the chapter still holds every number and line the picture mirrors`, () => {
    const source = chapterSource(name);
    for (const literal of scene.fixture.literals) assert(source.includes(literal), `${scene.qmd} lost: ${literal}`);
  });
  test(`${name}: the picture has a wide and a phone layout, chosen by the space it gets`, t => {
    const f = fixture(t, name, {width: 713}); f.load(); f.open();
    const box = () => f.$('[data-figure] svg').getAttribute('viewBox');
    assert.equal(box(), `0 0 ${wide.join(' ')}`);
    f.resize(330); assert.equal(box(), `0 0 ${narrow.join(' ')}`);
    f.resize(713); assert.equal(box(), `0 0 ${wide.join(' ')}`);
  });
  test(`${name}: no step asks for more than ${labels} labels at once`, t => {
    const f = fixture(t, name, {width: 713}); f.load(); f.open();
    scene.beats.forEach((beat, index) => {
      f.seek((scene.beats[index + 1] ?? scene.duration) - 0.01);
      const shown = [...f.root.querySelectorAll('[data-drawing] text')].filter(node => node.textContent.trim() && Number(node.getAttribute('opacity') ?? 1) > 0.2).length;
      assert(shown <= labels, `step ${index + 1} holds ${shown} labels`);
    });
  });
  test(`${name}: the static panel prints both layouts of the last step`, t => {
    const f = fixture(t, name);
    const still = f.$('[data-drawing]').innerHTML, phone = f.$('[data-static-frame="narrow"]').innerHTML;
    assert(still.length > 0 && phone.length > 0, 'both static frames are drawn');
    f.load(); f.open(); f.seek(scene.duration);
    assert.equal(f.$('[data-static-frame]'), null, 'the phone still leaves once the player draws');
    assert.equal(f.$('[data-caption]').textContent.trim().endsWith('?'), false);
  });
}

// The one value a reader may drag. `probe` is a value the timeline never holds at rest. A scene
// whose picture for that value depends on the current step says why in `keeps`.
function registerDialTests(name, {probe, read, keeps = ''}) {
  const scene = entry(name), label = scene.scene;
  test(`${label}: the dial is hidden until it works, then follows the timeline`, t => {
    const f = fixture(t, name), dial = f.$('[data-dial]'), knob = dial.querySelector('input');
    assert(dial.hidden); f.load(); f.open(); assert(!dial.hidden);
    assert(dial.querySelector('label').htmlFor === knob.id && dial.querySelector('output').htmlFor.contains(knob.id));
    for (const beat of [...scene.beats, scene.duration]) {
      f.seek(beat); assert.equal(Number(knob.value).toFixed(1), Number(read(f)).toFixed(1));
      assert.equal(knob.getAttribute('aria-valuetext'), dial.querySelector('output').textContent);
    }
  });
  test(`${label}: dragging the dial pauses and redraws; every timeline action takes it back`, t => {
    const f = fixture(t, name); f.load(); f.open();
    const knob = f.$('[data-dial] input');
    const drag = value => { knob.value = String(value); knob.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
    f.play(); f.tick(300); const before = f.time; drag(probe);
    assert(!f.playing); assert(Math.abs(f.time - before) < 1e-9, 'the timeline stays where it was');
    assert.equal(Number(read(f)), probe);
    assert.match(f.$('[data-caption]').textContent, /^Your own value\./, 'the step\'s sentence does not describe a dragged value');
    f.resize(330); assert.equal(Number(read(f)), probe, 'a new layout keeps the dragged value');
    f.step('next'); assert.notEqual(Number(read(f)), probe); assert.doesNotMatch(f.$('[data-caption]').textContent, /Your own value/); f.settle();
    drag(probe); f.seek(scene.duration); assert.notEqual(Number(read(f)), probe);
    drag(probe); f.key('Home'); assert.notEqual(Number(read(f)), probe);
    f.key('End', knob); assert.equal(f.time, 0, 'the dial keeps its own keys');
  });
  test(`${label}: a dragged value ${keeps ? 'leaves no open question behind' : 'gives one picture, whichever step the reader was on'}`, t => {
    const f = fixture(t, name); f.load(); f.open(); const knob = f.$('[data-dial] input'), seen = new Map();
    for (const beat of scene.beats) for (const later of [0.3, 0.9]) {
      const next = scene.beats[scene.beats.indexOf(beat) + 1] ?? scene.duration; f.seek(beat + later * (next - beat));
      knob.value = String(probe); knob.dispatchEvent(new f.w.Event('input', {bubbles: true})); seen.set(f.$('[data-drawing]').innerHTML, beat);
      assert([...f.root.querySelectorAll('[data-drawing] text')].every(node => node.textContent.trim() !== '?'), `the question mark of the step at ${beat}s stays beside the answer`);
    }
    if (!keeps) assert.equal(seen.size, 1, `${seen.size} different pictures, from the steps at ${[...seen.values()].join(', ')}s`);
  });
}

module.exports = {registerSceneSuite, registerDialTests};
