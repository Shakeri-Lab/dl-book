# The variational bound: what is missing below the evidence

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* The bound always stays below the value we want. What exactly is missing?
2. *Truth.* Our guess q for the hidden value misses the true bell, the dashed one.
3. *Gap.* How far it misses, the KL divergence, is exactly the missing part: 0.93.
4. *Move.* Move q toward the truth. The gap shrinks, and the bound rises by as much.
5. *Touch.* When q is the true bell, the gap is 0 and the bound is tight.
6. *Takeaway.* With the model fixed, raising the bound pulls the guess onto the truth.

Runs 41 seconds. The reader may set one value: "Move the guess". Computed here: The model, the observation 1.2 and the mismatched guess are the chapter's. On its way to the true posterior the guess moves in a straight line in its center and in the logarithm of its variance. The bound and the gap are computed at every point of this way, and beyond it when the reader drags.
Tests: `scripts/test_exact_gap_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 31, 2026 the author asked for the next set of animations. This scene was chosen because
the identity is the key to the
variational autoencoder, and the figure shows two of its cases but not the way between them.

## Question and placement

The value we want cannot be computed for a large model. How much do we lose by using a bound instead?

Placement: `19-generative.html#exact-gap-excerpt`, after `fig-vae-gap`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/19-generative.qmd` | `a88c8987bd4d7ce22cf924015bed5edff92f0d56c7af52cbfeb7df2881c138b5` |

No lecture file was consulted. The model, the observation and the mismatched guess are the chapter's. The way from this guess to the true posterior is
added here.

## What the picture carries

Two bells above, the guess and the true posterior. Below them one bar of fixed length is cut into the bound and the gap.
While the guess moves onto the truth, the cut moves to the end of the bar.

## Teaching boundary

The two parts of the bound, reconstruction and prior, are left to the text. The notes say that the gap stays hidden in a
large model and that the model changes too during training.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the true bell is dashed, and bound and gap are printed.
