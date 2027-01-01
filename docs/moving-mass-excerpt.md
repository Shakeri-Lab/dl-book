# KL, JS and Wasserstein: two piles slide apart

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Two equal piles stand apart. Which number says how far apart they are?
2. *KL.* KL compares heights. Where one pile is missing, the ratio, and so KL, is infinite.
3. *JS.* JS compares both with their mixture. Once they no longer overlap, it stays at 0.69.
4. *Wasserstein.* Wasserstein asks how far the pile must be carried. It grows with every step.
5. *Farther.* Move the pile farther away. KL and JS stay as they are, Wasserstein grows.
6. *Takeaway.* KL and JS compare heights place by place. Wasserstein also knows how far places are apart.

Runs 42 seconds. The reader may set one value: "Choose the distance". Computed here: Two blocks of width 1 and height 1, made up so that all three measures can be worked out by hand: KL is infinite at every distance above 0, JS is the smaller of the distance and 1, times log 2, and Wasserstein is the distance itself, also for the distances that the reader may choose.
Tests: `scripts/test_moving_mass_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the three definitions stand side by side
in a table, and the difference between them shows at once when a pile moves.

## Question and placement

Three measures say how different two distributions are. Why do they disagree so strongly?

Placement: `a5-statistical-learning.html#moving-mass-excerpt`, after the paragraph below the table of the three
measures.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a5-statistical-learning.qmd` | `984a482bfbadc5af12423e67e2cfb533b1d8b79f67922ad59f54c2359e6b5468` |

No lecture file was consulted. Two blocks of width 1, made up so that all three measures can be worked out by hand.

## What the picture carries

Above, two equal piles on one axis. Below, the three measures over the same axis, each drawn right under the edge of the
sliding pile. Arrows show the way of the mass.

## Teaching boundary

Estimation from samples is left to the text. The notes say that KL stays finite for tails that never end.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
every curve carries its name and its number.
