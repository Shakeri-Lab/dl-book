# Rotary positions: places turn the arrows

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* “river” stands 3 places after “bank”. Should their score depend on where they stand?
2. *Turn.* Turn each arrow by its place: 20° for every step along the row.
3. *Score.* The score comes from the angle between the arrows: 40° gives 0.77.
4. *Move both.* Move both words on by 6. Both arrows turn alike, and the score stays the same.
5. *Move one.* Move only “river” on by 2. The angle grows, and the score falls to 0.17.
6. *Takeaway.* Places turn the arrows. The score feels only the distance between the words.

Runs 40 seconds. The reader may set one value: "Move both words". Computed here: The two arrows, their directions of 30 and 10 degrees and the speed of 20 degrees for each place are made up. The scores 0.77 and 0.17 are the dot products of the two turned arrows of length 1, computed also for the places that the reader may choose.
Tests: `scripts/test_same_turn_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 31, 2026 the author asked for the next set of animations. This scene was chosen because
the chapter gives this widely used method
in one short box of formulas, and a rotation is best seen turning.

## Question and placement

Attention compares a query with a key. How can the comparison learn how far apart their words are?

Placement: `14-self-attention-transformer.html#same-turn-excerpt`, after the box on rotating queries and
keys.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/14-self-attention-transformer.qmd` | `403c25fb0b1c9481c998999b445a6cbea09f106700be60e89245ad2528a0b0c9` |

No lecture file was consulted. The rule is the chapter's. The directions of the arrows and the speed of 20 degrees are made up, and the two words
are those of the chapter's sentence.

## What the picture carries

A row of places holds the two words, and a dial holds their two arrows. When both words move, both arrows turn and the
wedge between them travels along unchanged. When one word moves, the wedge opens.

## Teaching boundary

One pair of coordinates is shown. The notes say that a real query has many pairs with different speeds, and that a greater
distance does not always lower the score.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
both words are named above the row and in the list of turns.
