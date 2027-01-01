# Prediction is compression: a word becomes a number

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A model guesses the word gradient letter by letter. How many bits store the word?
2. *Piece.* Every possible letter owns a piece of the bar. The g keeps 4.4% of it.
3. *Again.* Stretch the piece and split it again. Expected letters keep large pieces.
4. *Word.* After all letters a piece of width 0.0153 is left. It stands for the word.
5. *Halve.* Six halvings lead to a number inside the piece. Their turns, 011001, are the file.
6. *Takeaway.* Good guesses leave a wide piece, and a wide piece needs few bits.

Runs 41 seconds. The reader may set one value: "Choose the number of letters". Computed here: The chances, the places of the first three letters and the final piece are those of the chapter's figure. Where d, i, e, n and t lie inside their bars is not recorded there, so their small offsets share what the final piece leaves.
Tests: `scripts/test_narrow_slice_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the figure shows three magnified bars at once,
and the stretching between them is a movement.

## Question and placement

A model that predicts text well can also store it in very little space. How do guesses turn into a file?

Placement: `15-bert-pretraining.html#narrow-slice-excerpt`, after the paragraph below the table of code
lengths.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/15-bert-pretraining.qmd` | `b253c89691472b3afe8bda3a08e648183f6e77e7b8d95dc11cda29f26f1659da` |

No lecture file was consulted. The chances, the places of the first three letters and the final piece are those of `figures/mpl-src/arithmetic_coding.py`
and of the chapter's table. The places of the last five letters inside their bars are not recorded; their small offsets
share what the final piece leaves.

## What the picture carries

The bar with the possible next letters is magnified again and again, and below it the same piece shrinks in the interval
from 0 to 1. Six halvings then lead to a number inside it, and their digits are the file.

## Teaching boundary

The entropy and the reverse link from codes to models are left to the text. The notes name the length of the word and the
sending of digits.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the kept letter is named, and chances, bits and digits are given as numbers.
