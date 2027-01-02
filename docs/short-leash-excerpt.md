# PPO: where the payoff ends

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* An answer did better than expected. How far should one batch raise its chance?
2. *Ratio.* The ratio compares its new chance with the old one. Up to 1.2, raising it pays.
3. *Edge.* Beyond 1.2 the payoff is flat. Nothing is gained by pushing on.
4. *Bad answer.* For a bad answer it is the reverse: lowering its chance pays, down to 0.8.
5. *Wrong way.* If a good answer has become rarer, the payoff still rises. The way back stays open.
6. *Takeaway.* The clip ends the reward for going further on one batch. Training moves in short steps.

Runs 41 seconds. The reader may set one value: "Choose the ratio". Computed here: An old chance of 30 percent, an interval of 0.2 to both sides and advantages of plus and minus 1 are made up. The payoff is the chapter's clipped objective for one sampled answer, computed for every ratio from 0.5 to 1.6 that the reader may choose.
Tests: `scripts/test_short_leash_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the clipped objective is one dense formula in the
chapter, and its four cases are easy to mix up.

## Question and placement

PPO takes several steps on the same batch of answers. What keeps it from running too far?

Placement: `18-alignment.html#short-leash-excerpt`, after the callout on the old and the reference policy.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/18-alignment.qmd` | `264b1e07fd72f83bf28792f811ae3dd4620785d3fc3633bac6132f79136d6cc6` |

No lecture file was consulted. An old chance of 30 percent, an interval of 0.2 and advantages of plus and minus 1 are made up. The payoff is the clipped
objective of the chapter for one sampled answer.

## What the picture carries

The chance of one answer as a bar with the interval around its old value. Below, the payoff over the ratio for a good and
for a bad answer. An arrow shows where the payoff still has a slope, and the dashed line shows it without the clip.

## Teaching boundary

The penalty against the first model is named in the notes, as is the way in which a ratio can still leave the interval.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
both charts are named, and words say whether a move still pays.
