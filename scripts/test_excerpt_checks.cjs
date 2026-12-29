// Every excerpt closes with one transfer question whose answer is hidden until asked for.
// The numbers in each answer are recomputed here from the panel's own declared fixture (or, for a
// panel that declares none, from the manuscript literals its receipt binds), independently of
// any player, so an answer cannot drift from the mechanism it tests.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('./html-tests/node_modules/jsdom');

const ROOT = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'interactives/manifest.json'), 'utf8'));
const panel = scene => new JSDOM(fs.readFileSync(path.join(ROOT, 'interactives', scene, 'panel.html'), 'utf8')).window.document;
const nums = text => text.trim().split(/\s+/).map(Number);
const minus = text => text.replace(/-/g, '−');
const fixed = (value, digits) => minus(value.toFixed(digits));
const sci = (value, digits) => {
  const exponent = Math.floor(Math.log10(Math.abs(value)));
  const sup = String(exponent).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  return `${minus((value / 10 ** exponent).toFixed(digits))} × 10${sup}`;
};
const sigmoid = z => 1 / (1 + Math.exp(-z));

// scene -> the strings its answer must contain, recomputed from the declared fixture. A scene
// without an entry recomputes its answer in its own suite, which the loop below requires.
const expected = {
  'kernel-weighting': root => {
    const keys = nums(root.dataset.keys), values = nums(root.dataset.values), h = Number(root.dataset.bandwidth);
    const a = keys.map(k => Math.exp(-((1 - k) ** 2) / (2 * h * h))), total = a.reduce((x, y) => x + y);
    const w = a.map(x => x / total), prediction = w.reduce((sum, wi, i) => sum + wi * values[i], 0);
    return [fixed(w[0], 3), fixed(prediction, 3)];
  },
  'bert-ledger': root => {
    const tokens = root.dataset.tokens.trim().split(/\s+/), selected = nums(root.dataset.selected);
    assert(selected.includes(4) && !selected.includes(3), 'position 4 is selected and position 3 is not');
    assert.deepEqual(nums(root.dataset.randomSites), [4]); assert.equal(root.dataset.randomReplacement, 'bank');
    assert.equal(tokens[3], 'bank'); assert.equal(tokens[4], 'rose');
    return ['Only the one in the place of “rose”', 'graded against the kept answer, “rose”', 'never chosen'];
  },
  // The check counts lower 4 times instead of 2: w+e (6 + 4) outruns every 9 and merges
  // first, taking newest's e, so the next round finds e+s only in widest.
  'pair-recount': root => {
    const words = root.dataset.words.trim().split(/\s+/), freq = nums(root.dataset.frequencies), end = root.dataset.endMarker;
    assert.equal(end, '</w>'); assert.equal(root.dataset.tieBreak, 'lexicographic');
    const [low, lower, newest, widest] = ['low', 'lower', 'newest', 'widest'].map(word => words.indexOf(word));
    assert.equal(freq[lower], 2, 'the scene itself uses the chapter\'s 2');
    freq[lower] = 4;
    const byWord = (pieces, pair) => pieces.map((s, w) => {
      let n = 0;
      for (let i = 0; i + 1 < s.length; i++) if (s[i] === pair[0] && s[i + 1] === pair[1]) n += 1;
      return n * freq[w];
    });
    const counts = pieces => {
      const all = new Map();
      pieces.forEach((s, w) => { for (let i = 0; i + 1 < s.length; i++) all.set(`${s[i]}\n${s[i + 1]}`, (all.get(`${s[i]}\n${s[i + 1]}`) || 0) + freq[w]); });
      return all;
    };
    const tuple = (a, b) => (a[0] !== b[0] ? (a[0] < b[0] ? -1 : 1) : a[1] === b[1] ? 0 : a[1] < b[1] ? -1 : 1);
    const start = words.map(word => [...word, end]), first = counts(start), top = Math.max(...first.values());
    const tied = [...first].filter(([, c]) => c === top).map(([key]) => key.split('\n')).sort(tuple), best = tied[0];
    assert.equal(top, 10); assert.deepEqual(tied, [['w', 'e']], 'w+e is alone at the round-1 maximum');
    const we = byWord(start, ['w', 'e']);
    assert.equal(we[newest] + we[lower], top); assert.equal(we[newest], 6);
    const nines = [...first].filter(([, c]) => c === 9).map(([key]) => key.split('\n').join('+')).sort();
    assert.deepEqual(nines, ['e+s', 'l+o', 'o+w', 's+t', 't+</w>'], 'five pairs tie at 9');
    const lo = byWord(start, ['l', 'o']), ow = byWord(start, ['o', 'w']);
    assert.deepEqual([lo[low], lo[lower]], [5, 4]); assert.deepEqual([ow[low], ow[lower]], [5, 4]);
    const merge = s => {
      const out = [];
      for (let i = 0; i < s.length;) {
        if (i + 1 < s.length && s[i] === best[0] && s[i + 1] === best[1]) { out.push(best.join('')); i += 2; } else { out.push(s[i]); i += 1; }
      }
      return out;
    };
    const es = byWord(start.map(merge), ['e', 's']);
    assert.deepEqual(es.map((value, w) => (value ? words[w] : null)).filter(Boolean), ['widest'], 'e+s survives in widest alone');
    const five = ['zero', 'one', 'two', 'three', 'four', 'five'][nines.length];
    return [`${we[newest]} + ${we[lower]} = ${top}`, `${five} pairs`, `${lo[low]} + ${lo[lower]}`, `only the ${es[widest]} from ${words[widest]}`];
  },
  // The check scales the scene to LeNet: pooling halves space and keeps all six maps, and
  // the next kernels are as deep as the stack they read.
  'what-where': root => {
    const size = Number(root.dataset.size), pool = Number(root.dataset.pool), channels = 6, k = 5;
    return [`${channels} × ${size / pool} × ${size / pool}`, `${channels} × ${k} × ${k}`, 'six deep'];
  },
  'one-chain': root => {
    const {w, x, b, y} = Object.fromEntries(['w', 'x', 'b', 'y'].map(k => [k, Number(root.dataset[k])]));
    const a = sigmoid(w * x + b), dLda = 2 * (a - y), dadz = a * (1 - a);
    assert.equal(x, 2, 'the answer says the bias slope is half the weight slope');
    return [fixed(dLda * dadz, 6), `${fixed(dLda, 6)} × ${fixed(dadz, 6)}`];
  },
  'score-field': () => {
    const s2 = 0.75 ** 2, left = Math.exp(-((2 + 2) ** 2) / (2 * s2)), w = left / (left + 1);
    return [sci(w * (-2 - 2) / s2 + (1 - w) * 0, 2)];
  },
  'attention-bill': root => {
    const side = Number(root.dataset.imageWidth) / 8, tokens = side * side;
    return [`${tokens} tokens`, `${side} × ${side}`, (tokens * tokens).toLocaleString('en-US')];
  },
  'svd-circle': root => {
    const [first, second] = JSON.parse(root.dataset.singularValues);
    return [`length ${first}`, `exactly ${second}`];
  },
  'scale-granularity': root => {
    const f = JSON.parse(root.dataset.fixture), Q = 2 ** (f.bits - 1) - 1, s = 1 / Q, top = Math.round(f.quietMax / s);
    assert.equal(2 * top + 1, 3);
    return [fixed(s, 5), fixed(f.quietMax / s, 2), String(2 * Q + 1)];
  },
  'column-space': root => {
    const columns = JSON.parse(root.dataset.columns), target = JSON.parse(root.dataset.target);
    const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
    // Normal equations on the declared schematic, then the dependent third column.
    const g = [[dot(columns[0], columns[0]), dot(columns[0], columns[1])], [dot(columns[1], columns[0]), dot(columns[1], columns[1])]];
    const r = [dot(columns[0], target), dot(columns[1], target)], det = g[0][0] * g[1][1] - g[0][1] * g[1][0];
    const w = [(r[0] * g[1][1] - g[0][1] * r[1]) / det, (g[0][0] * r[1] - r[0] * g[1][0]) / det];
    const fit = target.map((_, i) => w[0] * columns[0][i] + w[1] * columns[1][i]);
    const residual = target.map((v, i) => v - fit[i]), length = Math.hypot(...residual);
    const sum = columns[0].map((v, i) => v + columns[1][i]);
    assert(Math.abs(dot(sum, residual)) < 1e-12, 'a dependent column cannot reduce the residual');
    return [fixed(length, 0)];
  },
  'surprise-loss': () => {
    // Two examples labelled 1: two hedges against one confident hit and one confident miss.
    const loss = p => -Math.log(p), hedge = 2 * loss(0.5), split = loss(0.9) + loss(0.1);
    assert(hedge < split, 'the confident mistake must cost more than both hedges');
    return [fixed(loss(0.5), 4), fixed(hedge, 4), fixed(loss(0.9), 4), fixed(loss(0.1), 4), fixed(split, 4)];
  },
  'decay-angle': root => {
    const rate = Number(root.dataset.rate ?? 0.1), penalty = Number(root.dataset.penalty ?? 0.01);
    // The check uses the chapter's rule at its own eta and lambda, not the fixture's.
    const factor = 1 - 2 * 0.1 * 0.01;
    let steps = 0, length = 1;
    while (length > 0.1) { length *= factor; steps += 1; }
    assert.equal(steps, 1151);
    assert(Number.isFinite(rate) && Number.isFinite(penalty));
    return [String(steps), minus((1 - 2 * 0.1 * 0.01).toFixed(3))];
  },
  'hinge-lift': root => {
    const w = JSON.parse(root.dataset.weights), b = Number(root.dataset.bias);
    const corners = [[0, 0], [0, 1], [1, 0], [1, 1]];
    // Over the four signed corners the plane's own coefficients cancel, so every plane's
    // clearances sum to the same budget: positive only when the rectifier clips a corner.
    const budget = bias => {
      const h = corners.map(([a, c]) => Math.max(w[0] * a + w[1] * c + bias, 0));
      return h[0] + h[3] - h[1] - h[2];
    };
    assert(Math.abs(budget(b) + b) < 1e-12, 'the clipped budget equals minus the bias');
    assert(Math.abs(budget(0)) < 1e-12, 'with nothing clipped the lifted corners are coplanar');
    const z = corners.map(([a, c]) => w[0] * a + w[1] * c);
    assert(z.every(v => v >= 0), 'with b = 0 nothing is clipped');
    // Unclipped, the lifted height is the coordinate itself, so the classes interleave on one line.
    const order = corners.map((c, i) => [z[i], c[0] ^ c[1]]).sort((p, q) => p[0] - q[0]);
    return ['No.', `${order.slice(0, 3).map(p => p[0]).join(', ')} and ${order[3][0]}`, order.map(p => (p[1] ? 'square' : 'ring')).join(', ')];
  },
  'step-length': root => {
    const c = Number(root.dataset.curvature);
    // On a quadratic the iterate's displacement is multiplied by 1 - alpha*c each step,
    // so the threshold is 2/c: ten times the curvature makes the chapter's middle rate diverge.
    const factor = (alpha, curve) => 1 - alpha * curve;
    assert.equal(2 / c, 1, 'the declared bowl puts the threshold at one');
    const steep = 20, rates = [0.005, 0.12, 1.1];
    const survive = rates.filter(a => Math.abs(factor(a, steep)) < 1);
    assert.deepEqual(survive, [0.005], 'only the smallest rate survives ten times the curvature');
    return [fixed(2 / steep, 1), minus(String(factor(0.12, steep)))];
  },
  'mask-predictor': () => {
    // One prompt word, then the answer: which slots does mask[1:] keep?
    const mask = [0, 1, 1, 1], graded = mask.slice(1).flatMap((bit, slot) => bit ? [slot] : []); assert.equal(graded[0], 0); graded.forEach(slot => assert.equal(mask[slot + 1], 1));
    return ['Yes.', 'one word before the word it lands on', 'the very first guess counts'];
  },
  'layernorm-axis': () => {
    const x = [10, 30, 50, 70], mean = x.reduce((a, b) => a + b) / 4, v = x.reduce((a, b) => a + (b - mean) ** 2, 0) / 4;
    return [`(${x.map(value => fixed((value - mean) / Math.sqrt(v + 1e-5), 3)).join(', ')})`];
  },
  'derivative-gates': () => [fixed(sigmoid(-6) * (1 - sigmoid(-6)), 6), fixed(sigmoid(-6), 4), '¼'],
  // The check observes the draw itself: the added term is not zero there, so only the zero
  // multiple still fits all four codes, while a term with a fourth root keeps the family open.
  'decoder-family': root => {
    const draw = Number(root.dataset.draw), codes = nums(root.dataset.codes);
    const term = z => z * (z * z - 1);
    // + 0 turns the -0 that z(z^2 - 1) yields at z = -1 and z = 0 into the 0 strict equality wants.
    codes.forEach(z => assert.equal(term(z) + 0, 0, `the term vanishes at the code ${z}`));
    assert.equal(term(draw), -0.375);
    [...codes, draw].forEach(z => assert.equal(term(z) * (z - draw) + 0, 0));
    return ['Only a = 0', fixed(term(draw), 3), 'z(z² − 1)(z − 0.5)'];
  },
};

for (const entry of manifest.scenes) {
  test(`${entry.scene}: one closed transfer check whose numbers follow from the declared fixture`, () => {
    const doc = panel(entry.scene), root = doc.getElementById(entry.id);
    const checks = root.querySelectorAll('details.mechanism-check');
    assert.equal(checks.length, 1, 'exactly one check');
    const check = checks[0];
    assert.equal(check.open, false, 'the answer is hidden until the reader asks for it');
    const summary = check.querySelector('summary').textContent.trim();
    assert.match(summary, /^Check yourself\. .+\?$/);
    const transcript = root.querySelector('details[id$="-transcript"]');
    assert(check.compareDocumentPosition(transcript) & 4, 'the check sits before the transcript');
    const answer = check.querySelector('p').textContent;
    const words = text => text.trim().split(/\s+/).length;
    assert(words(summary) <= 40, `question has ${words(summary)} words`);
    assert(words(answer) <= 70, `answer has ${words(answer)} words`);
    // Prose takes a true minus; quoted code keeps the ASCII one it is written with, so a
    // <code> span is set aside before the typography scan and nowhere else.
    const prose = node => { const copy = node.cloneNode(true); copy.querySelectorAll('code').forEach(c => c.remove()); return copy.textContent; };
    assert.doesNotMatch(prose(check.querySelector('summary')) + prose(check.querySelector('p')),
      /\d-\d|(?<![\w.])-\d|\de[-+]?\d/, 'no ASCII minus or e-notation');
    // A scene whose own suite recomputes its answer needs no second copy of the arithmetic here.
    if (!expected[entry.scene]) {
      const suite = fs.readFileSync(path.join(__dirname, `test_${entry.scene.replaceAll('-', '_')}_excerpt.cjs`), 'utf8');
      assert.match(suite, /mechanism-check p/, 'neither this file nor the scene\'s own suite recomputes the answer');
      return;
    }
    for (const piece of expected[entry.scene](root, doc)) assert(answer.includes(piece), `answer lacks “${piece}”: ${answer}`);
  });
}
