# Zero-shot naming: the classes are sentences

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A picture and three descriptions. Can a model name the picture without new training?
2. *Nearest.* All are arrows on one circle. The nearest description wins: dog, with 80%.
3. *Missing.* But the picture shows a fox. 80% only means the best of these three.
4. *Add a sentence.* Write one more description. No weight changes, and the picture is now called a fox.
5. *Shares.* The dog fell from 80% to 31%, although neither its arrow nor the picture moved.
6. *Takeaway.* The classes are sentences. The answer is always one of those on the list.

Runs 40 seconds. The reader may set one value: "Turn the picture". Computed here: All angles are made up: dog 40, cat 100, truck 165 and fox 68 degrees, the picture at 62 degrees unless the reader turns it. The cosines are exact, and the shares are their softmax at temperature 0.1.
Tests: `scripts/test_name_it_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
Chapter 20 had one animation, on
training, and none on what the trained encoders are used for.

## Question and placement

How can a model name things that it was never trained to name?

Placement: `20-multimodal.html#name-it-excerpt`, before "Shortcuts enter through the pair definition", after the
trap on the candidate set.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/20-multimodal.qmd` | `e9cbc142fd9858e45c835e3bf91cb04732b19b42053d2598f8b6f8820549f278` |

No lecture file was consulted. The angles and the temperature of 0.1 are made up.

## What the picture carries

A picture and its descriptions are arrows on a half circle, and a list shows their shares. A missing description leads to
a confident wrong name; one more sentence repairs it and changes all shares.

## Teaching boundary

Training is left to `pair-pull`. The notes say that the encoders must have met the concept, and that the wording matters.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the chosen description is bold and has the thickest arrow, and all shares are printed.
