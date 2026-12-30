# Proxy pressure: a learned score, pushed too far

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* People compared short answers, and a score was fitted. Should we push for the highest score?
2. *Agree.* Where people compared answers, the score follows the true value closely.
3. *Push.* Push gently toward a high score. The answers grow a little longer, and better.
4. *Push hard.* Push harder. The score climbs to 2.0, but the true value falls to 0.5.
5. *Why.* Nobody compared long answers, so the score never learned that they get worse.
6. *Takeaway.* A score can be trusted where it was tested. Keep checking the true goal.

Runs 40 seconds. The reader may set one value: "Choose the pressure". Computed here: Pressure is one divided by the chapter's beta, so 2 and 8 are its beta 0.5 and 0.125. The learned weights are the printed means of the five narrow fits, and the policy is computed exactly from them at every pressure. The chapter averages the results of five fits instead, which changes them by less than 0.01.
Tests: `scripts/test_proxy_pull_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
optimizing a proxy beyond the
region where it was tested is the main warning of Chapter 18, and it needs movement to be seen.

## Question and placement

A model is rewarded for a high score. Does it get better?

Placement: `18-alignment.html#proxy-pull-excerpt`, after `fig-proxy-pressure`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/18-alignment.qmd` | `264b1e07fd72f83bf28792f811ae3dd4620785d3fc3633bac6132f79136d6cc6` |

No lecture file was consulted. The designed weights, the evidence, the candidate lengths and the reference are the chapter's, and
the learned weights are its printed means. The test compares the exact policy with the four printed rows.

## What the picture carries

Both curves and the answers of the model share the axis of length. The hill of answers moves as the pressure grows. The
true curve is drawn beyond the compared region only when the answers go there.

## Teaching boundary

The repaired fit is left to the check question. No sampling and no optimizer are drawn. The notes repeat that the study is
designed and does not estimate how often this happens.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the learned score is dashed, both curves are named, and both means are printed.
