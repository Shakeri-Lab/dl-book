# The roofline: the chip waits, or the memory waits

<!-- current-version:start -->
## Current version, January 1, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* This chip can do 100 trillion operations a second. Does every program run that fast?
2. *Belt.* The numbers have to arrive first. Memory delivers 2 trillion bytes a second.
3. *Chip waits.* With 8 operations for every byte, only 16 trillion a second are possible. The chip waits.
4. *Reuse.* Use every byte more often, and the speed climbs along the slope.
5. *Memory waits.* From 50 operations per byte on, the chip is the limit. Now the memory waits.
6. *Takeaway.* The lower roof decides. Find out which one it is before making a program faster.

Runs 40 seconds. The reader may set one value: "Choose the operations per byte". Computed here: The machine and the program with 8 operations per byte are the appendix's. How busy chip and memory are follows from the same bound, also for the values from 0.25 to 1,000 that the reader may choose.
Tests: `scripts/test_two_roofs_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 1, 2027 the author asked for the next set of animations. This scene was chosen because
the plot of the appendix shows two lines
on logarithmic axes, and the scene connects them to what memory and chip do.

## Question and placement

A chip is sold by its operations per second. Why do so many programs reach only a small part of them?

Placement: `a3-precision-performance.html#two-roofs-excerpt`, after the code of `fig-a3-roofline`, before
the section on matrix multiplication.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a3-precision-performance.qmd` | `1d6a291b192c3fe452edd19faa0a7e95d5b59b3b61b6d088ab5dc80298022cc2` |

No lecture file was consulted. The invented machine with 100 TFLOP/s and 2 TB/s and the program with 8 operations per byte are the appendix's. The
program with 200 operations per byte is made up.

## What the picture carries

A belt carries bytes from the memory to the chip, and two bars show how busy each of them is. Beside them the program is
a point under two roofs. The bytes on the belt are a drawing; only their spacing carries a number.

## Teaching boundary

Other ceilings are left to the callouts of the appendix. The notes say that both roofs are only limits.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
both roofs are named, and the speed and both shares are given as numbers.
