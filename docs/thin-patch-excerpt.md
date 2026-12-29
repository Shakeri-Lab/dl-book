# LoRA: a frozen table and a thin correction

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* This table has 16.8 million weights. Must fine-tuning learn a change for every one?
2. *Full.* Full fine-tuning does. Its correction has another 16.8 million numbers.
3. *Thin.* LoRA learns two thin tables instead, B and A, only 16 numbers thick.
4. *Multiply.* Multiplied, they fill the whole correction. Each cell is its row’s B times its column’s A.
5. *Count.* Only 131,072 numbers are trained, 0.8% of the full table.
6. *Takeaway.* The big table stays frozen. A thin correction beside it does the learning.

Runs 38 seconds. The reader may set one value: "Choose the rank r". Computed here: The counts 16,777,216 and 131,072 and the share 0.78% are recomputed from the width 4096 and the rank, and for any rank from 1 to 256 that the reader chooses. The eight by eight tables that are drawn, with one row in A and one column in B, are made up.
Tests: `scripts/test_thin_patch_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 29, 2026 the author asked for the next set of animations. This scene was chosen because
LoRA is the main idea of Chapter 17, whose two
animations were both about quantization.

## Question and placement

Fine-tuning changes a big table of weights. Does it have to learn a change for every single weight?

Placement: `17-peft-quantization.html#thin-patch-excerpt`, after `fig-lora-path`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/17-peft-quantization.qmd` | `8a58741cea9060954590d0f677253de4ea347588ca8b6f3801313c32b6f9ba10` |

No lecture file was consulted. The width 4096, the rank 16 and the counts are the chapter's. The eight by eight tables stand in
for the large ones, and their numbers are made up.

## What the picture carries

The correction is drawn as a multiplication table: B stands at its left edge and A along its top, so each cell is
its row's number times its column's number. Two bars, on one scale, compare the numbers to learn.

## Teaching boundary

The drawn B and A are one number thick; with rank 16 a cell is a sum of 16 products times α/r. The notes name the
price, a correction of rank at most r. Merging, initialization and the choice of target tables are left to the text.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the tables are labelled, and the counts are printed beside the bars.
