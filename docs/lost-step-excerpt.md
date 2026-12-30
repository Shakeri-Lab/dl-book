# Rounding: a small step that disappears

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A weight of 1 takes three small steps down, 0.0001 each. Where does it end?
2. *Gaps.* In 16 bits only some numbers can be stored. Below 1, the next is 0.9995.
3. *One step.* The step ends closer to 1 than to the next number. Rounding returns it to 1.
4. *Three steps.* Three steps, and three times back to 1. The weight has not moved.
5. *32 bits.* In 32 bits the numbers lie close together. The same steps reach 0.9997.
6. *Takeaway.* A step smaller than half a gap is lost. Keep the weights in more bits.

Runs 39 seconds. The reader may set one value: "Choose the step". Computed here: The chapter takes one step of 0.0001 in FP16. The picture takes five, and the same five in 32 bits. Every result is rounded to the nearest stored number with ties to even, also for the steps from 0.0001 to 0.0005 that the reader may choose. Each step is subtracted exactly and only the result is rounded.
Tests: `scripts/test_lost_step_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the appendix on precision had
no animation, and an update that vanishes gives no error message.

## Question and placement

Training changes a weight by many small steps. Can all of them vanish?

Placement: `a3-precision-performance.html#lost-step-excerpt`, after the paragraph that explains the printed results.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a3-precision-performance.qmd` | `1d6a291b192c3fe452edd19faa0a7e95d5b59b3b61b6d088ab5dc80298022cc2` |

No lecture file was consulted. The weight and the step are the appendix's FP16 case. Three steps instead of one, and the same in
32 bits, are added here.

## What the picture carries

Two rulers show the numbers that can be stored. A solid hop leads to where the step ends, and a dashed one to where the
result is stored. The shaded part is everything that is stored as 1.

## Teaching boundary

Accumulation, cancellation and loss scaling are left to the text. The notes say that larger steps are rounded too and can
go too far.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the two kinds of hops differ by their dashes, and the results are printed.
