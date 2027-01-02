# U-Net: why the skips are there

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Mark the large object and leave out the stray dots. Is full size all we need?
2. *Small map.* On 4 × 4 the dots average out. The object is found, its outline is lost.
3. *Full size.* At full size the outline is sharp, but every stray dot is marked as well.
4. *Both.* The skip brings both together: a pixel counts if it is dark in a dark neighborhood.
5. *Takeaway.* The small map knows what is there. The skip knows exactly where.

Runs 35 seconds. The reader may set one value: "Choose the small map". Computed here: A made-up picture of 16 by 16 pixels with a dark object of 88 pixels and twelve stray dots. Nothing is trained. A cell of the small map marks the object if at least half of its pixels are dark, and the joint rule asks for a dark pixel in a cell that is at least 30 percent dark. All wrong pixels are counted, also for the small maps of 8, 4 and 2 cells per side that the reader may choose.
Tests: `scripts/test_side_door_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the interlude explains the skips in one paragraph and a
diagram of the network, and their effect is easiest to see on one picture.

## Question and placement

U-Net shrinks a picture and then enlarges it again. Why does it also send the picture around?

Placement: `making-pca-learnable.html#side-door-excerpt`, at the end of the section on U-Net.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/interludes/making-pca-learnable.qmd` | `b6c5f4f1d5b0217f098f16b659ab94797863d008d84a8d799dd4aa02c79824c8` |

No lecture file was consulted. A made-up picture of 16 by 16 pixels with one object of 88 pixels and twelve stray dots. Two fixed rules stand in for the
trained layers, and all wrong pixels are counted.

## What the picture carries

The picture on the left, its small map below, and the marked pixels on the right, placed like the letter U. Arrows show which
way is in use. Right, added and missed pixels have their own shades.

## Teaching boundary

Channels, training and the concatenation itself stay in the text. The notes say what the fixed rule stands for.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the number of wrong pixels is written next to the output, also for each way alone.
