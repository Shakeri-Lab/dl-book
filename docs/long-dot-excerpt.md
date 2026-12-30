# Scaled dot product: long vectors make large scores

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* One query meets 16 random keys of 8 numbers. What changes with 512 numbers?
2. *Short.* The scores stay near 0. The best key takes 61%, the others share the rest.
3. *Long.* With 512 numbers the scores spread much wider. A typical one is 22.
4. *Softmax.* Softmax magnifies the gaps. One random key now takes nearly all the weight.
5. *Divide.* Divide every score by √512, about 23. The gaps are small again, and many keys count.
6. *Takeaway.* Long vectors give large scores by length alone. Dividing by √d removes this effect.

Runs 40 seconds. The reader may set one value: "Choose the length d". Computed here: One query and sixteen keys, drawn from a declared seed under the chapter's assumptions. A width uses the first coordinates of the same vectors. Scores, typical sizes and weights are computed; single draws scatter around the averages that the chapter prints.
Tests: `scripts/test_long_dot_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the division by the root of
the width is in every attention formula, and its reason is easy to miss.

## Question and placement

Longer queries and keys can hold more. Why does attention then divide their scores?

Placement: `13-attention.html#long-dot-excerpt`, after `fig-sqrt-d-audit`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/13-attention.qmd` | `75740943ea3ddc865323018ea3a10a938b071da9be59983ea54864bc40f5e626` |

No lecture file was consulted. The four widths, the sixteen keys and the standard normal coordinates are the chapter's. The
picture follows one query instead of 20,000, from a declared seed.

## What the picture carries

Sixteen scores spread along a line as the vectors grow longer, and the weights under them collapse onto one key. A
second panel on the same scale shows the divided scores and their weights.

## Teaching boundary

The derivation of the variance is left to the text. The notes say what is lost when one key holds all the weight, and
that trained scores also differ for better reasons than length.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the best key is also the tallest bar, and its share is printed.
