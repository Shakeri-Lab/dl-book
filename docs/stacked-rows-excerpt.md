# The attention matrix: one row for every query

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* One query gives one average of the points. How do we get a whole curve?
2. *One row.* The query at 2.4 weighs the five points. Write these weights as one row.
3. *All rows.* Now ask at nine places. Every query fills its own row, without looking at the others.
4. *Sums.* Each row adds up to 100%. A column does not: point 3 collects 216%.
5. *Values.* Each row averages the five values. The table times the values gives the whole curve.
6. *Takeaway.* An attention matrix holds one row of weights for every query.

Runs 44 seconds. The reader may set one value: "Choose the query". Computed here: Five made-up points and nine queries between 0.5 and 5.5. Weights follow the chapter's Gaussian rule with a width of 0.6, and sums and values are computed from them.
Tests: `scripts/test_stacked_rows_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter moves from one query to a matrix in one
formula, and the matrix is easier to read when it is filled row by row.

## Question and placement

Attention is written as one large table. Where do its rows and columns come from?

Placement: `12-kernel-regression.html#stacked-rows-excerpt`, after the paragraph that names the attention-weight matrix.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/12-kernel-regression.qmd` | `e6860defde01f4696ae1dc15bbdc32559329b1fea8ea580755daf297f30e8121` |

No lecture file was consulted. Five made-up points and nine queries between 0.5 and 5.5. The weights follow the Gaussian rule of the chapter with a width
of 0.6.

## What the picture carries

The measured points with one query and its weights as beams. Next to them the table, filled one row after the other, then
with the sums of rows and columns, then with the value of each row.

## Teaching boundary

Learned queries and keys belong to the next chapter. The notes name self-attention and repeat that weights are no measure
of certainty.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
points, queries and values are named, and the chosen row shows its weights as numbers.
