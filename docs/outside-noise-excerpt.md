# Reparameterization: draw the noise first

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A model picks z at random around μ with width σ. Can a gradient pass through?
2. *Blocked.* Move μ and draw again: every point lands somewhere new. Nothing can be traced.
3. *Noise first.* So draw ε first, from a fixed bell. Then compute z = μ + σε.
4. *Move μ.* Keep ε and move μ by 0.6. Every z moves by 0.6 too.
5. *Widen σ.* Keep ε and widen σ. Every z moves by its own ε times the change.
6. *Takeaway.* The randomness is now an input. From μ and σ to z there is only arithmetic.

Runs 38 seconds. The reader may set one value: "Choose the width σ". Computed here: All numbers are made up: six noise values, six more for the second draw, the mean 1.6 and the width 0.7, moved by 0.6 and widened by 0.5. Every z is computed as the mean plus the width times its noise value, also for a width between 0.2 and 1.4 that the reader chooses.
Tests: `scripts/test_outside_noise_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the step from a random draw to a path for gradients
is the hardest idea of the section on variational autoencoders.

## Question and placement

A model draws a random number. How can it learn where to draw it?

Placement: `19-generative.html#outside-noise-excerpt`, after the paragraph that follows the equation.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/19-generative.qmd` | `a88c8987bd4d7ce22cf924015bed5edff92f0d56c7af52cbfeb7df2881c138b5` |

No lecture file was consulted. All numbers are made up.

## What the picture carries

A fixed bell of noise stands above the bell of the model, and six lines join each noise value to its z. When the mean
moves, two arrows show equal moves; when the width grows, they show moves in proportion to the noise.

## Teaching boundary

One number stands for the vector z. No network and no loss are drawn, and the notes say that the draws stay random.
The KL term and the decoder are left to the text.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the marked point has a thicker line and carries its number, and moves are drawn as arrows.
