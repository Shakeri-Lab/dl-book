# Classifier-free guidance: going on where the wish points

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Asked for one class, a model also draws points that look like others. What helps?
2. *Two guesses.* On the way it guesses twice where a point will end: with the wish and without.
3. *Difference.* The difference is what the wish adds. Guidance goes on in that direction.
4. *Guided.* With a strength of 2, every point ends with the wanted class.
5. *Too much.* Push harder, and the points crowd together beyond the real data.
6. *Takeaway.* Guidance buys a clear answer and pays with variety.

Runs 41 seconds. The reader may set one value: "Choose the strength". Computed here: Three made-up classes, each a normal distribution in the plane, so that both guesses of the model can be computed exactly. The noise schedule is the chapter's. Sixty points are drawn from fixed starting noise without new noise on the way, for every strength from 0 to 7 that the reader may choose.
Tests: `scripts/test_push_past_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter gives the formula in a box without a
picture, and the trade between a clear answer and variety is best seen.

## Question and placement

An image model is asked for a dog and draws something between dog and wolf. How can its wish count more?

Placement: `19-generative.html#push-past-excerpt`, before the section on evaluating a generator. The box with the
formula is narrower than a panel, so the panel follows the paragraphs after it.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/19-generative.qmd` | `a88c8987bd4d7ce22cf924015bed5edff92f0d56c7af52cbfeb7df2881c138b5` |

No lecture file was consulted. Three made-up classes, each a normal distribution in the plane, so that both guesses are exact. The noise schedule is the
chapter's. The points are cleaned without new noise on the way, always from the same start.

## What the picture carries

The points that a model draws for one class, which partly overlaps with two others. One noisy point shows the two guesses
and the way beyond them. Then all points are drawn again with more and more guidance.

## Teaching boundary

Training with and without the wish and the cost of two guesses are named in the notes.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the classes are named, the arrows have a legend, and both measures are given as numbers.
