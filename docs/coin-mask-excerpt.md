# Dropout: silent units, and an average that stays

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Training silences every unit with a chance of 25%. How can the layer keep its strength?
2. *Coins.* Flip a coin for each unit. In this step unit 3 falls silent.
3. *Stretch.* The units that stay are stretched by 1 ÷ 0.75 to make up for it.
4. *Average.* Every step flips again. Over many steps each average settles on the full value.
5. *In use.* After training, no unit is silenced and none is stretched. The strength is the same.
6. *Takeaway.* Random units fall silent, and stretching the others keeps the average where it was.

Runs 42 seconds. The reader may set one value: "Choose the chance". Computed here: The four values and the chance of 25 percent are the chapter's. The coins come from a fixed seed, and the averages over up to 1,000 steps are computed from them, also for the chances from 0 to 50 percent that the reader may choose.
Tests: `scripts/test_coin_mask_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 31, 2026 the author asked for the next set of animations. This scene was chosen because
dropout has two parts, silencing and
stretching, and readers often remember only the first.

## Question and placement

Dropout switches off random units during training. Why does the network still work when all of them are back?

Placement: `04-training-loss-sgd.html#coin-mask-excerpt`, after the paragraph on evaluation, before
the code.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/04-training-loss-sgd.qmd` | `ac837e1586de9dba40e1510fd577b3d4d5f8fd8a6bcecbc9ce4705dc298838c4` |

No lecture file was consulted. The four values and the chance of 25 percent are those of the chapter's check. The chapter averages 20,000 draws; the
scene stops at 1,000. Its seed was chosen so that the first four steps silence four different units.

## What the picture carries

The same four bars twice. On the left one training step, with silent units and stretched ones. On the right the average
over all steps so far, which settles on the dashed outline of the full values. The first eight steps are shown one by
one; after that only the average runs on, so nothing flickers.

## Teaching boundary

The view of dropout as many small networks is given in the notes and in the text. The notes also say that the average of
each unit is kept, and that later layers may still differ.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
silent units are named, every bar has its number, and the full value is a dashed outline.
