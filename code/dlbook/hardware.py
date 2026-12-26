"""Evaluation and timing on an accelerator, importable.

An accelerator works asynchronously: the CPU queues an operation and continues. The
evaluation below therefore reads its result once, and the timer waits for the
device before each reading of the clock.
"""
import statistics
import time
from collections.abc import Callable, Iterable

import torch
import torch.nn.functional as F
from torch import nn


# [1]
@torch.no_grad()
def mean_loss(
    net: nn.Module,
    loader: Iterable[tuple[torch.Tensor, torch.Tensor]],
    device: torch.device,
) -> float:
    """Mean cross-entropy over a loader, with one transfer to the CPU."""
    net.eval()
    total, n_examples = torch.zeros((), device=device), 0
    # [2]
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        total += F.cross_entropy(net(x), y, reduction="sum")
        n_examples += len(y)
    # [3]
    return total.item() / n_examples


# [4]
def median_seconds(
    step: Callable[[], object],
    synchronize: Callable[[], None],
    repeats: int = 20,
) -> float:
    """Median time of one call to `step`, after one discarded call."""
    step()
    times = []
    # [5]
    for _ in range(repeats):
        synchronize()
        start = time.perf_counter()
        step()
        synchronize()
        times.append(time.perf_counter() - start)
    return statistics.median(times)
