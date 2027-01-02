# Grid or random search: nine trials, three values or nine

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Nine trials for two settings. Lay them out as a grid, or throw them at random?
2. *Grid.* The grid tries every pair of 3 × 3 values.
3. *Shadow.* But only the learning rate matters here. Nine trials test just 3 values of it.
4. *Random.* Nine random trials test nine different values. One of them lands on the peak.
5. *In general.* A good tenth anywhere: the grid hits it in 33% of cases, random in 61%.
6. *Takeaway.* When few settings matter, random trials test more values of each of them.

Runs 41 seconds. The reader may set one value: "Choose the number of trials". Computed here: A made-up score that depends on the learning rate alone, with its peak at 0.68 of the range. The random places come from a fixed seed. The chances to hit a good tenth of the range at a random place are computed, also for the 4 to 36 trials that the reader may choose.
Tests: `scripts/test_wasted_grid_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the interlude gives the argument in one
sentence, and it is best seen as shadows on one axis.

## Question and placement

A grid looks tidy and complete. Why do random trials often find better settings?

Placement: `learning-by-experiment.html#wasted-grid-excerpt`, at the end of the section on the search space.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/interludes/learning-by-experiment.qmd` | `c7432b7a8f89648bc853c19e862067471282e455a15d54b8ed96b657978b858c` |

No lecture file was consulted. A made-up score that depends on the learning rate alone. The random places come from a fixed seed in which one of the first
nine trials lies near the peak; the panel calls this a lucky draw and then counts over all places of a good range.

## What the picture carries

The same number of trials as a grid and at random. Every trial casts a shadow on the axis of the learning rate, and its
score stands on the curve above.

## Teaching boundary

Adaptive search and budgets are left to the text. The notes say when a grid is as good.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
both squares are named, and values, scores and chances are given as numbers.
