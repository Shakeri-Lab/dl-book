# Validation overtuning: the best of many scores

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* 100 settings were tried, and the best scored 84.4%. Will new images confirm it?
2. *One score.* Suppose every setting is right on 80% of all images. Scores on 500 images still scatter.
3. *Many tries.* With every try, luck gets another chance. The best score so far climbs.
4. *New images.* Test the winner on new images, and its luck is gone.
5. *More images.* With 5,000 validation images the scores scatter less, and the best promises less.
6. *Takeaway.* The best of many scores is partly luck. Test the winner on untouched data.

Runs 40 seconds. The reader may set one value: "Choose the number of settings". Computed here: All 100 settings are equally good, right on 80 percent of all images, which is made up so that every difference between the scores is luck. The scores on 500 and 5,000 images and the second test on 5,000 new images are drawn from a fixed seed, also for the 1 to 100 settings that the reader may choose.
Tests: `scripts/test_lucky_best_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the interlude states in words that a
larger search gives a more optimistic score, and a simulation makes the effect visible.

## Question and placement

We try many settings and keep the one with the best validation score. How much of this score will last?

Placement: `learning-by-experiment.html#lucky-best-excerpt`, at the end of the section on training,
validation and test sets.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/interludes/learning-by-experiment.qmd` | `c7432b7a8f89648bc853c19e862067471282e455a15d54b8ed96b657978b858c` |

No lecture file was consulted. All 100 settings are equally good, right on 80 percent of all images. This is made up, so that every difference is luck.
The seed was chosen so that new records come early and late.

## What the picture carries

Every setting is a dot at its score, in the order of trying, and the best score so far is a staircase. An arrow leads
from the best score down to the second test on new images.

## Teaching boundary

The notes say that real settings differ, and that a test set used for choices becomes a validation set.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the true value is dashed and named, and both scores are given as numbers.
