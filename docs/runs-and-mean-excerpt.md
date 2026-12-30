# Standard deviation and standard error

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* 4 training runs gave 4 accuracies. With more runs, what will shrink?
2. *Spread.* A run lies about 1.9 points from the mean. This is the standard deviation.
3. *Doubt.* The mean itself is uncertain by about 0.96 points. This is the standard error.
4. *More runs.* With 16 runs the spread stays near 2.0, and the doubt is halved.
5. *Many runs.* With 64 runs the spread is 2.1, and the doubt is only 0.26.
6. *Takeaway.* More runs pin down the mean. The next single run is as uncertain as before.

Runs 41 seconds. The reader may set one value: "Choose the number of runs". Computed here: The 64 accuracies are made up: they are drawn from a bell with mean 80 and standard deviation 2 by a declared seed. Mean, standard deviation and standard error are computed from the runs on the screen, for every number of runs from 2 to 64.
Tests: `scripts/test_runs_and_mean_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the two are often confused in reports, and
Appendix E had no animation.

## Question and placement

A paper reports 80 ± 2 and another 80 ± 0.25. Is the second method more stable?

Placement: `a5-statistical-learning.html#runs-and-mean-excerpt`, at the end of the section "Standard deviation is
not standard error".

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a5-statistical-learning.qmd` | `984a482bfbadc5af12423e67e2cfb533b1d8b79f67922ad59f54c2359e6b5468` |

No lecture file was consulted. The accuracies are made up and come from the declared seed.

## What the picture carries

Runs pile up as dots. Under them, one bar shows the spread of the runs and another the doubt about their mean. As runs
are added, the first bar keeps its length and the second one shrinks.

## Teaching boundary

Intervals with a stated coverage, paired comparisons and clusters are left to the text.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
each bar carries its name and its number.
