# The delta rule: a memory walks to the right answers

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A memory of two numbers should answer 0.9 for this key. Where must it move?
2. *Line.* All memories that answer 0.9 for this key lie on one line.
3. *Step.* A gradient step goes straight toward the line, here half of the way.
4. *Next pair.* The next pair has its own line. Taking turns, the memory walks to where they cross.
5. *Right angle.* With keys at right angles, a step for one leaves the answer for the other alone.
6. *Takeaway.* Each step writes what was missing. Only keys that are similar feel the change.

Runs 42 seconds. The reader may set one value: "Choose the angle between the keys". Computed here: The memory has two numbers, and the keys, the wanted answers, the start and the rate of 0.5 are made up. Every step is computed with the interlude's recurrence, also for the angles from 10 to 90 degrees that the reader may choose.
Tests: `scripts/test_one_nudge_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the recurrence is derived in two lines,
and its geometry, a step toward a line, explains when one pair disturbs another.

## Question and placement

A memory of fixed size gets one pair after the other. How can it take in a new one and keep the old ones?

Placement: `attention-as-test-time-regression.html#one-nudge-excerpt`, after the paragraph on the matrix form of
the update, which ends with orthogonal keys.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/interludes/attention-as-test-time-regression.qmd` | `33124a557f32800352536c18251f6f44f6b459b9ef6e6678a04a29fb805c7b6a` |

No lecture file was consulted. The recurrence is the interlude's. The memory has two numbers, and the keys, the wanted answers, the start and the rate
of 0.5 are made up.

## What the picture carries

A plane of all memories. Every pair is a line of right answers, and the memory is a point that steps toward the lines in
turn. Two bars show its answers and the wanted ones.

## Teaching boundary

Gates and forgetting are left to the text. The notes speak of more keys than numbers, of whole vectors as answers and of
other rates.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
one line is dashed, keys and bars are named, and the answers are given as numbers.
