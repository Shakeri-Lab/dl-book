# The causal mask: each word looks back, never ahead

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Every word here must guess the next one. May it read the words that follow?
2. *Answers.* No. “the” must guess “river”, and half of what it reads is “river”.
3. *Mask.* So every weight on a later word is removed.
4. *Rescale.* What “the” has left, 50%, is scaled up to 100% again.
5. *Look back.* Every row works this way. “bank” can only read itself.
6. *Takeaway.* All positions can train at once, and none of them sees its answer.

*Redrawn December 31, 2026* after a review of all animations: fewer labels, the same calculation.

Runs 36 seconds. Computed here: The four rows of weights are made up. The rescaled rows (100%; 25% and 75%; 20%, 40% and 40%; the last row unchanged) are computed by dividing what is left by its sum.
Tests: `scripts/test_look_back_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 29, 2026 the author asked for the next set of animations. This scene was chosen because
the causal mask is what makes a Transformer a
language model, and Chapter 14 had no animation of it.

## Question and placement

In a model that guesses the next word, which words may a word read?

Placement: `14-self-attention-transformer.html#look-back-excerpt`, before the Plan → Code block that implements causal
multi-head attention.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/14-self-attention-transformer.qmd` | `403c25fb0b1c9481c998999b445a6cbea09f106700be60e89245ad2528a0b0c9` |

No lecture file was consulted. The sentence and the first row of weights are those of `both-axes`. All weights are made up, and
the other rows are chosen so that the rescaled weights are round.

## What the picture carries

One row is followed from step to step. “the” spends half of its reading on “river”, its own answer, until the mask
removes that part. Numbers stand only in the followed row; the rest of the table is shades. The answers stand one cell
to the right of the diagonal.

## Teaching boundary

The chapter sets scores to minus infinity before softmax; the picture removes weights and rescales, which the
chapter shows to be the same. Heads, positions and the padding mask are left to other scenes.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
removed cells are crossed out, and answers carry a frame and the word "answer".
