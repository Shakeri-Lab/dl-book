# Positional encoding: four hands mark every place

<!-- current-version:start -->
## Current version, December 30, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Attention reads all words at once. How can each place get its own mark?
2. *One hand.* Give each place a clock hand. Every step turns it by the same angle.
3. *Repeat.* After 44 steps the hand is almost back. Places 0 and 44 look alike.
4. *Slower hands.* Add three slower hands. They tell place 44 from place 0.
5. *Distance.* Move on by 3 places, and each hand turns by the same angle, from anywhere.
6. *Takeaway.* The hands together mark every place, and equal distances are equal turns.

Runs 40 seconds. The reader may set one value: "Choose a place". Computed here: The angles per step, 57, 5.7, 0.57 and 0.057 degrees, are 1, 0.1, 0.01 and 0.001 radians. Every hand is computed from the chapter's formula at places 0 to 47, and at any place from 0 to 99 that the reader chooses. The step of three places is an example.
Tests: `scripts/test_clock_hands_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the formula for the
position code is hard to read, and its picture is a set of hands that turn.

## Question and placement

How can a model tell the first word of a text from the forty-fourth?

Placement: `14-self-attention-transformer.html#clock-hands-excerpt`, after `fig-position-clocks`.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/14-self-attention-transformer.qmd` | `403c25fb0b1c9481c998999b445a6cbea09f106700be60e89245ad2528a0b0c9` |

No lecture file was consulted. The width of eight and place 44 are the chapter's. The shift of three places is an example.

## What the picture carries

One hand turns by the same angle at every step and is almost back after 44 steps. Three slower hands join it and tell
the two places apart. Then the hands move on by three places, once from place 5 and once from place 44, and the wedges
are the same.

## Teaching boundary

The sum with the token embedding, learned codes and rotary codes are left to the text. The notes say that a trained
model need not use the property of equal turns.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
the remembered hands are dashed, and every clock carries its angle in words.
