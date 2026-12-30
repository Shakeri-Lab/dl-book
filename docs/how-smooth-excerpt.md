# Bandwidth: too near follows the noise, too far misses the shape

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* 60 noisy points around a smooth curve. How far should a prediction look for neighbors?
2. *Near.* Very near, with width 0.05: the curve runs after every noisy point.
3. *New noise.* Draw the noise again, five times. The curves jump around.
4. *Far.* Very far, with width 0.65: the curves agree, and all of them miss the bends.
5. *Between.* At width 0.18 the two errors together are smallest: 0.024.
6. *Takeaway.* Look too near and you follow the noise. Look too far and you miss the shape.

Runs 38 seconds. The reader may set one value: "Choose the width h". Computed here: The sixty points are the chapter's own keys and its one noisy sample, rounded. The error parts are exact expectations over the noise, computed from the weights; at width 0.18 they add up to 0.0238, where the chapter's 1,000 random draws give 0.0236. The five redraws of the noise come from a declared seed, and the reader may choose any width from 0.05 to 1.
Tests: `scripts/test_how_smooth_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the trade between bias
and variance is the center of the bandwidth section, and Chapter 12 had one animation, on the weights.

## Question and placement

A prediction averages nearby points. How far should it look for them?

Placement: `12-kernel-regression.html#how-smooth-excerpt`, after `fig-bandwidth-fits`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/12-kernel-regression.qmd` | `e6860defde01f4696ae1dc15bbdc32559329b1fea8ea580755daf297f30e8121` |

No lecture file was consulted. The sixty points repeat the chapter's own draws: the keys come from its seed 605012 and the
sample from its seed 605013, rounded to three and two digits. The test compares the exact errors with all
eight rows that the chapter printed.

## What the picture carries

The points, the true curve and the prediction share one field. Five further draws of the noise give five fainter
predictions, so the reader sees variance as curves that disagree and bias as curves that agree on a wrong shape. Two
bars on one scale give both errors.

## Teaching boundary

The widths 0.05, 0.18 and 0.65 are those of the figure. Choosing a width without knowing the true curve is left to
the next section of the chapter.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the true curve is dashed, the bars are named, and both numbers are printed.
