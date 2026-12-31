# The matrix view: a convolution as a table of weights

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Six inputs, four outputs: an ordinary layer has 24 weights. How many does a convolution need?
2. *One place.* The window covers three inputs. Its three weights make the first output and fill one row.
3. *Slide.* It moves on by one, and the same three weights fill the next row.
4. *Zeros.* 12 of the 24 cells stay zero, because each output sees only three inputs.
5. *Shared.* The other 12 cells repeat the same three weights. So 3 numbers replace 24.
6. *Takeaway.* A convolution is an ordinary layer: most weights are zero, and the others are shared.

*Changed December 31, 2026* after a review of all animations: fewer labels, the same picture.

Runs 39 seconds. The reader may set one value: "Choose the number of inputs". Computed here: The table is the chapter's. The counts are the numbers of cells, of zeros and of different weights, also for the 4 to 40 inputs that the reader may choose.
Tests: `scripts/test_one_band_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
it connects the two kinds of layer
that the reader knows, and shows where the saving comes from.

## Question and placement

Is a convolution a different kind of layer from the ordinary one?

Placement: `07-filters-convolution.html#one-band-excerpt`, after `fig-shared-matrix`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part2/07-filters-convolution.qmd` | `bee7268db7bd56c82045c57f5ed136f5adfbb7ea919baa673316bb8bd4b49c67` |

No lecture file was consulted. The table with six inputs, three weights and four outputs is the chapter's.

## What the picture carries

The window moves over the inputs, and each place fills one row of the table. First the zeros and then the repeated
weights are pointed out; the zeros are written out only in the step that counts them. With more inputs the table becomes
a thin band.

## Teaching boundary

Two directions, channels and padding are left to the text and to later scenes; the notes give the numbers for a picture.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
every cell shows its symbol while there is room, and both counts are printed.
