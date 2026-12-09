"""Sound effects, synthesised from scratch with NumPy.

No downloads and no licences to worry about: every effect is generated in the GitHub Actions
run. Drop your own files with the same names into ``video/public/sfx-custom/`` to replace them.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np

from .audio import RATE, write_wav

_rng = np.random.default_rng(7)


def _t(seconds: float) -> np.ndarray:
    return np.arange(int(seconds * RATE)) / RATE


def _env(n: int, attack: float, release: float) -> np.ndarray:
    a = max(1, int(attack * RATE))
    r = max(1, int(release * RATE))
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    e[-r:] *= np.linspace(1, 0, r) ** 2
    return e


def _lowpass(x: np.ndarray, cutoff: np.ndarray | float) -> np.ndarray:
    """One-pole low-pass filter with an optionally time-varying cutoff (Hz)."""
    cutoff = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape)
    alpha = 1 - np.exp(-2 * np.pi * cutoff / RATE)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += alpha[i] * (x[i] - acc)
        y[i] = acc
    return y


def whoosh() -> np.ndarray:
    t = _t(0.55)
    noise = _rng.standard_normal(len(t))
    sweep = 300 + 5000 * np.sin(np.pi * t / t[-1]) ** 2
    x = _lowpass(noise, sweep) - _lowpass(noise, 150)
    return 0.5 * x / np.abs(x).max() * np.sin(np.pi * t / t[-1]) ** 1.5


def pop() -> np.ndarray:
    t = _t(0.12)
    freq = 900 * np.exp(-t * 18) + 380
    x = np.sin(2 * np.pi * np.cumsum(freq) / RATE)
    return 0.45 * x * _env(len(t), 0.002, 0.1)


def tick() -> np.ndarray:
    t = _t(0.05)
    x = np.sin(2 * np.pi * 2200 * t) + 0.4 * _rng.standard_normal(len(t))
    return 0.25 * x * np.exp(-t * 90)


def chime() -> np.ndarray:
    t = _t(1.8)
    x = np.zeros_like(t)
    for f, delay, amp in ((523.25, 0.0, 1.0), (659.25, 0.09, 0.8), (783.99, 0.18, 0.7), (1046.5, 0.27, 0.5)):
        tt = np.clip(t - delay, 0, None)
        x += amp * (t >= delay) * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 2.6)
    return 0.28 * x / np.abs(x).max() * _env(len(t), 0.005, 0.4)


def riser() -> np.ndarray:
    t = _t(1.1)
    noise = _lowpass(_rng.standard_normal(len(t)), 200 + 6000 * (t / t[-1]) ** 2)
    tone = np.sin(2 * np.pi * np.cumsum(220 + 440 * (t / t[-1]) ** 2) / RATE)
    x = 0.6 * noise / np.abs(noise).max() + 0.25 * tone
    return 0.35 * x * (t / t[-1]) ** 2 * _env(len(t), 0.01, 0.05)


EFFECTS = {"whoosh": whoosh, "pop": pop, "tick": tick, "chime": chime, "riser": riser}


def generate_all(out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    return [write_wav(out_dir / f"{name}.wav", fn().astype(np.float32)) for name, fn in EFFECTS.items()]
