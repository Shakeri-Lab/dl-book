# Shape and strides: one row of memory, two tables

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Transpose a table of 12 numbers. How many of them move in memory?
2. *Strides.* In memory the table is one row. A step right jumps 1, a step down 4.
3. *Transpose.* The transpose only swaps the two jumps: right is now 4, down is 1. Nothing moves.
4. *Read.* Reading the new table line by line now jumps back and forth through memory.
5. *Copy.* A flat view needs steps of 1, so view refuses. reshape writes a new row.
6. *Takeaway.* Shape and strides are a way of reading. The numbers stay where they are.

Runs 43 seconds. The reader may set one value: "Walk through the table". Computed here: The table is one slice of the appendix's tensor, the axes of size 3 and 4 with the strides 4 and 1. All places in memory are computed as row times one stride plus column times the other, also for the places that the reader may choose.
Tests: `scripts/test_one_shelf_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 31, 2026 the author asked for the next set of animations. This scene was chosen because
the difference between view, reshape and
transpose is a common source of errors, and Appendix B had one animation.

## Question and placement

Two tensors can share the same memory and still look different. What does a transpose really change?

Placement: `a2-tensors.html#one-shelf-excerpt`, after the paragraph that explains why `view`
fails.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a2-tensors.qmd` | `4090c7c66605f29190c079246613b19e7530e0806ef60d0548c930a008958745` |

No lecture file was consulted. The table is one slice of the appendix's tensor, the axes of size 3 and 4 with the strides 4 and 1. Each number is named
after its place.

## What the picture carries

Twelve numbers lie in one row of memory and never move. The table below them is transposed, and only the two jumps are
swapped. Arcs over the memory show the way of the reader, and a new row shows the copy.

## Teaching boundary

Slices, offsets and types are left to the text. The notes name the third axis, the shared memory and the stride of 0.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the two jumps are also given in words, and jumps back are dashed.
