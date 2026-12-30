# Generative adversarial networks: a judge and a forger

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* One network forges samples, another judges them. How does the forger get better?
2. *Judge.* The judge learns to say “real” where real data are more common than forgeries.
3. *Forge.* The forger moves its samples to where the judge says “real”.
4. *Again.* The judge learns again, and the forger follows again, round after round.
5. *Equal.* When the forgeries look like the data, the judge can only say 50% everywhere.
6. *Risk.* The data may have two groups. A forger that covers only one is still often believed.
7. *Takeaway.* Two networks train each other: one learns to judge, the other to be believed.

Runs 47 seconds. The reader may set one value: "Move the forger". Computed here: The places and widths of the hills and the moves of the forger are made up. The judge is the chapter's best discriminator, computed exactly from the two hills at every place, also for the places from 1 to 7 that the reader may choose.
Tests: `scripts/test_two_players_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the section on adversarial networks
had no animation, and two networks that react to each other are hard to follow in formulas.

## Question and placement

A generator never sees a real picture. How can it learn to make convincing ones?

Placement: `19-generative.html#two-players-excerpt`, after the paragraph on the non-saturating loss and mode
collapse.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/19-generative.qmd` | `a88c8987bd4d7ce22cf924015bed5edff92f0d56c7af52cbfeb7df2881c138b5` |

No lecture file was consulted. The hills and the moves of the forger are made up. The judge is the chapter's best discriminator.

## What the picture carries

Two hills stand over one axis, the real data and the forgeries. Above them runs the verdict of the judge at every place.
The hill of the forger moves to where the verdict is higher, until the verdict is one half everywhere.

## Teaching boundary

The losses and the divergence are left to the text. The notes say that the judge here is always the best one, and that a
verdict of one half proves nothing for a trained judge.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the hill of the real data is dashed, and both hills are named.
