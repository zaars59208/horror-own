"""Cinematic sound effects, synthesised from scratch with NumPy.

No downloads and no licences to worry about: every effect is generated in the run. Drop your
own files with the same names into ``video/public/sfx-custom/`` to replace them.

  boom     deep "braam" hit for the intro logo and the end card
  impact   punchy sub hit when a big line slams in
  hit      soft, low thump for list reveals
  whoosh   dark air sweep between scenes
  riser    tension build into a hit
  swell    warm, shimmering major chord for quotes and the outro
  step0-5  rising pluck notes, one per step in a ``steps`` scene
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


def _sweep(freq: np.ndarray) -> np.ndarray:
    """Sine whose frequency follows ``freq`` (Hz per sample)."""
    return np.sin(2 * np.pi * np.cumsum(freq) / RATE)


def _norm(x: np.ndarray, peak: float) -> np.ndarray:
    m = np.abs(x).max()
    return x * (peak / m) if m > 0 else x


def fft_convolve(x: np.ndarray, ir: np.ndarray, block: int = 1 << 17) -> np.ndarray:
    """Linear convolution by overlap-add FFT (fast for long signals and long impulses)."""
    n = len(ir)
    size = 1
    while size < block + n - 1:
        size *= 2
    spec = np.fft.rfft(ir, size)
    out = np.zeros(len(x) + n - 1)
    for start in range(0, len(x), block):
        seg = x[start : start + block]
        y = np.fft.irfft(np.fft.rfft(seg, size) * spec, size)[: len(seg) + n - 1]
        out[start : start + len(y)] += y
    return out


def _space(x: np.ndarray, seconds: float = 1.2, mix: float = 0.35) -> np.ndarray:
    """Cheap hall: convolve with a decaying noise burst and keep the dry signal in front."""
    ir_t = _t(seconds)
    ir = _rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 5.5 / seconds)
    ir = _lowpass(ir, 4500)
    wet = fft_convolve(x, ir)[: len(x) + len(ir) // 2]
    wet = _norm(wet, np.abs(x).max())
    out = np.zeros(len(wet))
    out[: len(x)] += x
    return out + mix * wet


def boom() -> np.ndarray:
    t = _t(3.2)
    sub = _sweep(70 * np.exp(-t * 1.3) + 32) * np.exp(-t * 1.1)
    # "braam": a stack of detuned saw-ish tones, darkened and decaying
    brass = np.zeros_like(t)
    for f in (55.0, 55.4, 82.4, 110.0, 110.7):
        brass += sum(np.sin(2 * np.pi * f * k * t) / k ** 1.3 for k in range(1, 9))
    brass = _lowpass(brass, 300 + 1400 * np.exp(-t * 2.5)) * np.exp(-t * 0.9)
    click = _lowpass(_rng.standard_normal(len(t)), 2500) * np.exp(-t * 60)
    x = 1.0 * sub + 0.35 * _norm(brass, 1) + 0.5 * _norm(click, 1)
    x = _space(x * _env(len(t), 0.004, 1.2), 2.0, 0.25)
    return _norm(x, 0.9)


def impact() -> np.ndarray:
    t = _t(1.4)
    sub = _sweep(95 * np.exp(-t * 9) + 40) * np.exp(-t * 3.2)
    body = _lowpass(_rng.standard_normal(len(t)), 900) * np.exp(-t * 14)
    snap = _rng.standard_normal(len(t)) * np.exp(-t * 90)
    x = sub + 0.6 * _norm(body, 1) + 0.25 * snap
    x = _space(x * _env(len(t), 0.002, 0.4), 1.4, 0.3)
    return _norm(x, 0.9)


def hit() -> np.ndarray:
    t = _t(0.5)
    thump = _sweep(160 * np.exp(-t * 30) + 55) * np.exp(-t * 11)
    tap = _lowpass(_rng.standard_normal(len(t)), 3000) * np.exp(-t * 70)
    return _norm((thump + 0.35 * _norm(tap, 1)) * _env(len(t), 0.002, 0.15), 0.8)


def whoosh() -> np.ndarray:
    t = _t(0.7)
    noise = _rng.standard_normal(len(t))
    shape = np.sin(np.pi * t / t[-1])
    x = _lowpass(noise, 200 + 2600 * shape ** 2) - _lowpass(noise, 120)
    tone = _sweep(90 + 140 * shape) * 0.15
    return _norm((x / np.abs(x).max() + tone) * shape ** 1.6, 0.7)


def riser() -> np.ndarray:
    t = _t(1.0)
    ramp = t / t[-1]
    noise = _lowpass(_rng.standard_normal(len(t)), 300 + 7000 * ramp ** 2)
    tone = _sweep(110 + 440 * ramp ** 2.2) + 0.5 * _sweep(55 + 220 * ramp ** 2.2)
    x = 0.7 * _norm(noise, 1) + 0.35 * tone
    return _norm(x * ramp ** 2.4 * _env(len(t), 0.02, 0.02), 0.75)


def swell() -> np.ndarray:
    t = _t(3.0)
    x = np.zeros_like(t)
    # A major add9, spread wide: A2 E3 A3 C#4 E4 B4
    for f in (110.0, 164.81, 220.0, 277.18, 329.63, 493.88):
        for detune in (0.998, 1.002):
            x += sum(np.sin(2 * np.pi * f * detune * k * t + k) / k ** 2 for k in range(1, 5))
    shimmer = np.sin(2 * np.pi * 1760 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t)) * 0.05
    shape = np.minimum(1, t / 1.1) ** 2 * np.exp(-np.maximum(0, t - 1.1) * 1.6)
    x = _norm(x, 1) + shimmer
    return _norm(_space(x * shape, 1.5, 0.4), 0.6)


def _pluck(freq: float) -> np.ndarray:
    t = _t(1.2)
    x = sum(np.sin(2 * np.pi * freq * k * t) * np.exp(-t * (3 + 2.5 * k)) / k for k in range(1, 6))
    x = x + 0.4 * np.sin(2 * np.pi * freq / 2 * t) * np.exp(-t * 4)
    return _norm(_space(x * _env(len(t), 0.003, 0.2), 1.0, 0.3), 0.6)


# A minor pentatonic, climbing: each step sounds a little higher than the one before.
STEP_NOTES = (220.0, 261.63, 293.66, 329.63, 392.0, 440.0)

EFFECTS = {
    "boom": boom,
    "impact": impact,
    "hit": hit,
    "whoosh": whoosh,
    "riser": riser,
    "swell": swell,
    **{f"step{i}": (lambda f=f: _pluck(f)) for i, f in enumerate(STEP_NOTES)},
}


def generate_all(out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    custom = out_dir.parent.parent / "sfx-custom"
    paths = []
    for name, fn in EFFECTS.items():
        override = custom / f"{name}.wav"
        if override.exists():
            target = out_dir / f"{name}.wav"
            target.write_bytes(override.read_bytes())
            paths.append(target)
        else:
            paths.append(write_wav(out_dir / f"{name}.wav", fn().astype(np.float32)))
    return paths
