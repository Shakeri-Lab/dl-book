# Initialization: the size of the first weights

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A signal enters 40 layers of random weights. How large should these weights be?
2. *Too small.* With weights of size 0.05, each layer keeps 57% of the signal. Soon nothing is left.
3. *Too large.* With 0.12, each layer multiplies it by 1.36. It leaves the picture after four layers.
4. *Even.* With 0.088, each layer passes on as much as it gets.
5. *A little off.* Only 10% smaller, and 1% of the signal is left at the end.
6. *Takeaway.* Every layer repeats the same factor. Start with weights that make it 1.

Runs 39 seconds. The reader may set one value: "Choose the size of the weights". Computed here: The factor of a layer is the chapter's rule for width 256, and the size after k layers is its k-th power, starting from 1. The chapter's figure measures random draws, which scatter around this rule. The reader may choose weights from 0.05 to 0.12.
Tests: `scripts/test_even_signal_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the rule for the first
weights is a formula that students copy, and its reason shows only when a factor is repeated many times.

## Question and placement

A network starts with random weights. Does it matter how large they are?

Placement: `05-backpropagation.html#even-signal-excerpt`, after the paragraph that explains `fig-init`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/05-backpropagation.qmd` | `3ba98e894fbf17ec032b169d72de0adb490261b3f435c7aa09d199ee0e221a56` |

No lecture file was consulted. The two scales, the width of 256 and the forty layers are the chapter's. The figure measures random
draws; the picture follows the rule for the typical size.

## What the picture carries

A signal runs through forty layers as a row of bars around a middle line, on a plain scale. It fades, bursts out of the
frame or stays level. Ten percent off the right size is enough to lose it.

## Teaching boundary

Xavier initialization and the backward condition are left to the text. The notes name the gradients, normalization and
residual connections.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
bars that leave the frame also fill its whole height, and the factor is printed.
