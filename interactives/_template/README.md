# Scene template

`panel.html`, `player.js`, `player.css` are the skeleton a new mechanism excerpt
copies. Nothing in this directory is rendered or published: no `interactives/manifest.json`
entry names `_template`, so `filters/mechanism-excerpts.lua` never reads it, `_quarto.yml`
never copies it, and no audit or test walks it. Copy the directory, do not edit in place.

```
cp -R interactives/_template interactives/<scene>
```

Then replace every `SCENE_ID` (the panel's `id`, e.g. `softmax-shift-excerpt`), every
`SCENE` (the directory, e.g. `softmax-shift`), every `SCENE_NAME` (the accessible name),
and the example. `docs/animation-authoring.md` is the binding contract for what goes in
them — its **Visual grammar** section is the part this skeleton encodes. It does not
authorize a new scene; the author's review note in the scene's record does.

## What a scene is

One picture, one formula, and five to eight named steps with one short sentence each. The first
step asks a question, each following step changes one thing, and the last one states the
takeaway. `docs/animation-authoring.md`, "Visual grammar", holds the rules: at most sixteen words
per sentence, two or three significant digits on the picture, plain words instead of symbols, no
label under 13 px (about 12 px on a phone), and nothing overlapping.

- `player.js` is one call to `window.BookScene(id, build)`. `build` receives `{numbers, span,
  clamp01, root}` and returns `steps`, `modes` (a wide and a phone layout), `state(step,
  fraction)`, `picture(state, layout, pen, step)`, `label(state, step)`, `lit`, `shown`, `publish`
  and, if the reader may set one value, `dial: {value, set, text}`.
- `pen` draws `text`, `line`, `rect`, `circle`, `path` and `arrow`. Put `data-mark` on marks and
  `value` on numbers that the tests should find.
- `state` returns plain data. The same time always gives the same state, so Back, Next and the
  scrubber need no extra code.
- A dial is `<div class="mechanism-dial" data-dial hidden>` with a label, a range input and an
  output, placed after the formula. Copy it from a scene that has one, such as `gru-blend`.
- `scripts/render_static_frames.cjs <scene>` writes the last step of both layouts into
  `panel.html`, which is what a reader without scripts sees. Run it after every change.

## Where a new scene has to be registered

A copied directory is inert until all four of these exist. Nothing infers a scene from
the filesystem.

1. **`interactives/manifest.json`** — one object in `scenes`, with every key the audit
   knows and no others: `id`, `scene`, `qmd`, `anchor` (`{type, target}`, where `type` is
   `after-cell` for the panel after a labelled executable cell, whose Quarto div is
   `cell-<label>`; `before-cell` for the panel before the block that presents that cell,
   its Plan → Code wrapper when it has one; `before-heading` for the panel before a
   level-2 heading, named by its exact text; or `after-paragraph` for the panel after
   the one paragraph containing a plain-text phrase, which may span a source line break),
   `filter`
   (`filters/mechanism-excerpts.lua` for anything using the shared transport), `transport`
   (`shared`), `duration`, `beats`, `fixture` (`{literals, computedVariants}`) and
   `receipt`. This entry is what makes the scene ship: the filter inserts every manifest
   scene whose `qmd` is the document being rendered, at its declared anchor, exactly once,
   and stops the build if the anchor is missing or duplicated. `duration` and `beats` must
   equal the pane's `data-duration` and `data-beats`; `literals` must appear verbatim in
   the chapter; a number the manuscript does not print belongs in `computedVariants`,
   described, or it does not belong in the scene.

2. **`_quarto.yml`** — add `interactives/<scene>/player.js` under `project.resources`.
   The scene script is the only file a reader's browser fetches; `panel.html`,
   `player.css` and the manifest are read from the project directory while the book
   builds and must stay unpublished. No new `filters:` entry is needed: the manifest-driven
   `filters/mechanism-excerpts.lua` already runs for every chapter.

3. **Its test file** — `scripts/test_<scene>_excerpt.cjs`, added to the `test` script in
   `scripts/html-tests/package.json`. Call `registerSceneSuite('<scene>', {witness, anchors, wide,
   narrow})` from `scripts/html-tests/scene-suite.cjs`: about 34 checks of the transport, the
   steps, the grammar, the label sizes, both layouts, the static frames and the chapter's
   literals. `witness` is a pattern the transcript must print, `anchors` the ids of nested
   disclosures. A scene with a dial also calls `registerDialTests('<scene>', {probe, read})`.
   A dragged value must give the same picture from every step; if it should not, say why in `keeps`.
   Then test what is particular to the scene: its arithmetic, computed in a different way from
   the player, the marks that carry it, and the answer of its check question.

4. **Its record** — `docs/<scene>-excerpt.md`, named by the manifest entry's
   `receipt`. It must record the chapter's current SHA-256 in a provenance row of exactly
   two columns — `` | `chapters/…qmd` | `<64 hex>` | `` — the lecture files consulted with
   their hashes and what was deliberately not imported, the question, fixture, timetable,
   reduced-motion behaviour, palette, teaching boundary, and every declared computed
   variant. `scripts/audit_excerpt_fixtures.py` fails when that digest goes stale, which
   is what forces the receipt to be re-read after any chapter edit.

   **Two columns, and the digest is the last one.** The audit's row pattern cannot cross a
   pipe, so a descriptive middle column breaks the binding: the chapter row fails loudly
   (`<id>: <receipt> records no SHA-256 for <qmd>`) and a lecture row silently stops being
   checked. Put prose in a separate table. `docs/animation-authoring.md` states the same
   rule, and `docs/wave1-excerpts.md` is the worked example.

Run `$HOME/.venvs/dl-book/bin/python scripts/audit_excerpt_fixtures.py` and
`npm test --prefix scripts/html-tests` after registering; both fail closed on a
half-registered scene.
