# Attention alone: tokens that melt together

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* Each attention output is an average of tokens. What is left after six layers of averaging?
2. *One layer.* Every token moves to an average, so it ends up inside the shape that they span.
3. *Six layers.* Average the averages again and again, and all five tokens melt into one point.
4. *Shortcut.* Now add the average to the token in place of replacing it. The differences survive.
5. *Takeaway.* Attention mixes the tokens. The shortcut around it keeps them apart.

Runs 36 seconds. The reader may set one value: "Choose the number of layers". Computed here: Five made-up tokens in a plane. The attention weights are a softmax over 0.8 times the products of the tokens, scaled by their mean square, with no learned projections. All layers up to eight are computed, with the average in place of the token and with the average added to it.
Tests: `scripts/test_melting_tokens_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter describes the collapse in words, and it is a
movement of points.

## Question and placement

Every Transformer block has a shortcut around its attention. What would happen to the words without it?

Placement: `14-self-attention-transformer.html#melting-tokens-excerpt`, after the callout on what attention alone does to the tokens.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part4/14-self-attention-transformer.qmd` | `403c25fb0b1c9481c998999b445a6cbea09f106700be60e89245ad2528a0b0c9` |

No lecture file was consulted. Five made-up tokens in a plane. The attention has no learned projections; its weights are a softmax over 0.8 times the
products of the tokens, scaled by their mean square.

## What the picture carries

The five tokens as points in a frame that follows their middle, with a dashed circle for the spread of the start. A second
frame shows the same layers with a shortcut and zooms out as the tokens part.

## Teaching boundary

The conditions of the cited result stay in the chapter, and the notes point to them. Normalization and the feedforward
network are named in the notes only.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
tokens have words, both frames are named, and the spread is given as a number.
