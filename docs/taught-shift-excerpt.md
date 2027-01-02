# Data augmentation: what moved copies teach

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* All training letters stand in the middle. Will the model know one moved by 2 pixels?
2. *Alone.* In the middle 99% are right. Moved ones are only guessed.
3. *Copies.* Add copies of the training letters, moved by up to 3 pixels, with the same names.
4. *Taught.* Now letters moved by up to 3 pixels are known as well.
5. *Beyond.* Moved by 4, a letter is lost as before. No copy ever showed this.
6. *Takeaway.* Copies teach the model which changes do not matter, and only those.

Runs 39 seconds. The reader may set one value: "Choose how far the copies move". Computed here: Four letters of 5 by 5 squares in a frame of 15 by 15, with noise from a fixed seed. The model answers with the nearest stored picture. All shares are counted over 240 noisy letters for each move from five pixels left to five pixels right, also for the copies up to 0 to 4 pixels that the reader may choose.
Tests: `scripts/test_taught_shift_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter describes augmentation in words and a
formula, and its effect is a change of one curve.

## Question and placement

More training pictures can be made by moving the old ones. What does a model learn from such copies?

Placement: `06-generalization-inductive-bias.html#taught-shift-excerpt`, after the paragraph on translation tolerance in the section on data
augmentation.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part1/06-generalization-inductive-bias.qmd` | `5635b27a2c5d5db01f2d4580f717fb2febe8328ac58b7c2786c6d6b0686a6b89` |

No lecture file was consulted. Four letters of 5 by 5 squares in a frame of 15 by 15, and noise from a fixed seed. The model answers with the nearest
stored picture. Each bar counts 240 noisy letters.

## What the picture carries

The stored letters with their moved copies, one noisy new letter with the answer of the model, and the share of right
answers for every move. A dashed line marks guessing among four.

## Teaching boundary

The exercise of the chapter measures the effect on the trained network, and its results are not anticipated. The notes say
that the copies cost a little in the middle and that a network may lose its skill more gradually.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
answers carry the words right and wrong, and the share is given as a number.
