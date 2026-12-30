# Scaling: one budget for the model and its text

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* One budget: a big model with little text, or a small one with much?
2. *Small model.* 4 billion weights can read 24 trillion tokens. The model is too small to use them.
3. *Big model.* 280 billion weights leave only 0.34 trillion tokens. The model has read too little.
4. *Between.* The two errors together are smallest near 32 billion weights and 3 trillion tokens.
5. *Flat.* The valley is flat: with 70 billion weights the error is only 0.007 higher.
6. *Takeaway.* A model and its text have to grow together. One of them alone wastes the budget.

Runs 41 seconds. The reader may set one value: "Choose the model". Computed here: Both errors, their sum, its minimum and the number of tokens are computed from the published constants at the chapter's budget, also for the model sizes from 4 to 500 billion that the reader may choose. The small model of 4 billion weights is an example.
Tests: `scripts/test_one_budget_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
Chapter 16 ends in the question how
to spend a budget, and its figure shows only the sum of two opposite effects.

## Question and placement

You can pay for one training run. Do you buy a bigger model or more text?

Placement: `16-vit-scaling.html#one-budget-excerpt`, after `fig-chinchilla-allocation`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/16-vit-scaling.qmd` | `53fbd3fe12d2b8d8b11bc442fb80521fde2746b1b73d8a7adb6bdb58ece18909` |

No lecture file was consulted. The constants of the fit, the budget and the two models of 280 and 70 billion weights are the
chapter's. The test finds the lowest point by a search and compares it with the printed one.

## What the picture carries

Two stacked areas show the two errors along one budget. Their upper edge is the sum, with a flat valley between a model
that is too small and one that has read too little.

## Teaching boundary

The derivation of the lowest point and the other two ways of fitting are left to the text; the notes give their range.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
both areas carry their names, and all three numbers are printed.
