# Diffusion: noise in, noise out

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* The data has two clusters. Add a little noise 100 times. What is left of them?
2. *Add noise.* Every step shrinks the points a little and adds some noise.
3. *Noise.* After 100 steps only 7.5% of the signal is left. The clusters are gone.
4. *Go back.* Now start from new noise. A model guesses the noise, and each step removes a little.
5. *New data.* The new points end up in the same two clusters. They are new data.
6. *Takeaway.* Adding noise needs no learning. The way back is what the model learns.

Runs 41 seconds. Computed here: Twelve points are drawn from the chapter's two clusters with a declared random seed and follow its 100-step schedule; 7.5% of the signal is left. Twelve new points walk back with the chapter's reverse mean and posterior variance. The noise guess is the exact conditional mean, which this example has in closed form, in place of a trained network.
Tests: `scripts/test_noise_walk_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 29, 2026 the author asked for the next set of animations. This scene was chosen because
diffusion is the largest topic of Chapter 19, whose
one animation shows a score that stands still.

## Question and placement

A diffusion model first destroys its data with noise. How can that help it make new data?

Placement: `19-generative.html#noise-walk-excerpt`, before "From a scalar denoiser to structured data", after the
chapter's own one-dimensional study.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/19-generative.qmd` | `a88c8987bd4d7ce22cf924015bed5edff92f0d56c7af52cbfeb7df2881c138b5` |

No lecture file was consulted. The two clusters and the 100-step schedule are the chapter's. The random draws come from the
declared seed.

## What the picture carries

Time runs from left to right. Twelve points walk from two clusters into noise, colored by the cluster they came
from. Twelve new points walk back from noise. Sideways curves at both ends show the exact distribution of the points.

## Teaching boundary

No network is trained. The guess of the noise is the exact conditional mean, which exists in closed form here. The
way back adds new noise at every step and does not retrace an old path; the split into six and six is one draw.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the direction of time is also given by an arrow and by words.
