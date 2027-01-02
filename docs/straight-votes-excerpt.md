# DPO: votes that move chances

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* 80 of 100 people prefer answer A to B. Can a model learn this directly?
2. *Forecast.* DPO asks which chance has grown more. At the start neither has, so it forecasts 50%.
3. *Push.* The votes say more than 50%. So A is pushed up and B down.
4. *Rest.* The push ends when the forecast is 80%. A has doubled, and B has halved.
5. *Start.* A ends at 40%. The votes set the change, the old model sets the start.
6. *Takeaway.* DPO turns votes straight into changed chances, always measured from the old model.

Runs 41 seconds. The reader may set one value: "Choose the votes for A". Computed here: Three groups of answers with made-up old chances of 20, 40 and 40 percent and made-up votes on A and B only. The path takes gradient steps on the chapter's DPO loss with a penalty of 1 and one free score for each answer. The resting point is computed in closed form, also for the 50 to 95 votes that the reader may choose.
Tests: `scripts/test_straight_votes_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the loss of the chapter is dense, and its point is a
forecast that is trained to agree with the votes.

## Question and placement

People compare two answers and vote. How can a language model learn from this without a separate reward model?

Placement: `18-alignment.html#straight-votes-excerpt`, at the end of the section on DPO.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/18-alignment.qmd` | `264b1e07fd72f83bf28792f811ae3dd4620785d3fc3633bac6132f79136d6cc6` |

No lecture file was consulted. Made-up old chances of 20 percent for answer A, 40 percent for B and 40 percent for all others, and 80 of 100 votes for A.
The penalty is 1, and each answer has one free score.

## What the picture carries

The chances as bars with a mark at their old value and the factor by which they have grown. Next to them the votes and the
forecast of the model on one scale, with the gap that is still to learn.

## Teaching boundary

The derivation from the reward model stays in the chapter. Votes without any disagreement, a larger penalty and shared
weights are named in the notes.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
answers are named, and chances, factors, votes and forecast are given as numbers.
