# Patches: a picture laid out as a row of tokens

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A Transformer reads a row of words. How can it read a picture?
2. *Cut.* Cut the picture into 16 patches, each 7 pixels wide.
3. *Row.* Lay the patches in one row, line by line, as on a page.
4. *Tokens.* One shared table turns the 49 pixels of each patch into one token.
5. *Place.* In the row, the patch below is 4 places away. So every token gets its place.
6. *Takeaway.* A picture becomes a row of tokens, one per patch, each marked with its place.

Runs 39 seconds. The reader may set one value: "Choose the patches". Computed here: The boot is training image 55 (counted from 0) of the chapter's Fashion-MNIST file, stored with 16 gray levels. The chapter cuts into patches 4 pixels wide; the picture starts with 7 so that the patches can be seen, and the reader may choose 14, 7 or 4. The counts of patches and pixels are computed. Tokens are drawn as plain blocks, because no projection is trained here.
Tests: `scripts/test_patch_row_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the step from picture to
sequence is what makes a Vision Transformer possible, and Chapter 16 had one animation, on the cost of attention.

## Question and placement

A Transformer was built for text. How does a picture get in?

Placement: `16-vit-scaling.html#patch-row-excerpt`, after `fig-patchify`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/16-vit-scaling.qmd` | `53fbd3fe12d2b8d8b11bc442fb80521fde2746b1b73d8a7adb6bdb58ece18909` |

No lecture file was consulted. The boot is training image 55 of the chapter's Fashion-MNIST file, with 16 gray levels. The
garment of the figure is too dark to be recognized in pieces. The rule for the count is the chapter's.

## What the picture carries

The patches leave the picture one after another and form a row in reading order. A faint copy stays behind, so that a
patch can be found in both places. One band stands for the shared table, and one token appears under each patch. Two
patches that touch in the picture are marked in the row, four places apart, before the tokens receive their places.

## Teaching boundary

Tokens are plain blocks, because no projection is trained here. The class token is named in the notes, and the cost of
more tokens is left to `attention-bill`.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
patches, tokens and their places are labelled or numbered, and the marked pair is joined by a line.
