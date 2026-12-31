# One query, three keys: from agreement to shares

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* One query and three keys, four numbers each. Which key matches the query best?
2. *Compare.* Multiply column by column. Equal signs count for a match, opposite signs against it.
3. *Score.* Add up each row. Key 1 scores highest, 1.10.
4. *Share.* Divide by 2 and apply softmax. Every key gets a share of the whole.
5. *Read.* The output blends the three stored values in these shares.
6. *Takeaway.* Attention picks no single winner. The best match only gets the largest share.

*Redrawn December 31, 2026* after a review of all animations: fewer labels, the same calculation.

Runs 39 seconds. Computed here: The twelve products, the scores 1.10, -0.60 and 0.15 and the shares 49%, 21% and 30% are computed from the chapter's query and keys. The chapter gives this walk no values, so the three values appear only as colored blocks whose widths are the shares.
Tests: `scripts/test_key_match_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 29, 2026 the author asked for the next set of animations. This scene was proposed to
the author on December 27 because the chapter had one animation, on
padding, and none on its main idea: a query compared with several keys.

## Question and placement

A query is compared with three stored keys. Does attention pick the best match and ignore the others? The
chapter answers with a small multiplication; the picture shows where each score comes from.

Placement: `13-attention.html#key-match-excerpt`, before the Plan → Code block that runs the same numbers
(`scaled-dot-snapshot`).

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/13-attention.qmd` | `75740943ea3ddc865323018ea3a10a938b071da9be59983ea54864bc40f5e626` |

No lecture file was consulted. The query, the three keys, the scores (1.10, −0.60, 0.15) and the weights (0.488, 0.209,
0.303) are the chapter's. Every product, score and share is recomputed from the two declared sets of vectors.

## What the picture carries

The query stands above the keys so that the four columns line up. A cell turns green with a plus where the two
signs agree and red with a minus where they differ, and its strength follows the size of the product. Once the scores
are read, the comparison fades. Each key gets one share bar, and the three bars drop down and join into the output.

## Teaching boundary

One query with hand-picked numbers. Learned projections, the reason for √d_k and masks are left to the text and to
`mask-before-softmax`. The chapter gives this walk no values, so none are invented: they appear as colored blocks.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
signs are also written as plus and minus, and the blocks are labelled v₁, v₂ and v₃.
