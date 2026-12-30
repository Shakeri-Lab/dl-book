# Memory of fixed size: a table that fills up

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Pairs are written into one table of 256 numbers. How many can it give back?
2. *Few.* Write 8 pairs, ask for each one, and all 8 come back.
3. *More.* After 32 pairs only 21 come back. New pairs were written over old ones.
4. *Full.* After 128 pairs it is again 21, mostly recent ones. The table is full.
5. *Keep all.* Attention keeps every pair and finds all 128. Its memory grows with each one.
6. *Takeaway.* A fixed table forgets, and a growing list costs memory. A sequence model must choose.

Runs 40 seconds. The reader may set one value: "Choose the number of pairs". Computed here: One run of the chapter's test with width 16, without its gate, from a declared seed. For 8, 32 and 128 pairs it gives back 8, 21 and 21; the chapter's averages over all widths correspond to 7.9, 21.0 and 17.2. The reader may choose 4 to 128 pairs.
Tests: `scripts/test_full_table_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the interlude had no animation, and
its printed table of recall rates hides that the number of pairs that come back stays about the same.

## Question and placement

A recurrent network has a memory of fixed size. How much fits into it?

Placement: `attention-as-test-time-regression.html#full-table-excerpt`, after the paragraph that begins "These results show
interference".

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/interludes/attention-as-test-time-regression.qmd` | `33124a557f32800352536c18251f6f44f6b459b9ef6e6678a04a29fb805c7b6a` |

No lecture file was consulted. The rule, the step of 0.2, the width of 16 and the sharpness of 32 are the interlude's. The test
rebuilds the memory without the table and compares this one run with the printed averages.

## What the picture carries

One cell per stored pair, in the order of writing, marked when it comes back. The table fills up at about twenty pairs,
and later pairs replace earlier ones. Attention keeps all of them in a list that grows.

## Teaching boundary

The gated arm is left to the text. The notes say that trained networks learn what to keep.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
lost pairs carry a cross, and the counts are printed.
