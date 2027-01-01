# Padding: reading on after the text has ended

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A short text is filled up with zeros. Can the zeros change what was read?
2. *Read.* The cell reads five characters. Its last state is the summary for the decoder.
3. *Padding.* A zero is still a step. The cell updates its state, and the summary drifts away.
4. *More.* In a batch with longer texts, the same text gets more zeros and another summary.
5. *Mask.* A mask marks the text with 1. Where it is 0, the old state is kept.
6. *Takeaway.* Padding is read like text, unless a mask tells the cell to stop.

Runs 40 seconds. The reader may set one value: "Choose the number of zeros". Computed here: A plain recurrent cell with three numbers in its state stands in for the LSTM. The characters' numbers and the 21 weights are made up, and every state is computed with the recurrence and the masked update, also for the 0 to 6 zeros that the reader may choose.
Tests: `scripts/test_quiet_tail_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter measures the drift and proves that
packing stops it, and the scene shows the state itself while it drifts.

## Question and placement

Texts in a batch are filled up with zeros to the same length. Zeros mean nothing, so why can they do harm?

Placement: `11-encoder-decoder.html#quiet-tail-excerpt`, after the paragraph on packing and the masked
update.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part3/11-encoder-decoder.qmd` | `c14f508f89e6f9efad7089923535b3041cfd376be4d177caa6d59ea6831e9105` |

No lecture file was consulted. A plain recurrent cell with three numbers in its state stands in for the chapter's LSTM. Its 21 weights and the numbers
of the characters are made up. The masked update is the chapter's.

## What the picture carries

Characters and zeros in one row, and under each of them the state after this step. The outline of the summary follows
into the padding, and the distance is given as a number. Below, the same steps with a mask of 1 and 0.

## Teaching boundary

The loss mask and the second state of an LSTM are named in the notes.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the outline is dashed and named, and the distances are given as numbers.
