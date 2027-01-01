# The error p − y: surprising points teach, known ones rest

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Before training every point pulls equally on the line. Which ones will go on pulling?
2. *Error.* Every point pulls with its error, p − y. At first all are one half.
3. *Train.* Training turns the line, and the errors of most points melt away.
4. *Quiet.* Far from the line the model is sure and right. These points have let go.
5. *Loud.* The points near the line still pull. They decide where it goes from here.
6. *Takeaway.* The error p − y shares out the work: surprising points teach, known ones rest.

Runs 38 seconds. The reader may set one value: "Choose the number of steps". Computed here: Fourteen made-up points in two classes, and a logistic model that starts at zero and takes 60 steps of gradient descent with a rate of 0.5. Line, beliefs and errors are computed for every step with the chapter's gradient, also for the steps that the reader may choose.
Tests: `scripts/test_let_go_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter calls this gradient beautiful and
gives it one line, and training shows what it means for every single point.

## Question and placement

Every training point pulls on the model. Do all of them pull equally hard until the end?

Placement: `02-logistic-softmax.html#let-go-excerpt`, at the end of the section on the gradient, before the
multiclass case.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/02-logistic-softmax.qmd` | `119424f3869fb1f1cba21397bc3849860ab90df362bfe073abe1aca0393a8256` |

No lecture file was consulted. Fourteen made-up points in two classes. The model starts at zero and takes 60 steps of gradient descent with a rate of
0.5, by the gradient of the chapter.

## What the picture carries

Every point has a halo as large as its error, and beside the plane the same errors stand as bars. The line turns while
the halos shrink. Two dashed lines mark the band in which the model is unsure.

## Teaching boundary

The multiclass case and wrong labels are named in the notes.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the classes are circles and squares, and their bars point up and down.
