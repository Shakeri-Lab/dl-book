# The recurrent loop: one cell reads word after word

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A sentence can have any length. How can one small network read it?
2. *Read.* It reads the first word and writes three numbers, its state.
3. *Loop.* Then the state goes back in with the next word. The weights stay the same.
4. *Unroll.* Draw the passes side by side: a chain of copies, one for every word.
5. *Remember.* Change the first word. Every later state changes, though less and less.
6. *Takeaway.* One set of weights reads any length, and the state carries the past along.

Runs 45 seconds. The reader may set one value: "Choose the number of words". Computed here: The words, their numbers and the 21 weights are made up. Every state is computed with the chapter's recurrence, for the sentence as it stands and for the sentence with another first word, and for the 1 to 8 words that the reader may choose.
Tests: `scripts/test_one_loop_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 31, 2026 the author asked for the next set of animations. This scene was chosen because
the chapter draws the loop and the chain
side by side, and the step from one drawing to the other is a movement.

## Question and placement

An ordinary network has a fixed number of inputs. How can a network read sentences of every length?

Placement: `10-sequences-rnn.html#one-loop-excerpt`, after `fig-unrolled-rnn`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part3/10-sequences-rnn.qmd` | `327273079671eef9ff908b80c19c822aba67f0ecabf4981c3023316ec1528d5f` |

No lecture file was consulted. The recurrence and the two drawings are the chapter's. The words, their numbers and the 21 weights are made up.

## What the picture carries

One cell reads the words, and its state travels around the loop with every new word. Then the passes slide apart into a
chain of copies. Another first word changes all states, and red bars show how much.

## Teaching boundary

Gradients through time and gates have their own figures and scenes. The notes say that the trace of the first word could
also grow with other weights.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the state is named, and the words and weights are counted in numbers.
