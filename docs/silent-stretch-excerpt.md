# Broadcasting: one list of means, two ways to spread it

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Three color channels hold 1, 2 and 3. Subtract each channel’s mean. What is left?
2. *Axes kept.* Kept as one number per channel, each mean covers its own channel. All zeros.
3. *Bare list.* As a bare list of three, the means line up with the last axis, the width.
4. *Wrong.* Now every channel loses 1, 2 and 3 across its columns. Stripes appear.
5. *Silent.* No error warns you, because 3 channels and 3 columns happen to match.
6. *Takeaway.* A right shape proves little. Keep the axes, and check that the means are zero.

*Redrawn December 31, 2026* after a review of all animations: fewer labels, the same calculation.

Runs 39 seconds. Computed here: The stretched means and both results are computed cell by cell with the rule for matching sizes. The names red, green and blue are added here.
Tests: `scripts/test_silent_stretch_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
this bug gives no error message, and
the appendix on tensors had no animation.

## Question and placement

Two lines of code subtract the same three means and return the same shape. Can one of them be wrong?

Placement: `a2-tensors.html#silent-stretch-excerpt`, after the paragraph that explains the two printed results.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a2-tensors.qmd` | `4090c7c66605f29190c079246613b19e7530e0806ef60d0548c930a008958745` |

No lecture file was consulted. The image, both subtractions and the printed channel means are the appendix's.

## What the picture carries

Three rows stand under each other: the image, the means that are subtracted, and the result. A patch of equal
numbers holds one number, so the wrong result shows itself as stripes.

## Teaching boundary

The rule for matching sizes is stated in the notes. `expand`, `repeat` and strides are left to the text.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
every cell shows its number, and the means of the channels are printed.
