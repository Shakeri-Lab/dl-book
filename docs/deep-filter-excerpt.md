# Channels: one filter reads two maps

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Two maps go in. How many maps does one filter write, one or two?
2. *Slices.* A filter has one slice for every input map. All slices look at one place.
3. *Sum.* Every slice gives a sum, and the sums are added. One number comes out: 0.44.
4. *Slide.* The filter walks over the image and writes one map. It is strongest at the corners.
5. *Second.* A second filter has two slices of its own and writes a second map.
6. *Takeaway.* Input maps set the depth of a filter. The number of filters sets the output maps.

Runs 41 seconds. The reader may set one value: "Walk over the maps". Computed here: The chapter's corner detector in small: a square of 6 by 6 in an image of 10 by 10, edge maps divided by 4, and slices of 3 by 3 in place of 5 by 5. The second filter, with plus one ninth and minus one ninth, is made up. All sums are computed for every place that the reader may choose.
Tests: `scripts/test_deep_filter_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
readers often expect one output map for every input
map, and the sum over the channels is easy to miss in the formula.

## Question and placement

The second layer of a network gets a whole stack of maps. What does a single filter do with them?

Placement: `08-cnn.html#deep-filter-excerpt`, after the paragraph below `fig-corner-detector`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part2/08-cnn.qmd` | `05a52c69fcd1d3b72f1b74e6e871f34602bab4a2d6d391119b32f27550f61bc7` |

No lecture file was consulted. The chapter's corner detector in small: a square of 6 by 6 in an image of 10 by 10, and slices of 3 by 3. The second filter
is made up.

## What the picture carries

Two edge maps, a filter with one slice for each of them, the two sums and their total, and the maps that two filters
write place after place.

## Teaching boundary

Strides, padding and the count of weights for whole layers are left to the text; the notes count the weights of a filter.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
maps and slices are named, and both sums and their total are given as numbers.
