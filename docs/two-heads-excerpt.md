# Multi-head attention: two heads read two words

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* “Chased” needs to know who chased whom. Is one set of weights enough?
2. *One head.* One head has one set of weights. It reads half of dog and half of cat.
3. *Swap.* Swap the two animals. The mixture is the same, so who chased whom is lost.
4. *Two heads.* Two heads have separate weights. One reads the animal before, the other the animal after.
5. *Swap back.* Swap them back. Now the two readings change places, and the sentences differ.
6. *Takeaway.* Each head reads its own word, and the results stay side by side.

Runs 39 seconds. Computed here: The sentence and all weights are made up: one head with half and half, two heads with all their weight on one word each. The readings are computed from the weights and the order of the words.
Tests: `scripts/test_two_heads_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
every Transformer has many
heads, and a picture of what one set of weights loses explains them quickly.

## Question and placement

A Transformer has many heads. What can two of them do that one cannot?

Placement: `14-self-attention-transformer.html#two-heads-excerpt`, at the end of the introduction of the section on multi-head
attention.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/14-self-attention-transformer.qmd` | `403c25fb0b1c9481c998999b445a6cbea09f106700be60e89245ad2528a0b0c9` |

No lecture file was consulted. The sentence and the weights are made up.

## What the picture carries

The arcs of the weights stay in place while the two animals change places. A row keeps the reading of each sentence, so
that the two readings can be compared: the same mixture with one head, two different pairs with two.

## Teaching boundary

Projections, the width of a head and the mask are left to the text. The notes say that real heads are seldom so pure and
that places keep a trace of the order.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the animals are named in every box, and the arcs differ by their dashes and labels.
