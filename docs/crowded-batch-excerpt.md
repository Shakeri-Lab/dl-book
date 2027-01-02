# False negatives: rivals that are right

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Each picture should match its own caption and no other. What if another one fits, too?
2. *Mates.* In a batch of 5 pairs the diagonal holds the mates. They are pulled together.
3. *Rivals.* All other 20 cells count as wrong and are pushed apart.
4. *False rivals.* But two of the pairs show a dog. Their cells fit and are pushed apart, too.
5. *Large batch.* A larger batch brings more rivals, and with them more false ones.
6. *Takeaway.* The loss knows only the mates it was given. A rival can still be right.

Runs 40 seconds. The reader may set one value: "Choose the size of the batch". Computed here: Five named pairs, two of them of a dog, and for larger batches one of a hundred things for each pair, drawn from a fixed seed. The rivals are counted in the drawn table, and the chance is computed for things that are all equally frequent, also for the 2 to 256 pairs that the reader may choose.
Tests: `scripts/test_crowded_batch_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter explains declared mates in words, and a table
of all pairs shows which cells are meant.

## Question and placement

Contrastive training calls every other caption in the batch wrong. Is that always true?

Placement: `20-multimodal.html#crowded-batch-excerpt`, after the paragraph on what counts as a negative.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/20-multimodal.qmd` | `e9cbc142fd9858e45c835e3bf91cb04732b19b42053d2598f8b6f8820549f278` |

No lecture file was consulted. Five named pairs, two of them of a dog. In larger batches each further pair shows one of a hundred things from a fixed seed.

## What the picture carries

A table with pictures in the rows and captions in the columns. Mates on the diagonal have a plus, rivals a minus, and the
rivals that would fit are red. The larger table has the same cells, only smaller.

## Teaching boundary

Real frequencies are uneven, which the notes say. Ways to treat known duplicates are named there as well.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
mates and rivals have signs, and the false rivals are counted in numbers.
