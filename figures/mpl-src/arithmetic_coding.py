"""Draw figures/generated/arithmetic_coding.svg for the pretraining chapter.

The bars show next-character probabilities from one recorded training run of the
self-attention chapter's causal Transformer, after the prompts "The ", "The g" and
"The gr". Each entry is (left edge, right edge, label) on the unit interval; characters
too unlikely to draw one by one are left as grey gaps.

Run from anywhere with matplotlib installed:  python figures/mpl-src/arithmetic_coding.py
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

INK, GREY, KEEP = "#232D4B", "#5B6472", "#F6C49A"
OUT = Path(__file__).resolve().parents[1] / "generated" / "arithmetic_coding.svg"
plt.rcParams.update({"mathtext.fontset": "cm", "svg.hashsalt": "arithmetic-coding"})

BARS = [
    ("The␣", "g", [
        (0.0030, 0.0288, "$"), (0.0318, 0.0530, "*"), (0.0680, 0.0814, ""),
        (0.0860, 0.0940, ""), (0.0940, 0.1124, ""), (0.1237, 0.1340, ""),
        (0.1410, 0.1767, "a"), (0.1767, 0.2175, "b"), (0.2175, 0.2967, "c"),
        (0.2967, 0.3236, "d"), (0.3236, 0.3324, ""), (0.3324, 0.3575, "f"),
        (0.3575, 0.4017, "g"), (0.4017, 0.4131, ""), (0.4131, 0.4433, "i"),
        (0.4445, 0.4666, "k"), (0.4666, 0.5830, "l"), (0.5830, 0.6287, "m"),
        (0.6287, 0.6792, "n"), (0.6792, 0.6978, "o"), (0.6978, 0.7028, ""),
        (0.7045, 0.7594, "r"), (0.7594, 0.8813, "s"), (0.8813, 0.9378, "t"),
        (0.9378, 0.9511, ""), (0.9511, 0.9756, "v"), (0.9756, 0.9884, ""),
        (0.9934, 0.9990, ""),
    ]),
    ("The␣g", "r", [
        (0.0000, 0.3001, "a"), (0.3003, 0.4134, "e"), (0.4146, 0.4382, "i"),
        (0.4382, 0.4917, "l"), (0.4923, 0.5205, "o"), (0.5206, 0.9725, "r"),
        (0.9726, 0.9998, "u"),
    ]),
    ("The␣gr", "a", [
        (0.0000, 0.8471, "a"), (0.8471, 0.8970, "e"), (0.8979, 0.9175, "i"),
        (0.9176, 0.9742, "o"), (0.9748, 0.9999, "u"),
    ]),
]
LOW, HIGH, CODE = 0.3809, 0.3962, 0b011001 / 64
assert LOW < CODE < HIGH

fig, ax = plt.subplots(figsize=(8.6, 3.5))
ax.set_xlim(-0.115, 1.015)
ax.set_ylim(-1.32, 5.15)
ax.axis("off")
HEIGHT, GAP = 0.86, 1.75
tops = [4.6 - i * GAP for i in range(3)]
kept_edges = []

for (prompt, kept, pieces), top in zip(BARS, tops):
    ax.add_patch(Rectangle((0, top - HEIGHT), 1, HEIGHT, facecolor="#E4E6EA", edgecolor=INK, lw=0.9))
    for left, right, label in pieces:
        hit = label == kept
        ax.add_patch(Rectangle((left, top - HEIGHT), right - left, HEIGHT,
                               facecolor=KEEP if hit else "white", edgecolor=INK if hit else GREY,
                               lw=1.6 if hit else 0.7, zorder=3 if hit else 2))
        if label:
            ax.text((left + right) / 2, top - HEIGHT / 2, label, ha="center", va="center",
                    family="DejaVu Sans Mono", fontsize=9.5, color=INK, zorder=4)
        if hit:
            kept_edges.append((left, right))
    ax.text(-0.012, top - HEIGHT / 2, prompt, ha="right", va="center",
            family="DejaVu Sans Mono", fontsize=10, color=INK)

for (left, right), top, below in zip(kept_edges, tops, tops[1:]):
    for start, end in ((left, 0.0), (right, 1.0)):
        ax.plot([start, end], [top - HEIGHT, below], color=GREY, lw=0.8, ls=(0, (3, 2)))

ax.text(0, 4.72, "0", ha="center", va="bottom", fontsize=9.5, color=GREY)
ax.text(1, 4.72, "1", ha="center", va="bottom", fontsize=9.5, color=GREY)

# After "gra", the bar's kept piece is the interval [low, low + width); the last five
# characters shrink it to [LOW, HIGH).
low, width = 0.0, 1.0
for left, right in kept_edges[:2]:
    low, width = low + width * left, width * (right - left)
at = lambda value: (value - low) / width
y = tops[-1] - HEIGHT - 0.42
ax.plot([at(LOW), at(HIGH)], [y, y], color=INK, lw=2)
for value in (LOW, HIGH):
    ax.plot([at(value)] * 2, [y - 0.16, y + 0.16], color=INK, lw=2)
ax.plot(at(CODE), y, "o", ms=7, mfc="white", mec=INK, mew=1.6)
ax.text(at(LOW), y - 0.32, f"{LOW:.4f}", ha="center", va="top", fontsize=10, color=INK)
ax.text(at(HIGH), y - 0.32, f"{HIGH:.4f}", ha="center", va="top", fontsize=10, color=INK)
ax.text(at(CODE), y - 0.32, r"$0.011001_2 = 0.390625$", ha="center", va="top", fontsize=10, color=INK)
ax.text(at(HIGH) + 0.02, y, "after dient", ha="left", va="center", fontsize=9.5, color=GREY)

fig.subplots_adjust(0.005, 0.005, 0.995, 0.995)
fig.savefig(OUT, facecolor="white", metadata={"Date": None, "Creator": None})
