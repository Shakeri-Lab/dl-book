# Transfer: what a borrowed trunk is worth

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Ten labeled pictures per class. Learn everything anew, or borrow from a trained model?
2. *Anew.* Learning anew has to find all 60 weights. With ten pictures it reaches 86%.
3. *Borrow.* A borrowed trunk stays frozen, and only 6 weights are left to find: 90%.
4. *More labels.* With more labels the gap closes. From about 30 per class on, learning anew wins.
5. *Misfit.* A trunk trained on other things misses what matters here. More labels hardly help.
6. *Takeaway.* Borrow when labels are few and the trunk fits the task. Compare both to be sure.

Runs 42 seconds. The reader may set one value: "Choose the number of labels". Computed here: A toy, apart from the chapter's experiment: two classes as normal distributions with 60 numbers for each picture, or 6 borrowed features that keep 85 percent of the distance between the classes, or 37.5 percent for a trunk that does not fit. The accuracies are averages over 60 drawn samples, computed for every number of labels that the reader may choose.
Tests: `scripts/test_borrowed_eyes_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter's experiment finds no advantage for
transfer and gives three reasons. The scene shows when an advantage is to be expected and when not.

## Question and placement

Pretrained models are said to save labels. When is that true, and when is it not?

Placement: `09-modern-cnns-transfer.html#borrowed-eyes-excerpt`, after the discussion of the shoe experiment,
before the full task.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part2/09-modern-cnns-transfer.qmd` | `ae8bc96549a5ec547173cc80fec0b71a6237d0e3f4ac8a351f5cbd99450c58c3` |

No lecture file was consulted. A toy, apart from the chapter's experiment: two classes as normal distributions, sixty numbers for each picture or six
borrowed features. The classifier is the line between the two estimated means. All accuracies are averages over 60 draws.

## What the picture carries

Three ways to one classifier, with a dot for every weight that has to be learned and a lock on every frozen trunk. Beside
them stands the accuracy over the number of labeled pictures.

## Teaching boundary

Partial fine-tuning is named in the notes, which also say that the numbers belong to this toy.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the curves have different dashes, and every way has its name and its accuracy as a number.
