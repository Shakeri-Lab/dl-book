# Temperature: picking the next word, timidly or boldly

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* “The cat sat on the …” Must a model always write its likeliest word?
2. *Sample.* Sampling picks words by their chances. Twenty tries give four different endings.
3. *Cold.* Cool it to temperature 0.3. The likeliest word takes 89%, and the endings repeat.
4. *Hot.* Heat it to 3. The chances move closer together, and all five endings appear.
5. *Order.* The order of the words never changes. Only the gaps between them do.
6. *Takeaway.* Temperature sets how boldly a model picks. What it has learned stays the same.

Runs 40 seconds. The reader may set one value: "Choose the temperature". Computed here: The five words and their chances at temperature 1 are made up. The chances at every other temperature follow from the chapter's formula. The twenty picks use twenty random numbers from a declared seed, the same ones at every temperature.
Tests: `scripts/test_word_dice_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
temperature is the setting that
readers meet in every chat model, and the chapter gives it as a formula.

## Question and placement

The same model can sound dull or wild. What is being turned?

Placement: `11-encoder-decoder.html#word-dice-excerpt`, before "The fixed-size state in the middle", at the end of the
part on sampling.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part3/11-encoder-decoder.qmd` | `c14f508f89e6f9efad7089923535b3041cfd376be4d177caa6d59ea6831e9105` |

No lecture file was consulted. The rule is the chapter's. The words, their chances and the random numbers are made up or declared.

## What the picture carries

Bars show the chances of five words, and twenty balls under them show what is picked. The same twenty random numbers are
used at every temperature, so a ball moves only because the chances move.

## Teaching boundary

Top-k and nucleus sampling are left to the text. The notes connect low temperatures with greedy decoding.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the chances are printed, and the picks are counted by position.
