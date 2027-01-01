# Bias and variance: fresh data, and another line every time

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Twelve noisy points and a fitted line. Would fresh points give the same line?
2. *Again.* Collect twelve new points, several times. Every time the line comes out differently.
3. *Spread.* After 200 tries, look at one place. The predictions there are spread out: the variance.
4. *Miss.* Their center lies above the true curve, because a line cannot bend: the bias.
5. *More data.* With 60 points each, the spread shrinks. The center misses as before.
6. *Takeaway.* More data calm the spread. Only a model that can bend removes the miss.

Runs 40 seconds. The reader may set one value: "Choose the number of points". Computed here: The curve, the noise, the recipe and the 200 repetitions are the chapter's, with draws from a fixed seed of its own. The scene looks at x = 0, where the miss is largest in the middle of the curve. Spread and miss are computed from the 200 lines, also for the 6 to 60 points that the reader may choose.
Tests: `scripts/test_fresh_data_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the figure shows the finished bundle of
lines, and this scene shows how it comes about, one dataset after the other.

## Question and placement

A model is fitted once, to the data we happen to have. How far would it change with other data?

Placement: `01-linear-regression.html#fresh-data-excerpt`, after `fig-bias-variance`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/01-linear-regression.qmd` | `36e3e14464ffbdacaf63d87eeb800b24bc8b8a1321e154cd2044537b2d8b1e97` |

No lecture file was consulted. The curve, the noise, the 12 points and the 200 repetitions are the chapter's. The draws come from a seed of the scene's
own, chosen so that the first five lines differ clearly. The scene looks at x = 0, where the miss is large, while the
figure looks at x = 0.65.

## What the picture carries

Noisy points and their line, drawn five times one by one. Then the lines of 200 datasets pile up, and beside them stands
the pile of their predictions at one place. The true curve appears last, and an arrow marks the miss.

## Teaching boundary

The split of the error into three parts is derived in the text. The notes say that the pile cannot be seen in practice,
and that a new measurement carries its own noise.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the true curve is dashed and named, and spread and miss are given as numbers.
