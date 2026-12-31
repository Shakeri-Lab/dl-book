# Adam: one rate for all weights, or one for each

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* One slope is 100 times as steep as the other. Does one learning rate suit both?
2. *Small rate.* At 0.003 the steep weight arrives at once. The gentle one covers 17% in 30 steps.
3. *Larger rate.* At 0.01 the steep weight jumps over its goal and back, again and again.
4. *Own scale.* Adam divides each step by the size of that weight’s own gradients. The steepness cancels.
5. *Same pace.* Both weights now take the same steps and reach their goals together.
6. *Takeaway.* Plain descent has one rate for all weights. Adam gives each weight its own.

*Changed December 31, 2026* after a review of all animations: fewer labels, the same picture.

Runs 40 seconds. The reader may set one value: "Choose the one rate". Computed here: Two feature scales of 1 and 10 give slopes of 1 and 100, as in the chapter's race. Here both goals are one unit away and the gradients are exact, without minibatches. The rates 0.003 and 0.1 are the chapter's; 0.01 is the largest rate at which the steep weight does not fly away. All positions follow step by step from the update rules, also for the rates from 0.001 to 0.01 that the reader may choose.
Tests: `scripts/test_own_pace_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
Adam is the optimizer that
most readers will use, and its formula hides a simple idea.

## Question and placement

Some weights sit on steep slopes and others on gentle ones. How can all of them learn well?

Placement: `04-training-loss-sgd.html#own-pace-excerpt`, after the paragraph that explains the race of the
optimizers.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/04-training-loss-sgd.qmd` | `ac837e1586de9dba40e1510fd577b3d4d5f8fd8a6bcecbc9ce4705dc298838c4` |

No lecture file was consulted. The two slopes and the rates 0.003 and 0.1 are those of the race. Both goals are one unit away
here, and the gradients are exact, so that the two paths of Adam can be compared directly.

## What the picture carries

Four tracks: two weights with one rate for both, and the same two weights with Adam. Small dots mark every step, so slow
and fast walks can be told apart at the end. A ball near its goal is called at the goal, and one that leaps over it from
side to side is called still jumping. The two tracks of Adam are the same.

## Teaching boundary

Momentum has its own scene, `momentum-memory`. Bias correction is computed and left to the text. The notes say that Adam
still has a rate to choose.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the tracks are named, and the share of the way is printed.
