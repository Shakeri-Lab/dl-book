# Gradients accumulate: the gradient that was never cleared

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Training clears the old gradient before every step. What happens if one forgets it?
2. *Cleared.* With clearing, every step uses only the newest gradient. The weight rolls to the bottom.
3. *Added.* Without clearing, each new gradient is added to the old ones. The steps grow.
4. *Past it.* At the bottom the new gradient is zero, but the store is full: it shoots past.
5. *Swing.* So it swings from side to side and never comes to rest.
6. *Takeaway.* The backward pass adds to what is stored. Clear the gradient before every step.

Runs 41 seconds. The reader may set one value: "Choose the number of steps". Computed here: A bowl with slope w at the weight w, a start at 2, a rate of 0.2 and 28 steps, all made up. Both runs are computed step by step, one with the newest gradient and one with the sum of all gradients so far, also for the steps that the reader may choose.
Tests: `scripts/test_old_gradient_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter states the rule and shows that
a second pass doubles a gradient. The scene shows what a whole training run makes of it.

## Question and placement

Every training loop has a line that sets the gradients to zero. What does it protect us from?

Placement: `05-backpropagation.html#old-gradient-excerpt`, at the end of the section on the five rules, before the
section on scales.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/05-backpropagation.qmd` | `3ba98e894fbf17ec032b169d72de0adb490261b3f435c7aa09d199ee0e221a56` |

No lecture file was consulted. One weight on a made-up bowl, with a start at 2, a rate of 0.2 and 28 steps. The two rules, with and without clearing,
are those of the chapter.

## What the picture carries

Two balls on one bowl, a bar for what is stored in each run, and the way of both weights over the steps. The uncleared
run shoots past the bottom with a full store and swings for ever.

## Teaching boundary

Wanted accumulation and momentum are named in the notes.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
one trace is dashed, the bars are named, and what is stored is given as a number.
