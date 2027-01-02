# Length normalization: every token costs something

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A beam search has found three complete answers. Which one will it choose?
2. *Costs.* Every token costs something, because none is certain. The costs add up.
3. *Shortest.* The lowest sum wins: the shortest answer, although its tokens are the least certain.
4. *Divide.* Divide each sum by a power of the length. With 0.7 the full sentence wins.
5. *Too much.* With 1.5 the division goes too far, and the answer that repeats itself wins.
6. *Takeaway.* A raw score favors short answers. Dividing by a power of the length corrects this.

Runs 39 seconds. The reader may set one value: "Choose the power". Computed here: Three made-up answers with 2, 8 and 14 tokens and made-up chances. Sums, averages and normalized costs are computed from them, also for the powers from 0 to 1.5 that the reader may choose.
Tests: `scripts/test_length_tax_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter treats it in a callout, and the change of
the winner with the power is a movement.

## Question and placement

A translation program with beam search likes to stop too early. Where does this habit come from?

Placement: `11-encoder-decoder.html#length-tax-excerpt`, after the callout on length normalization.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part3/11-encoder-decoder.qmd` | `c14f508f89e6f9efad7089923535b3041cfd376be4d177caa6d59ea6831e9105` |

No lecture file was consulted. Three made-up answers with 2, 8 and 14 tokens and made-up chances, so that each of them wins for some power.

## What the picture carries

Each answer has a bar with one piece for every token, as long as minus the logarithm of its chance. Then all bars are
divided by a power of their length, and a frame marks the shortest one.

## Teaching boundary

The search itself has a scene of its own. The notes say that the power is chosen on validation data.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the winner has a frame and bold text, and all costs are given as numbers.
