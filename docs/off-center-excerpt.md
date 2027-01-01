# Centering: the line that follows the mean

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* SVD looks for the strongest direction of these points. Which line will it find?
2. *Origin.* SVD measures from the origin. To it, every point is a long arrow.
3. *Line.* The best line points to the middle of the cloud. Across it, much is left over.
4. *Center.* Subtract the mean. The cloud slides to the origin, and the line turns.
5. *Direction.* Now the line runs along the cloud, and very little is left over.
6. *Takeaway.* Center first. Then the first direction shows how the points differ.

Runs 40 seconds. The reader may set one value: "Choose the distance of the cloud". Computed here: The appendix uses five points in one column. This scene uses twelve made-up points in a slanted cloud, so that the line turns gradually. Line, angle and the part left over are computed for every position of the cloud that the reader may choose.
Tests: `scripts/test_off_center_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the figure shows the two ends, and the turning of
the line between them shows what centering changes.

## Question and placement

PCA is often described as “subtract the mean, then take the SVD”. What goes wrong without the first half?

Placement: `a1-linear-algebra.html#off-center-excerpt`, at the end of the section on PCA, after its code.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a1-linear-algebra.qmd` | `d83eb62ab6d4aa001285484608b60df30223e24c1e878daac2cb8c7e3e131f57` |

No lecture file was consulted. The appendix uses five points in one column, for which the line jumps from one direction to the other. The scene uses
twelve made-up points in a slanted cloud, so that the line turns gradually.

## What the picture carries

A plane with the cloud and the line that SVD finds through the origin. Red lines show what one number for each point
leaves over. The cloud slides to the origin, and the line turns with it.

## Teaching boundary

More components and the scores are left to the text. The notes say that the mean comes from the training data.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the mean is a named cross, and angle and remainder are given as numbers.
