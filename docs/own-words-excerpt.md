# Teacher forcing: trained on the truth, used on its own words

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A model writes a date, character by character. What does it read after a mistake?
2. *In use.* In use, it reads back every character it has written. So far all is right.
3. *Mistake.* Then it writes 2 instead of 1, and reads this back as well.
4. *Go on.* The rest is built on the mistake. The day is wrong too: 12 instead of 22.
5. *Training.* In training, the same mistake is corrected at once: the next input is the true 1.
6. *Takeaway.* Trained on true text only, the model never practiced going on after its own mistakes.

Runs 37 seconds. Computed here: The date 1996-01-22 and the model's answer 1996-02-12 are one of the three errors recorded in the chapter's output. That the same first mistake happens during training is an assumption for the comparison.
Tests: `scripts/test_own_words_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 29, 2026 the author asked for the next set of animations. This scene was chosen because
teacher forcing and exposure bias are the center of Chapter 11, which had one animation, on search.

## Question and placement

A decoder is trained on true text. Is it prepared for its own mistakes?

Placement: `11-encoder-decoder.html#own-words-excerpt`, after the paragraph that ends the discussion of the recorded errors.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part3/11-encoder-decoder.qmd` | `c14f508f89e6f9efad7089923535b3041cfd376be4d177caa6d59ea6831e9105` |

No lecture file was consulted. The date and the model's answer are the second of the three errors in the chapter's stored
output. The test reads them from there.

## What the picture carries

The upper row is what the model wrote in use, with the true date above it. A hop under the row leads from each
written character to the next, because the model reads it back. The lower row is training on the same date: the
wrong guess is struck out, and the next input is the true character.

## Teaching boundary

One error proves no cause: the notes say that the first mistake need not have caused the second. That the same
mistake happens in training is assumed. In two of the three printed errors only the last character is wrong.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
wrong characters also have a thick frame, and the lanes are named.
