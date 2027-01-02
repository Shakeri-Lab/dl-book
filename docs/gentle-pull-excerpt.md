# Weight decay: what it leaves

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Weight decay makes every weight a little smaller in each step. Do useful weights suffer, too?
2. *Map.* The loss is steep along weight 1 and almost flat along weight 2.
3. *Decay.* Decay pulls both weights toward zero. At the best point nothing pulls back yet.
4. *Balance.* They rest where both pulls cancel: 83% of weight 1 stays, 20% of weight 2.
5. *More.* With stronger decay weight 1 still keeps 67%. Weight 2 is almost gone.
6. *Takeaway.* Weight decay shrinks most what the data need least.

Runs 42 seconds. The reader may set one value: "Choose the decay". Computed here: A made-up loss over two weights, twenty times steeper along the first than along the second, with its best point at 1.5 for both. The path takes 80 steps of the chapter's update with a rate of 0.2 and a decay of 0.4. The resting points are computed in closed form, also for every decay from 0 to 1 that the reader may choose.
Tests: `scripts/test_gentle_pull_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter gives the update, and the question which
weights survive it is a balance of two pulls.

## Question and placement

Weight decay shrinks every weight in every step. Why does this not ruin the weights that matter?

Placement: `04-training-loss-sgd.html#gentle-pull-excerpt`, at the end of the section on weight decay.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/04-training-loss-sgd.qmd` | `ac837e1586de9dba40e1510fd577b3d4d5f8fd8a6bcecbc9ce4705dc298838c4` |

No lecture file was consulted. A made-up loss over two weights that is twenty times steeper along the first. Both are best at 1.5. The path takes 80 steps
of the update in the chapter with a rate of 0.2 and a decay of 0.4.

## What the picture carries

A map of the loss with the point where training rests and the two pulls on it as arrows. Next to it one bar for each
weight with the share of its best value that is left.

## Teaching boundary

The picture with the ridge penalty stays in the chapter on regression. AdamW is named in the notes.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
both pulls and both bars have words, and the shares are given as numbers.
