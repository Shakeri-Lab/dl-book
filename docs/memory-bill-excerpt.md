# The memory of fine-tuning: the whole bill

<!-- current-version:start -->
## Current version, January 2, 2027

One picture with named steps on `window.BookScene` (`interactives/shared/playback.js`; rules in
`docs/animation-authoring.md`, "Visual grammar").

1. *Predict.* LoRA trains only 0.2% of the weights. Does fine-tuning now need 0.2% of the memory?
2. *Full.* Full fine-tuning stores the weights, a gradient for each, and two running averages for Adam.
3. *LoRA.* With LoRA gradients and averages almost vanish. The frozen weights still have to be there.
4. *QLoRA.* QLoRA stores the frozen weights in 4 bits. Now that block shrinks as well.
5. *Long texts.* The values kept for the backward pass grow with the text, in all three ways.
6. *Takeaway.* Few trained weights save gradients and averages. Look at the whole bill before choosing.

Runs 40 seconds. The reader may set one value: "Choose the length of the text". Computed here: A made-up model with 7 billion weights, 32 layers of width 4,096 and 2 bytes for every number, LoRA of rank 16 on four tables in each layer, and ten stored numbers for every token, layer and unit of width. All blocks are computed from these numbers, also for the 500 to 8,000 tokens that the reader may choose.
Tests: `scripts/test_memory_bill_excerpt.cjs`.

<!-- current-version:end -->

**Status.** On January 2, 2027 the author asked for the next set of animations. This scene was chosen because
the chapter warns that trainable parameters are not
total memory, and a bill in gigabytes makes the warning concrete.

## Question and placement

LoRA trains a tiny part of a model. Why does it still not fit on a small graphics card?

Placement: `17-peft-quantization.html#memory-bill-excerpt`, after the warning and the paragraph below it, at the end of the
section on costs.

## Source and fixture

| Source | SHA-256 |
|---|---|
| `chapters/part5/17-peft-quantization.qmd` | `8a58741cea9060954590d0f677253de4ea347588ca8b6f3801313c32b6f9ba10` |

No lecture file was consulted. A made-up model with 7 billion weights, 32 layers of width 4,096 and LoRA of rank 16 on four tables in each layer. Ten
stored numbers for every token, layer and unit of width are a rough count, which the panel says.

## What the picture carries

One bar for each way of fine-tuning, made of weights, gradients, averages and activations. The LoRA bar is the full bar
without two of its blocks, and the QLoRA bar shrinks the first block as well.

## Teaching boundary

Recomputing activations and memory in use are named in the notes. Overheads of programs are left out.

With reduced motion, Back and Next show each finished step without moving. Colors never stand alone:
blocks have a legend and numbers, and every bar has its sum.
