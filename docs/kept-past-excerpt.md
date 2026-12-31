# The key and value cache: compute each word once

<!-- current-version:start -->
## Current version, December 31, 2026

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* A model writes six words, one by one. How often does it compute the first one?
2. *No cache.* Without a cache it computes all earlier words again for each new one.
3. *Count.* Six words cost 21 computations. “The” alone is computed six times.
4. *Cache.* Earlier words never see later ones, so their results stay valid. Keep them.
5. *Price.* Each word is now computed once: 6 instead of 21. The price is memory.
6. *Takeaway.* Keep the past: a new word is computed once and looks back at the kept ones.

*Changed December 31, 2026* after a review of all animations: fewer labels, the same picture.

Runs 39 seconds. The reader may set one value: "Choose the length". Computed here: The sentence is made up. The counts are the numbers of colored cells: n(n + 1)/2 without a cache and n with one, also for the 2 to 40 words that the reader may choose.
Tests: `scripts/test_kept_past_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On December 30, 2026 the author asked for the next set of animations. This scene was chosen because
the cache is what makes long texts
affordable, and the bridge in the appendix describes it in formulas only.

## Question and placement

Every new word depends on all earlier ones. Must a model compute them all again?

Placement: `a3-precision-performance.html#kept-past-excerpt`, before "FlashAttention through the Roofline lens",
after the bridge on the cache.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/appendices/a3-precision-performance.qmd` | `1d6a291b192c3fe452edd19faa0a7e95d5b59b3b61b6d088ab5dc80298022cc2` |

No lecture file was consulted. The sentence is made up; the counts follow from its length.

## What the picture carries

One row per written word. Without a cache the whole triangle is computed; with one, only its edge. A word is
written out once, where it is new, and the cells below it are the same word again. The first column shows how often the
first word is computed.

## Teaching boundary

Layers, heads, bytes and grouped queries are left to the bridge. The notes say that a new word still looks at all kept
ones, and that the cache needs the causal mask.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
computed words are bold, kept ones are light, and both counts are printed.
