# Mean and median: one late parcel, two predictions

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Five parcels took 1, 2, 3, 4 and 10 days. Which number should a model predict?
2. *Squares.* With squared error, far values pull harder. The guess rests at the mean, 4.
3. *Distances.* With absolute error all values pull equally hard. The guess rests in the middle, at 3.
4. *Later.* Let the last parcel take 20 days. The mean moves to 6, the median stays.
5. *Takeaway.* Squared error learns the mean, absolute error the median. The loss decides what is predicted.

Runs 34 seconds. The reader may set one value: "Choose the time of the last parcel". Computed here: Five made-up delivery times. Mean, median and the pulls of all five values are computed from them, also for the last value from 4 to 20 days that the reader may choose.
Tests: `scripts/test_late_parcel_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the appendix states which number each loss
learns, and the balance of pulls shows why.

## Question and placement

Two models learn from the same data, one with squared and one with absolute error. Will they predict the same?

Placement: `a5-statistical-learning.html#late-parcel-excerpt`, after the paragraph on skewed distributions.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a5-statistical-learning.qmd` | `984a482bfbadc5af12423e67e2cfb533b1d8b79f67922ad59f54c2359e6b5468` |

No lecture file was consulted. Five made-up delivery times.

## What the picture carries

The same five values on two number lines. Below each line the pulls to both sides are drawn as blocks, as long as the
distance for squared error and all equal for absolute error. The guess rests where both sides are equal.

## Teaching boundary

Likelihoods and cross-entropy are left to the text. The notes say which question each answer fits.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
both lines are named, and guesses and pulls are given as numbers.
