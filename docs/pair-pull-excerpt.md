# Contrastive training: given pairs meet, all others move apart

<!-- current-version:start -->
## Current version, December 29, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Pictures and captions become points on one circle. How can matching ones meet?
2. *Compare.* Compare picture A with every caption. A wrong one, c, is the closest.
3. *Pull and push.* Training pulls A and its own caption a together, and pushes c away.
4. *Train.* Repeat this for all three pairs. The matching ones meet.
5. *Mixed-up pairs.* Start again with the pairs mixed up. Now the wrong ones meet.
6. *Takeaway.* What we pair is what we teach. Training never checks the meaning.

Runs 41 seconds. Computed here: The six starting angles, temperature 0.3, rate 0.2 and 120 steps are made up. Every position is computed by gradient steps on the chapter's symmetric loss in two dimensions, once with the right pairs (1 of 3 pictures nearest its own caption becomes 3 of 3) and once with the pairs A-b, B-c, C-a (0 of 3).
Tests: `scripts/test_pair_pull_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 29, 2026 the author asked for the next set of animations. This scene was proposed to
the author on December 27 because the multimodal chapter had no
animation.

## Question and placement

Two encoders turn pictures and captions into points. What makes a picture end up next to its own caption? The
chapter's closing line, "what we pair is what we teach", is the takeaway.

Placement: `20-multimodal.html#pair-pull-excerpt`, before "Make the pair relation learnable", after the symmetric
loss and its code and before the paired-versus-shuffled study.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/20-multimodal.qmd` | `e9cbc142fd9858e45c835e3bf91cb04732b19b42053d2598f8b6f8820549f278` |

No lecture file was consulted. The loss is the chapter's symmetric batch contrastive loss. The starting angles, the
temperature, the rate and the number of steps are made up for a two-dimensional example.

## What the picture carries

Unit vectors in two dimensions are points on a circle, so closeness is the angle between two marks. Picture A is
first nearest to a wrong caption. The arrows of step 3 follow the first gradient steps. The second run starts from
the same points with the pairs A-b, B-c and C-a, which mirrors the shuffled control of the study that follows.

## Teaching boundary

The points move directly; in a real model training moves the encoders' weights. The scene claims nothing about
retrieval on unseen pairs, which is what the study measures. The check question carries the chapter's warning about
false negatives.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
pictures are squares with capital letters and captions are circles with small letters.
