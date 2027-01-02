# Confidence far from the data: sure of a place it has never seen

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A model has learned three classes. How sure is it far away from all of them?
2. *At home.* Inside a class it is sure, >99%, and it has seen many such points.
3. *Between.* Between two classes it hesitates: 53%.
4. *Away.* Now walk away from all the data. The confidence climbs again.
5. *Far out.* At a distance of 10 the model is certain, about a place it has never seen.
6. *Takeaway.* Confidence grows with the distance from the border. It cannot tell familiar from strange.

Runs 39 seconds. The reader may set one value: "Choose the distance". Computed here: Thirty-six made-up points in three classes and a ReLU network with eight hidden units that was trained on them once. Its weights are stored with two decimals, and every score and confidence is computed from them, also for the distances from 0 to 10 that the reader may choose.
Tests: `scripts/test_far_and_sure_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter gives the argument for ReLU
networks in one paragraph without a picture.

## Question and placement

A model says “99% sure”. Does that mean that it knows such inputs well?

Placement: `06-generalization-inductive-bias.html#far-and-sure-excerpt`, after the further
discussion, before the sources.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/06-generalization-inductive-bias.qmd` | `5635b27a2c5d5db01f2d4580f717fb2febe8328ac58b7c2786c6d6b0686a6b89` |

No lecture file was consulted. Thirty-six made-up points and a ReLU network with eight hidden units. It was trained once, and its weights are stored in
the panel with two decimals. The way out was chosen so that it starts between two classes.

## What the picture carries

The plane is tinted by the answer of the network, and strong tints mean a high confidence. A point walks away from the
data while the view zooms out. Beside it stand the confidence and the three scores over the distance.

## Teaching boundary

Detection of strange inputs is named in the notes.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the classes have three shapes, and the confidence is given as a number.
