# Depth as folding: each layer folds the line again

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Two units fold a line into two pieces. How many pieces after six such layers?
2. *Fold.* Stretch the line to twice its height, then fold the top half down. Two pieces.
3. *Again.* The next layer does the same to the folded line. Now there are four.
4. *Double.* Once more, and there are eight. Each layer doubles the number of pieces.
5. *Deep.* Six layers: 64 pieces from 12 units. One wide layer needs 63 units for that.
6. *Takeaway.* Each layer folds everything before it, so the pieces multiply with depth.

Runs 42 seconds. The reader may set one value: "Choose the number of layers". Computed here: The graph is the chapter's tent, composed with itself up to six times, or up to seven when the reader chooses. The numbers of pieces, of units and of units in one wide layer are computed from the number of layers. Stretching and folding are a drawing of the same calculation.
Tests: `scripts/test_fold_line_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 31, 2026 the author asked for the next set of animations. This scene was chosen because
the section on depth had
neither a figure nor an animation, and its sentence "each fold doubles the pieces" describes a movement.

## Question and placement

One hidden layer can already draw any bend. Why stack several layers?

Placement: `03-nonlinearity-mlp.html#fold-line-excerpt`, after the paragraph that folds a line
with two units.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/03-nonlinearity-mlp.qmd` | `2d03faa30b2e60fcdcc83116f229a9e1aa8bc9e99810725e5c9897f918a21360` |

No lecture file was consulted. The tent, the count of pieces and the count of units are the chapter's. The question asks for six layers, because
the difference between 12 and 63 units is then plain.

## What the picture carries

The graph of the output over the input. A layer stretches it to twice its height and folds the part above 1 down, which is
the tent applied to the output so far. The part folded last is orange.

## Teaching boundary

The weights are chosen by hand. The notes say that training need not find them and that more pieces do not make a better
model by themselves.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
pieces, units and layers are counted in numbers, and neighboring pieces differ in slope.
