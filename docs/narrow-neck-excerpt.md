# The bottleneck: squeeze before the costly window

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A layer turns 256 maps into 128, with 5 × 5 windows. Are fewer weights possible?
2. *Direct.* Every output map has a 5 × 5 slice for every input map: 819,200 weights.
3. *Squeeze.* First mix the maps down to 32, pixel by pixel. That costs only 8,192 weights.
4. *Window.* The costly windows now read 32 maps in place of 256: 102,400 weights.
5. *Sum.* Together 110,592, which is 86.5% less, with the same maps going in and coming out.
6. *Takeaway.* Squeeze the maps before the costly window. What passes the neck has to be enough.

Runs 40 seconds. The reader may set one value: "Choose the width of the neck". Computed here: Maps, window and neck are those of the chapter's Inception branch, without biases as there. All counts follow from them, also for the necks from 4 to 256 maps that the reader may choose.
Tests: `scripts/test_narrow_neck_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter gives the two counts in one callout, and
the reason for the difference is a shape.

## Question and placement

An extra layer makes a network cheaper. How can adding something save weights?

Placement: `09-modern-cnns-transfer.html#narrow-neck-excerpt`, after the callout on the Inception block.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part2/09-modern-cnns-transfer.qmd` | `ae8bc96549a5ec547173cc80fec0b71a6237d0e3f4ac8a351f5cbd99450c58c3` |

No lecture file was consulted. The branch of the chapter with 256 maps going in, 128 coming out, windows of 5 by 5 pixels and a neck of 32 maps, without
biases.

## What the picture carries

Two ways between the same stacks of maps, one direct and one through a neck. Stacks are as tall as their number of maps.
Bars on one scale show the weights.

## Teaching boundary

The price of the saving is named in the notes. The full block with its parallel branches is left to the text.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
every stack carries its number of maps, and both bars have their number of weights.
