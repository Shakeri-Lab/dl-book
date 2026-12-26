"""Draw figures/generated/unet.svg, the U-Net schematic of the autoencoder interlude.

Run from anywhere with matplotlib installed:  python figures/mpl-src/unet.py
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

INK, GREY = "#232D4B", "#5B6472"
OUT = Path(__file__).resolve().parents[1] / "generated" / "unet.svg"
plt.rcParams.update({"mathtext.fontset": "cm", "svg.hashsalt": "unet"})

fig, ax = plt.subplots(figsize=(8.6, 4.3))
ax.set_xlim(0, 17.2)
ax.set_ylim(0, 8.6)
ax.axis("off")


def box(cx, cy, w, label, heavy=True, size=12.5):
    ax.add_patch(FancyBboxPatch(
        (cx - w / 2, cy - 0.5), w, 1.0, boxstyle="round,pad=0.0,rounding_size=0.12",
        facecolor="white", edgecolor=INK if heavy else GREY, linewidth=1.8 if heavy else 1.0))
    ax.text(cx, cy, label, ha="center", va="center", color=INK, fontsize=size)


def route(points, heavy=False):
    color, width = (INK, 2.2) if heavy else (GREY, 1.1)
    xs, ys = zip(*points[:-1])
    ax.plot(xs, ys, color=color, lw=width, solid_capstyle="butt", solid_joinstyle="miter")
    ax.annotate("", xy=points[-1], xytext=points[-2], arrowprops=dict(
        arrowstyle="-|>", color=color, lw=width, shrinkA=0, shrinkB=0,
        mutation_scale=13 if heavy else 11))


def note(x, y, text, ha="center", color=GREY, size=10.5):
    ax.text(x, y, text, ha=ha, va="center", color=color, fontsize=size)


TOP, MID, LOW = 6.5, 4.3, 2.1
box(0.95, TOP, 1.5, "image", heavy=False, size=11)
box(3.75, TOP, 2.1, r"$c\times H\times W$")
box(5.45, MID, 2.3, r"$2c\times\frac{H}{2}\times\frac{W}{2}$")
box(8.10, LOW, 2.3, r"$4c\times\frac{H}{4}\times\frac{W}{4}$")
box(10.75, MID, 2.3, r"$2c\times\frac{H}{2}\times\frac{W}{2}$")
box(12.95, TOP, 2.1, r"$c\times H\times W$")
box(15.85, TOP, 1.7, r"$1\times1$ conv", heavy=False, size=11)

route([(1.70, TOP), (2.70, TOP)])
route([(4.80, TOP), (11.90, TOP)], heavy=True)
route([(6.60, MID), (9.60, MID)], heavy=True)
route([(3.75, TOP - 0.5), (3.75, MID), (4.30, MID)])
route([(5.45, MID - 0.5), (5.45, LOW), (6.95, LOW)])
route([(9.25, LOW), (10.75, LOW), (10.75, MID - 0.5)])
route([(11.90, MID), (12.95, MID), (12.95, TOP - 0.5)])
route([(14.00, TOP), (15.00, TOP)])
route([(15.85, TOP + 0.5), (15.85, TOP + 1.15)])

note(8.35, TOP + 0.42, r"skip: copy and concatenate ($c+c$)", color=INK, size=11)
note(8.10, MID + 0.42, r"skip ($2c+2c$)", color=INK, size=11)
note(3.55, (TOP + MID) / 2 - 0.1, "max pool", ha="right")
note(5.25, (MID + LOW) / 2 - 0.1, "max pool", ha="right")
note(10.98, (MID + LOW) / 2 - 0.15, "upsample\n" r"$4c\rightarrow2c$", ha="left")
note(13.18, (TOP + MID) / 2 - 0.15, "upsample\n" r"$2c\rightarrow c$", ha="left")
note(15.85, TOP + 1.55, r"scores $K\times H\times W$", color=INK)
note(0.20, 0.55, r"Each heavy box applies two $3\times3$ convolutions with padding 1, each followed "
     "by batch normalization and a ReLU.\nIts label is the output shape.", ha="left", size=10)

fig.subplots_adjust(0.005, 0.005, 0.995, 0.995)
fig.savefig(OUT, facecolor="white", metadata={"Date": None, "Creator": None})
