# Early stopping: the moment to stop

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* With every step the training loss falls. Is the last model the best one?
2. *Early.* After 10 steps the curve is still too flat. Both losses are high.
3. *Best.* After 79 steps it follows the data. The validation loss is at its lowest.
4. *Too long.* Then it starts to chase the noise. The training loss falls on, the validation loss climbs.
5. *Go back.* So a copy of the best model is kept, and training returns to it.
6. *Takeaway.* The training loss never says stop. Held-out data choose the moment.

Runs 39 seconds. The reader may set one value: "Choose the moment". Computed here: Fourteen made-up noisy points for training and forty for validation, and a model with eighteen bumps that learns by gradient descent with a rate of 0.5 over 3,000 steps. Curves and losses are computed for every step, also for those that the reader may choose.
Tests: `scripts/test_right_moment_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter shows a schematic of the two losses, and the
model behind each point of these curves is not visible there.

## Question and placement

The training loss becomes smaller with every step. Why not simply train as long as possible?

Placement: `04-training-loss-sgd.html#right-moment-excerpt`, after the paragraph on early stopping, above the schematic figure.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/04-training-loss-sgd.qmd` | `ac837e1586de9dba40e1510fd577b3d4d5f8fd8a6bcecbc9ce4705dc298838c4` |

No lecture file was consulted. Fourteen made-up noisy points for training and forty for validation from a fixed seed. A model with eighteen bumps learns
them by gradient descent over 15,000 steps, and every step is computed.

## What the picture carries

On the left the curve that the model draws at this moment, with the points. On the right both losses up to this moment,
with a dashed line at the lowest validation loss. A dashed curve keeps the stored copy in view.

## Teaching boundary

How long one waits before stopping is named in the notes, as is the third set for the final judgment.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
both losses have a name and a number, and the training loss is also dashed.
