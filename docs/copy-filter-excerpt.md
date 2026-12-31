# Learning a kernel: nine numbers find the hidden filter

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A hidden filter turned this picture into a map. Can we learn its nine numbers?
2. *Guess.* Start with nine random numbers. Our map looks nothing like the target.
3. *Compare.* The difference between the two maps tells each number which way to move.
4. *Repeat.* Take many small steps. Our map comes closer to the target, and so do the numbers.
5. *Uncover.* After 1,000 steps every number is within 0.02 of the hidden one.
6. *Takeaway.* A filter need not be designed by hand. Examples of its work can teach it.

Runs 44 seconds. The reader may set one value: "Choose the number of steps". Computed here: The hidden filter is the chapter's. Here it is learned from one picture, the handbag of Appendix A at half size, with a rate of 0.25 and 1,000 steps from nine made-up starting numbers. All steps are computed when the panel opens. The chapter's own run uses 256 garments and 600 steps.
Tests: `scripts/test_copy_filter_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 31, 2026 the author asked for the next set of animations. This scene was chosen because
the figure shows the start and the end of
the learning, and this scene shows the way between them.

## Question and placement

The edge detector of the last chapter was designed by hand. Could a network have found it by itself?

Placement: `08-cnn.html#copy-filter-excerpt`, after `fig-learned-kernel`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part2/08-cnn.qmd` | `05a52c69fcd1d3b72f1b74e6e871f34602bab4a2d6d391119b32f27550f61bc7` |

No lecture file was consulted. The hidden filter and the loss are the chapter's. The chapter learns from 256 garments with a rate of 0.5 in 600 steps.
This scene learns from one handbag of 14 by 14 pixels with a rate of 0.25 in 1,000 steps, so that every step can be
computed in the browser.

## What the picture carries

One picture goes through two filters. The upper one is covered and gives the target map. The lower one starts with random
numbers and learns, while its map comes closer to the target.

## Teaching boundary

Channels and later layers are left to the text. The notes say that inside a network no target map is given.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the filters show their numbers, and the difference of the maps is printed.
