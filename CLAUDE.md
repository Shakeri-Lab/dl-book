# CLAUDE.md — Pipeline Runbook

> **Current authority, October 31, 2026.** The master text governs shared
> language; this repository supplies the HTML companion and its executable evidence.
> Keep the master text read-only during HTML synchronization. Preserve HTML-only material,
> interactions and stable anchors, and reconcile coupled labels and fixtures within
> the author's authorized scope. Follow [Format Authority](docs/style-guide.md#format-authority),
> which supersedes older HTML-first wording and blanket prose-edit holds below.
> A matched HTML/TeX freeze is not a comparison with the master text. Current
> verification and publication require their own receipts; this rule is not a pass claim.

> **Fresh session?** Paste `docs/NEW-CHAT-PROMPT.md` to bootstrap, then read
> `docs/CONTINUING.md` — its top state block and §9 carry the current picture
> (release v1.4, September 28, 2026: interludes numbered as chapters; Plan v2 complete; Plan → Code panels shipped; open decisions
> listed). Version-fragile engineering lives in `docs/compatibility.md`, not in
> the chapters.

This repo is *Deep Learning: Making It Learnable*, the Quarto companion textbook for
DS 6050 (Heman Shakeri, UVA). This file is the operating manual for working on it with
Claude Code. Read `docs/style-guide.md` before writing any prose — every chapter must
read like his lectures.

**Continuing the project (fresh session/account): read `docs/CONTINUING.md`** —
project status, the refined working protocol (pre-testing!), all standing author
rules, honesty-gate case law, and the completed-chapter maintenance roadmap. Then
`docs/arc-seeds.md` — the seed/harvest ledger and reading-order toolbox that every
chapter must respect. Those two files replace any account-local memory.

## Non-negotiables

- **Voice**: chapters are drafted from the author's materials (LaTeX seeds + lecture transcripts)
  per `docs/drafting-template.md`, never from generic textbook knowledge. Reuse the
  author's analogies (style guide §3) that VOICE.md D12 has not retired; flag genuinely
  new material with `<!-- NOVEL: needs sign-off -->`.
- **No d2l.ai content, ever** — no `import d2l`, no copied prose/code. D2L book prose is
  CC BY-SA 4.0 and its sample/reference code uses a modified MIT license, but this
  project applies one stricter independent-provenance boundary to both. The local copy
  at `../Box-Box/Teaching/6050/Resources/D2L/` is reference-only.
- **Every cell runs**: CPU-only, seeded (`torch.manual_seed(6050)`). Tiny/synthetic
  or committed data only; nothing downloads at render time. Single cell ≤ ~5 min;
  training-heavy chapters may take 5–15 min total to execute (one-time local — CI
  uses the committed freeze). **Pre-test every experiment regime in a scratch
  script before writing prose** (see `docs/CONTINUING.md` §2 and §5).
- **The reference machine.** Freezes are executed on the M1 MacBook Air (4 threads,
  `~/.venvs/dl-book`, Quarto 1.10.18); setup cells pin `torch.set_num_threads(4)` (the
  exported notebooks omit that pin and run at their platform's default). Another
  machine moves thread-sensitive numbers even at the same count, so a re-execution made
  elsewhere is spliced, never committed as new evidence (`docs/compatibility.md`).
- **Numbers must match prose.** If a cell's printed output contradicts the surrounding
  narrative, fix the experiment or the narrative (see Chapter 1's ridge regime,
  tuned to n=25 so OLS genuinely overfits).

- **Chapters by label**: name a chapter with `@sec-...` (`[-@sec-...]` for the bare
  number), never a typed "Chapter N". The interludes are numbered Chapters 7, 11, and
  17, so from Chapter 7 on the printed number differs from the file prefix
  (`10-sequences-rnn.qmd` is Chapter 12). `scripts/audit_typed_numbers.py` fails CI on a
  typed number; `docs/chapter-numbering.md` has the table. Maintainer docs and plans keep the
  file-prefix numbers; CHANGELOG entries and revision notes keep the numbers printed
  at their time. The guard cannot check numbers inside code, cell labels, alt text, or
  docstrings: after any reordering, read its `--list` inventory.

- **Independence**: the book reads without its course. Course-facing text (the course
  route, enrolled-student notes, module or assignment pointers) goes only inside
  `::: {.content-hidden when-profile="press"}` blocks or `[...]{.content-hidden
  when-profile="press"}` spans; optional material is labelled "(optional)"; the second
  volume is cited by title as a separate work. `scripts/audit_independence.py` warns in
  the publish run and fails the weekly execution audit. The Quarto press PDF is retired,
  but these markers still say what the publisher's edition omits. Chapters the author is
  revising are locked for `press` (`docs/locks.md`).

## Environment (this machine)

*New Mac? `docs/NEW-MACHINE-SETUP.md` reproduces everything below from a bare
machine — toolchain, venv, credentials, and a verification pass that proves the
new machine reproduces the committed book.*

```bash
export PATH="$HOME/.local/quarto-1.10.18/bin:$HOME/.local/bin:$HOME/Library/TinyTeX/bin/universal-darwin:/opt/homebrew/bin:$PATH"
```

| Tool | Where | Notes |
|---|---|---|
| quarto 1.10.18 | `~/.local/quarto-1.10.18/bin/quarto` | user-land tarball (brew cask needs sudo, unavailable here); CI pins the same version. `~/.local/bin/quarto` is an older 1.9.38 launcher, so keep 1.10.18 first on `PATH` |
| pandoc | bundled: `quarto pandoc` | |
| TinyTeX | `~/Library/TinyTeX` | for TikZ and a chapter's TeX freeze; `tlmgr update --self` before `tlmgr install <pkg>` |
| Python venv | `~/.venvs/dl-book` (python3.12, torch, matplotlib, sklearn) — **outside Box on purpose** | always render with `QUARTO_PYTHON=$HOME/.venvs/dl-book/bin/python` |
| TikZ→SVG | latexmk + `pdftocairo` (poppler) | dvisvgm is broken here (ghostscript linkage) — don't use it |
| gh | `/opt/homebrew/bin/gh` | not logged in; authenticate per-command: |

```bash
export GH_TOKEN=$(printf "protocol=https\nhost=github.com\n" | git credential fill | sed -n 's/^password=//p')
```

Remote: `https://github.com/Shakeri-Lab/dl-book` (push to `main` → CI renders and
publishes the HTML edition to `gh-pages` → https://shakeri-lab.github.io/dl-book/).
Reader-facing text names no other format of the book (author's decision, December 25,
2026): the site, `README.md`, and revision notes never mention another edition, a publisher
or a book PDF, and both audits fail if they do. No tracked file names the publisher either
(author's decision, December 29, 2026); records and notes say "the master text", and the
contract audit checks every tracked file.
The website serves HTML only (author's decision, September 26, 2026): CI builds no
PDF, and the contract and asset audits fail if a PDF, a PDF link, or the retired
`download.html` page returns. The book PDFs (print, continuous and press) are retired
(September 30, 2026): the master text moves to a separate repository,
so there are no local print proofs, and the contract audit fails if their profiles or
scripts return. The chapter TeX freeze (`tex.json`, `figure-pdf/`) stays as a conversion
input. The master text was initially converted from it and is now edited
independently; refreshing this repository's freeze does not synchronize the master text.
Never commit to `gh-pages` manually.

**This repo lives in Box** (author's decision, July 25 2026):
`~/Library/CloudStorage/Box-Box/Teaching/6050/dl-book`, alongside the rest of the
6050 teaching material. Two things make that safe enough:

- **The virtualenv is outside Box** at `~/.venvs/dl-book` — 1.1 GB of
  platform-specific binaries that Box should never sync. Always render with
  `QUARTO_PYTHON=$HOME/.venvs/dl-book/bin/python` (or activate it first).
- **GitHub records this repository's committed state.** This does not assign shared-language
  authority to HTML. Box has corrupted git objects on this
  project before (`mmap failed`, `early EOF`, `invalid index-pack output`, all on
  the course-site repo). If `git fsck` ever complains here, do not repair in
  place: re-clone from GitHub and copy back any uncommitted work.

Push before long breaks, and avoid heavy git operations (fetch/gc) while Box is
mid-sync. Course materials: `../` (LaTeX seeds, `dl-course-site/transcripts/`). Course materials live in Box at
`/Users/setup/Library/CloudStorage/Box-Box/Teaching/6050/` (read-only inputs: `LaTeX/`
seeds, `dl-course-site/transcripts/`).

## Companion repo: dl-course-code (Manim animations)

`~/dl-course-code` (clone of https://github.com/Shakeri-Lab/dl-course-code, his
**constantly-evolving** working repo — `git pull` before each use, treat read-only).
Per-module `MODULE_NOTES.md` files are polished lecture spines — the preferred prose
source when drafting (they satisfy the traceability gate). `scenes/` shows his visual
compositions for figures. Full guide: `docs/dl-course-code.md`.

## Writing a chapter, end to end

1. **Pick the chapter or review pass.** Follow the status table and roadmap in
   `docs/CONTINUING.md`; every chapter lists its seed files and transcripts in the
   `draft-sources` comment. Chapters 1–20 and Appendices A–E are complete; change them
   only through an explicit review or correction pass, preserving the cross-chapter
  callbacks that help the reader reason (VOICE.md D11) and the house rules (D12, D13).
2. **Snapshot seeds** from Box into `sources/` (spaces → underscores), then apply the
   licensing boundary in `sources/README.md`: remove explicitly third-party-derived
   blocks with an honest omission marker rather than publishing or silently rewriting
   them. Never restore a D2L excerpt from a machine-local source.
3. **Mechanical conversion** (also extracts TikZ blocks into `figures/tikz-src/`):
   ```bash
   QUARTO_BIN=$HOME/.local/quarto-1.10.18/bin/quarto ./scripts/tex2qmd.sh sources/<seed>.tex drafts/partN/XX-raw.md
   ```
4. **Draft** per `docs/drafting-template.md`: read the style guide, the seed(s), the raw
   pandoc output, and the module transcripts
   (`…/dl-course-site/transcripts/*.txt`; `[coding]_` prefix = live-coding sessions —
   they define the code-narration style). Write the full `.qmd` over the stub. Keep the
   `<!-- lecture-source: … -->` provenance comment. Structure: motivation → concrete
   numbers → formalism → executable code → "Okay, so…" recap → 4–5 exercises.
5. **Audit** (separate pass/session when possible): every claim traceable to seed or
   transcript; math re-derived; NOVEL items flagged.
6. **Figures.** Data-driven → matplotlib cells (preferred). Architecture diagrams →
   `./scripts/build_tikz.sh <name-filter>` → reference `figures/generated/<name>.svg`.
   Reusable course SVGs are in `figures/static/`. Experiments, derivations, assertions,
   and numerical audits keep visible code. Pure concept-diagram drawing cells use
   `#| echo: false`; split mixed cells first so hiding coordinates never hides an
   implementation or evidence.
7. **Execute + render** for execution changes (this refreshes the committed freeze cache — CI never executes).
   For an authorized language-only carry, first follow the current
   [Format Authority](docs/style-guide.md#format-authority) and its evidence-preserving
   cache requirements; do not rerun training solely to refresh prose.
   ```bash
   export QUARTO_PYTHON="$HOME/.venvs/dl-book/bin/python"
   quarto render chapters/partN/XX-*.qmd  # NO --to flag!
   quarto render --to html  # the published bundle: HTML only
   ```
   An `--to html` single-file render leaves the TeX freeze (`tex.json`) stale, and
   CI's frozen-stdout audit compares the HTML and TeX freezes. Any later prose edit
   invalidates the freeze and re-executes the whole chapter, so batch fixes before
   re-rendering. Because `pdf` is a single-file book format, a chapter render with no
   `--to` flag becomes a whole-book render: it re-executes only that chapter, writes
   `html.json`, `tex.json` and `figure-pdf/` before any LaTeX runs, renders the rest
   from freeze, and compiles a book PDF into `_book`. That PDF is a by-product, not an
   edition: render `--to html` again (without `--no-clean`) before auditing `_book`,
   because the asset audit rejects any PDF in the bundle. A LaTeX error after
   execution leaves the new freeze in place, so check `git diff _freeze/<chapter>`.
   The frozen-stdout audit fails if the two freezes carry different source hashes.
8. **Verify before pushing**: grep the built HTML for the cells' printed numbers and
   confirm they support the prose; skim for unrendered
   math. `python scripts/audit_panel_evidence.py _book` loads every page in headless
   Chromium and fails if a figure or results table in a Plan → Code panel is hidden or
   zero-sized with the code closed (CI runs it before publishing; add
   `--site https://shakeri-lab.github.io/dl-book/` to check the live site).
9. **Commit `_freeze/` together with the chapter.** Push; then confirm CI:
   `gh run list -R Shakeri-Lab/dl-book -L 1` and spot-check the live URL (mind CDN
   cache, ~1 min).

## Math macros — three files, one truth

HTML renders via **MathJax** (`html-math-method: mathjax`), *not* KaTeX — KaTeX's
Quarto path can't take custom macros (learned the hard way). Adding a macro means
updating **both**:

- `tex/macros.tex` (TikZ figures and the TeX freeze, and prepended by `tex2qmd.sh` during conversion)
- `mathjax-config.html` (HTML path — `window.MathJax.tex.macros`; args form is
  `name: ["body", nargs]`)

Available: `\vect{}`, `\matr{}`, `\E`, `\Ex`, `\var`, `\cov`, `\norm{}`, `\argmax`,
`\argmin`, `\imp`, `\R`, `\dd`, `\loss`, plus the semantic colour macros
`\featurepart{}`, `\parameterpart{}`, `\targetpart{}`, `\predictionpart{}`, and
`\residualpart{}`. Seed-local `\newcommand`s are carried over by `tex2qmd.sh`
automatically during conversion, but chapters should use the canonical set.

A semantic colour macro also needs a dark-mode value: add its `rgb(...)` to the map in
`dlbook-dark.scss`. A rule in `dlbook.scss` that writes a light colour directly needs its
dark counterpart there too.

## Known failure modes

| Symptom | Cause / fix |
|---|---|
| CI error "no branch named gh-pages" | branch was initialized once; if it ever vanishes, push an orphan `gh-pages` with `.nojekyll` |
| `tlmgr install` terminates | run `tlmgr update --self` first |
| TikZ build fails "Can be used only in preamble" | source is a full document; `build_tikz.sh` extracts `tikzpicture` blocks — check the block itself compiles standalone |
| Equations unrendered / red on the site | a macro exists in `tex/macros.tex` but not `mathjax-config.html` |
| Render hangs or times out | you're probably in Box; work in `~/dl-book` |
| Subagents unavailable (spend limit) | draft inline: read seed + transcripts fully first, then write; audit-by-construction and verify code by executing |
| Frozen-stdout audit reports an HTML/TeX pair mismatch | stale `tex.json` from an `--to html` render — re-render the chapter with no `--to` flag |
| Book-corpus LM numbers move after a copyedit | the training cell read live chapter sources — Chapters 10 and 14 must read `data/book-corpus-ch1-9.txt`, whose length and SHA-256 are asserted; rebuild it only as an explicit benchmark revision |
| PDF chapter links all print as “Chapter 1” | chapter-level `sec-*` references were resolved in a chapter-local PDF pass — keep `filters/pdf-chapter-xrefs.lua` enabled and never begin an indented continuation line with `@sec-*` (Pandoc reads it as an example-list marker) |
| seq2seq/RNN mysteriously stuck at 40–60% | padding poisoning — `pack_padded_sequence` the encoder, `ignore_index=PAD` the loss (ch. 11 runs this as an experiment) |
| RNN/seq2seq training crawls | `clip_grad_norm_` threshold too tight (1.0 throttled ch. 11's task; 5.0 fine) |
| Eval numbers vary with batch contents | BatchNorm left in train mode — `model.eval()` before eval, `model.train()` in the loop |
| Live site serves old page for >10 min | Pages build wedged: `gh api repos/Shakeri-Lab/dl-book/pages/builds/latest`; requeue via `gh api -X POST .../pages/builds`; bust CDN with `?v=N` |
| CI job cancelled with zero steps run | GitHub runner capacity noise — `gh run rerun <id> --failed` |
| Exact public/reference gate flips the last bits of a `torch.linalg.lstsq` result | torch 2.12.1's default `gelsy` driver reads an uninitialized pivot array; pass `driver="gels"` (full column rank) or `driver="gelsd"`; fixed upstream in torch 2.14.0 (`docs/compatibility.md`) |

More case law: `docs/CONTINUING.md` §5.

## Backlog

Author-requested future work lives in `docs/backlog.md` (Appendix C's future
device-profiling queue; per-chapter collapsed "Deeper dive" sections with
further-reading papers; ch. 6 3Blue1Brown-inspired pacing). Appendix D is complete.
Check the backlog and `docs/arc-seeds.md` before proposing new structural ideas.

## Course website integration

The course website (`…/6050/dl-course-site`, separate repo) links mature chapters as
primary readings via a `bookChapters` array in `lib/module-extras.ts`; one course
module can map to several book chapters. D2L remains an alternative reading. Keep the
author's edit gate distinct from the technical review/render gate, and verify the site
build after changing any mapping.

## Commit authorship (standing rule)

Never add AI attribution to commits in this repository: no `Co-Authored-By:
Claude ...` trailers and no "Generated with Claude Code" lines — in commit
messages, PR bodies, or release notes. Commits are authored solely under the
author's git identity. (Author instruction, July 2026; the pre-existing history
was rewritten to remove such trailers.)
