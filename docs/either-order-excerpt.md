# Translation equivariance: shift and filter, in either order

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Shift a picture, then filter it. Or filter first, then shift. Do the results agree?
2. *First way.* First way: shift the shirt by 5 pixels, then slide the kernel over it.
3. *Second way.* Second way: slide the kernel over the shirt where it stands.
4. *Land.* Now shift this map by 5 pixels as well. It lands exactly on the first one.
5. *Border.* Only this strip can differ. The shift has filled it with zeros.
6. *Takeaway.* The kernel is the same everywhere, so when the picture moves, its map moves along.

Runs 45 seconds. The reader may set one value: "Choose the shift". Computed here: The shirt of 9 by 16 pixels and its gray wall are made up, so that the filled strip can be seen. The kernel is the chapter's vertical Sobel kernel and the shift its 5 pixels. Both ways are computed pixel by pixel, also for the shifts from 0 to 8 that the reader may choose.
Tests: `scripts/test_either_order_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 31, 2026 the author asked for the next set of animations. This scene was chosen because
this property is the reason for
convolution, and the chapter states it as a question of order that two paths can show.

## Question and placement

A filter has found the edges of a shirt. What happens to its answer when the shirt moves?

Placement: `07-filters-convolution.html#either-order-excerpt`, after the paragraph that explains the output of the
experiment.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part2/07-filters-convolution.qmd` | `bee7268db7bd56c82045c57f5ed136f5adfbb7ea919baa673316bb8bd4b49c67` |

No lecture file was consulted. The kernel, the shift of 5 pixels and the filling with zeros are the chapter's. The shirt and its gray wall are
made up; on a black wall the filled strip could not be seen.

## What the picture carries

Four pictures in a square: the picture and its map above, the shifted picture and its map below. The upper map drops down
with the same shift and lands on the lower one. A strip at the left border is set apart.

## Teaching boundary

Strides, pooling and whole networks are left to the text and the notes. The check question compares with a dense layer.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the two signs of the map lie on different sides of the shirt, and the strip is dashed.
