# Scaling laws: what the next factor of ten buys

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Ten times more weights cut the loss by 16%. What will the next ten times bring?
2. *Curve.* Again 16% of the rest. On ordinary axes the gain seems to dry up.
3. *Stretch.* Make every factor of ten equally wide. The curve becomes a straight line.
4. *Steps.* A straight line means: every factor of ten removes the same share, 16%.
5. *Half.* Half of the loss is far away. It needs a model about 9,100 times larger.
6. *Takeaway.* Every factor of ten buys the same share and costs ten times as much.

Runs 40 seconds. The reader may set one value: "Choose the size". Computed here: The exponent is the one that the chapter quotes for the number of weights. The share of the loss that is left is computed from it for every size from 1 to 10,000 times the first one. The chapter's figure ends at 1,000.
Tests: `scripts/test_slow_slope_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the figure starts with logarithmic axes, and the
scene shows where the straight line comes from.

## Question and placement

Larger models have a smaller loss. How much does each further enlargement bring?

Placement: `16-vit-scaling.html#slow-slope-excerpt`, after the paragraph that turns the exponents into
percentages.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/16-vit-scaling.qmd` | `53fbd3fe12d2b8d8b11bc442fb80521fde2746b1b73d8a7adb6bdb58ece18909` |

No lecture file was consulted. The exponent of 0.076 is the one that the chapter quotes for the number of weights. The chapter's figure ends at 1,000
times the size; the scene goes on to 10,000, where half of the loss is reached.

## What the picture carries

One curve on ordinary axes, and then the horizontal axis is stretched until every factor of ten is equally wide and the
curve is straight. Stairs show the equal cuts.

## Teaching boundary

The notes give the range of the law, the exponent for text, and the limit of what a loss says.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
axes, cuts and shares are named or given as numbers.
