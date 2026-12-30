# Truncated SVD: a picture from a few patterns

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A picture is a table of 784 numbers. Can a few simple patterns replace it?
2. *First.* A pattern is one column times one row. The strongest gives the bag its body.
3. *More.* The next ones add the handles and bend them into shape.
4. *Enough.* With 8 patterns the bag is almost complete. They hold 99% of the picture.
5. *Strengths.* The strengths fall quickly. The other 20 patterns share the last 1%.
6. *Takeaway.* The SVD sorts patterns by strength. The first few carry most of the picture.

Runs 39 seconds. The reader may set one value: "Choose the number of patterns". Computed here: The handbag is training image 279 (counted from 0) of the book's Fashion-MNIST file, stored with 16 gray levels. Its patterns and strengths are computed here. A share of the picture is the sum of the squared strengths kept, divided by the sum of all. Each pattern needs 28 + 28 numbers, with the strength multiplied into one of the two lists.
Tests: `scripts/test_few_patterns_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
low rank appears again in LoRA, PCA and
autoencoders, and a picture shows at a glance what is lost.

## Question and placement

Must every number of a table be stored, or do a few patterns do?

Placement: `a1-linear-algebra.html#few-patterns-excerpt`, after the paragraph that follows the output of
`fig-a1-svd`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a1-linear-algebra.qmd` | `d83eb62ab6d4aa001285484608b60df30223e24c1e878daac2cb8c7e3e131f57` |

No lecture file was consulted. The handbag is training image 279 of the book's Fashion-MNIST file, with 16 gray levels. The test
finds the strongest patterns by another method.

## What the picture carries

The original stands beside its copy from the strongest patterns. One pattern gives the body of the bag, the second its
handles, and the next two bend them. Bars show how quickly the strengths fall.

## Teaching boundary

Directions and rotations are shown in `svd-circle`. The notes say that a table of random numbers cannot be shortened.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
kept patterns are counted in words, and the share and the numbers needed are printed.
