# In-context learning: examples that rule out tasks

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Four groups have labels 1 to 4 in a secret order. How many examples reveal all?
2. *None.* Without examples 24 orders are possible. Every label has a chance of 25%.
3. *One.* “C is 4” leaves 6 orders. For the other groups label 4 is ruled out.
4. *Two.* “A is 3” leaves 2. Group B now has two labels to choose from.
5. *Three.* “D is 2” leaves one. Group B was never shown, and its label is known.
6. *Takeaway.* Examples in the prompt narrow down the task. The weights stay as they are.

Runs 41 seconds. The reader may set one value: "Choose the number of examples". Computed here: Four groups and four labels as in the episodes of the chapter, with one fixed secret order. All 24 orders are listed, and every share is counted from the orders that agree with the examples, also for the 0 to 4 examples that the reader may choose.
Tests: `scripts/test_last_label_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter derives the best possible accuracy in a
formula, and counting the orders that are left shows where it comes from.

## Question and placement

A model reads a few examples and solves a new task, though none of its weights change. What did the examples do?

Placement: `17-peft-quantization.html#last-label-excerpt`, after the paragraph on solving an unseen group by elimination.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/17-peft-quantization.qmd` | `8a58741cea9060954590d0f677253de4ea347588ca8b6f3801313c32b6f9ba10` |

No lecture file was consulted. Four groups and four labels as in the episodes of the chapter, with one fixed secret order.

## What the picture carries

The prompt with its examples, a table with the chance of each label for each group, and all 24 orders as tiles that fade when
an example rules them out.

## Teaching boundary

The results of the small Transformer follow in the chapter and are only pointed to. Nothing is claimed about natural language.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
all chances, the number of orders and the share of right answers are given as numbers.
