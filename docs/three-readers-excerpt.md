# BERT, GPT and T5: what each may read

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Three models guess the same word, “sank”. Which other words may each of them read?
2. *BERT.* BERT hides the word and reads on both sides: all 5 others.
3. *GPT.* GPT reads only what comes before: 3 words. The rest is still to come.
4. *T5.* T5 loses a whole piece. It reads the rest and writes the piece word by word.
5. *Graded.* GPT learns from all 6 guesses at once. The others are graded only on hidden words.
6. *Takeaway.* What a model may read fits its later use: understanding, continuing or rewriting text.

Runs 39 seconds. The reader may set one value: "Choose the word to guess". Computed here: One made-up sentence of six words, with one hidden word for BERT and a missing piece of two words for T5. What may be read follows from the table of the chapter, also for every other word that the reader may choose.
Tests: `scripts/test_three_readers_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter compares the three families in a table and as
matrices, and one shared sentence makes the difference concrete.

## Question and placement

BERT, GPT and T5 all learn by guessing words. What makes them so different?

Placement: `15-bert-pretraining.html#three-readers-excerpt`, after the figure with the three visibility matrices.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/15-bert-pretraining.qmd` | `b253c89691472b3afe8bda3a08e648183f6e77e7b8d95dc11cda29f26f1659da` |

No lecture file was consulted. One made-up sentence of six words. BERT hides one word, and T5 misses a piece of two words.

## What the picture carries

The sentence in three rows. Words that may be read are blue, words that T5 has already written are green, and the word to
guess is a blank. Lines below the words mark the guesses that are graded.

## Teaching boundary

The mixture of hidden, swapped and kept words has a scene of its own. Sentinel tokens stay in the text.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
every row is named and says how many words are read or graded.
