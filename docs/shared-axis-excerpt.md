# Matrix products: the axis that is summed away

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A 3 × 4 table times a 4 × 2 table. What size comes out?
2. *One number.* Query 1 meets key 1: 4 products, added up, give one number.
3. *All.* Every query meets every key. That makes 3 × 2 = 6 numbers.
4. *Summed away.* The 4 features are in both tables. They are summed away and missing in the result.
5. *Swapped.* Swap the tables: rows of 2 meet columns of 3. Nothing fits, the product fails.
6. *Takeaway.* A matrix product sums away the shared axis and keeps the two others.

Runs 43 seconds. The reader may set one value: "Choose a number". Computed here: Two tables of small made-up numbers, 3 by 4 and 4 by 2. All six results are computed from them, and the reader may choose which one is taken apart.
Tests: `scripts/test_shared_axis_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the appendix states the rule for shapes, and the
placement of the two tables makes the rule visible.

## Question and placement

The shapes of a matrix product confuse almost everyone. Is there a picture that settles them?

Placement: `a2-tensors.html#shared-axis-excerpt`, after the paragraph that reads an einsum string as an audit of the
axes.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a2-tensors.qmd` | `4090c7c66605f29190c079246613b19e7530e0806ef60d0548c930a008958745` |

No lecture file was consulted. Two tables of small made-up whole numbers, 3 by 4 and 4 by 2, with axes named queries, features and keys.

## What the picture carries

The second table stands above the result and the first one beside it, so each number stands where its row and its column meet.
The products of the chosen number are listed next to it.

## Teaching boundary

Batch and head axes are named in the notes only.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
all axes are named on the tables, and the products and the shapes are written out.
