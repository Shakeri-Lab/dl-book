#!/usr/bin/env node
// Test-only checks that hold for the collection rather than for one scene: the manifest,
// the filters, the published resources and the scene template. Nothing here ships.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {read, manifest} = require('./html-tests/excerpt-harness.cjs');

test('integration: the manifest, not the filter, names the chapters; LaTeX guard is first', () => {
  const filter = fs.readFileSync(path.join(__dirname, '../filters/mechanism-excerpts.lua'), 'utf8');
  assert.match(filter, /^--[^\n]*\nif not FORMAT:match\("\^html"\) then return \{\} end/);
  // What used to be an if/elseif over two chapter names is now a read of the index.
  assert.match(filter, /manifest\.json/);
  assert.match(filter, /pandoc\.json\.decode/, 'the manifest is decoded, not parsed by hand');
  for (const type of ['after-cell', 'before-cell', 'before-heading', 'after-paragraph'])
    assert(filter.includes(`"${type}"`), `the filter places no ${type} anchor`);
  assert.match(filter, /assert\(inserted == 1/, 'each scene still fails closed');
  assert.match(filter, /block\.level == 2 or block\.level == 3/,
    'exact subsection anchors place optional replays outside code panels');
  for (const typed of ['cell-fig-kernel-lookup', 'cell-fig-mlm-policy', 'kernel-weighting', 'bert-ledger'])
    assert(!filter.includes(typed), `${typed} is manifest data; the filter must not retype it`);
  const config = fs.readFileSync(path.join(__dirname, '../_quarto.yml'), 'utf8');
  for (const asset of ['shared/playback.js', 'kernel-weighting/player.js', 'bert-ledger/player.js'])
    assert(config.includes(`interactives/${asset}`));
});
test('integration: the manifest indexes every shipped scene, its filter, and its fetched asset', () => {
  const config = fs.readFileSync(path.join(__dirname, '../_quarto.yml'), 'utf8');
  const section = (key, text) => {
    const start = text.indexOf(`\n${key}`);
    assert(start >= 0, `${key} is missing from _quarto.yml`);
    const rest = text.slice(start + 1 + key.length);
    const end = rest.search(/\n\S/);
    return end < 0 ? rest : rest.slice(0, end);
  };
  const resources = section('  resources:', config), filters = section('filters:', config);
  const listed = value => new RegExp(`^\\s+- ${value.replace(/[/.]/g, '\\$&')}$`, 'm');
  assert.equal(manifest.schemaVersion, 1);
  assert(manifest.scenes.length > 50);
  for (const scene of manifest.scenes) {
    for (const asset of ['panel.html', 'player.js'])
      assert(fs.existsSync(path.join(__dirname, '../interactives', scene.scene, asset)), `${scene.id} ${asset}`);
    // Only the scene script is fetched by a reader. Panels, styles and the manifest are read
    // from the project directory while the book builds, so nothing else belongs here.
    assert.match(resources, listed(`interactives/${scene.scene}/player.js`), `${scene.id} is not published`);
    assert.match(filters, listed(scene.filter), `${scene.id} has no registered filter`);
    const lua = fs.readFileSync(path.join(__dirname, '..', scene.filter), 'utf8');
    if (/manifest\.json/.test(lua)) {
      // A manifest-driven filter names no scene and no cell: this entry is its input, so
      // what it must still prove is that it can place an anchor of this kind at all.
      assert(lua.includes(`"${scene.anchor.type}"`),
        `${scene.filter} reads the manifest but places no ${scene.anchor.type} anchor`);
    } else {
      assert(lua.includes(scene.anchor.target), `${scene.filter} does not anchor on ${scene.anchor.target}`);
      assert(lua.includes(scene.scene), `${scene.filter} never loads ${scene.scene}`);
    }
    assert.equal(scene.transport === 'shared',
      read(`${scene.scene}/panel.html`).includes('data-playback='), `${scene.id} transport`);
  }
  assert.match(resources, listed('interactives/shared/playback.js'));
  assert(!config.includes('interactives/manifest.json'),
    'the manifest is a build-time index, not a published site resource');
});
test('integration: the scene template is a skeleton, never a shipped scene', () => {
  const template = path.join(__dirname, '../interactives/_template');
  for (const file of ['panel.html', 'player.js', 'player.css', 'README.md'])
    assert(fs.existsSync(path.join(template, file)), `the template is missing ${file}`);
  assert(fs.readFileSync(path.join(template, 'panel.html'), 'utf8').includes('<!-- PLAYER_CONTROLS -->'),
    'a copied panel must already carry the control placeholder the filter substitutes');
  assert.equal(manifest.scenes.filter(scene => scene.scene === '_template').length, 0,
    'no manifest entry may name the template, or the filter would try to ship it');
  const config = fs.readFileSync(path.join(__dirname, '../_quarto.yml'), 'utf8');
  assert(!config.includes('_template'), 'the template is never a published resource');
});
test('integration: the template README documents a receipt row the fixture audit can read', () => {
  // The README is the document a new scene's author follows. Its provenance-row example is
  // parsed by scripts/audit_excerpt_fixtures.py, so it is checked against that script's own
  // pattern rather than against a copy of it: a three-column row fails the audit loudly for
  // a chapter row and silently stops checking a lecture row, and no test said so.
  const audit = fs.readFileSync(path.join(__dirname, 'audit_excerpt_fixtures.py'), 'utf8');
  const source = /^HASH_ROW_RE = re\.compile\(r"(.+)", re\.M\)$/m.exec(audit);
  assert(source, 'audit_excerpt_fixtures.py no longer defines HASH_ROW_RE on one line');
  const rowPattern = new RegExp(source[1], 'm');
  const readme = fs.readFileSync(path.join(__dirname, '../interactives/_template/README.md'), 'utf8');
  // Every row-shaped example the README shows, with the placeholders filled in exactly as
  // an author copying it would fill them.
  const examples = (readme.match(/\|[^\n`]*`[^`\n]+`[^\n]*\|/g) || [])
    .map(example => example
      .replace('`<64 hex>`', '`' + 'a1b2c3d4'.repeat(8) + '`')
      .replace('`chapters/…qmd`', '`chapters/part1/02-logistic-softmax.qmd`')
      .replace(/\\`/g, '`').trim());
  assert(examples.length > 0, 'the template README shows no provenance row at all');
  for (const example of examples) {
    assert(rowPattern.test(example),
      `the template README shows a provenance row the audit cannot parse:\n  ${example}`);
  }
  // The rule itself, not only an example that happens to obey it.
  assert.match(readme, /two columns/i,
    'the README does not say the provenance row has exactly two columns');
});
