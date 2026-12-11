"""Storm sound design, synthesised from scratch with NumPy.

No downloads and no licences to worry about: every sound is generated in the run. Drop your own
files with the same names into ``video/public/sfx-custom/`` to replace them.

  rain       a 30 s seamless loop of heavy rain: hiss, patter on leaves and ground, a few fat
             drops close to the mic, and a slow swell. It loops under the whole video.
  thunder0-3 lightning strikes: a tearing crack right on the flash, then a long rolling rumble.
             Each one is different; the video uses one per flash.

Everything is filtered in the frequency domain (FFT), so the loop is seamless by construction
and a full storm takes a second or two to make.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np

from .audio import RATE, write_wav

RAIN_SECONDS = 30.0
THUNDER_VARIANTS = 4


def _shape(x: np.ndarray, gain_at) -> np.ndarray:
    """Filter ``x`` (circularly) by a magnitude response ``gain_at(freqs_hz)``."""
    spec = np.fft.rfft(x)
    freqs = np.fft.rfftfreq(len(x), 1 / RATE)
    return np.fft.irfft(spec * gain_at(freqs), n=len(x))


def _band(lo: float, hi: float, slope: float = 2.0):
    """Smooth band-pass response: rolls off by ``slope`` orders outside [lo, hi]."""
    def gain(f: np.ndarray) -> np.ndarray:
        f = np.maximum(f, 1.0)
        return 1 / (1 + (lo / f) ** (2 * slope)) / (1 + (f / hi) ** (2 * slope))
    return gain


def _norm(x: np.ndarray, peak: float) -> np.ndarray:
    m = np.abs(x).max()
    return (x / m * peak).astype(np.float32) if m > 0 else x.astype(np.float32)


def _circular_events(n: int, rate_per_s: float, rng: np.random.Generator, amp_spread: float) -> np.ndarray:
    """An impulse train of randomly timed, randomly loud events (Poisson), length ``n``."""
    count = rng.poisson(rate_per_s * n / RATE)
    train = np.zeros(n)
    at = rng.integers(0, n, count)
    np.add.at(train, at, rng.lognormal(0, amp_spread, count) * rng.choice([-1, 1], count))
    return train


def _circular_convolve(x: np.ndarray, kernel: np.ndarray) -> np.ndarray:
    k = np.zeros(len(x))
    k[: len(kernel)] = kernel
    return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(k), n=len(x))


def _drop_kernel(ms: float, lo: float, hi: float, rng: np.random.Generator) -> np.ndarray:
    m = int(ms / 1000 * RATE)
    t = np.arange(m) / RATE
    burst = rng.standard_normal(m) * np.exp(-t / (ms / 1000 / 5))
    return _shape(np.pad(burst, (0, 4096)), _band(lo, hi))[: m + 512]


def rain(seconds: float = RAIN_SECONDS, seed: int = 5) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(seconds * RATE)
    # Integer cycles over the loop, so the swell is seamless too.
    t = np.arange(n) / n
    swell = 0.82 + 0.12 * np.sin(2 * np.pi * 2 * t + 1.3) + 0.06 * np.sin(2 * np.pi * 5 * t)

    hiss = _shape(rng.standard_normal(n), lambda f: _band(500, 9000, 1.2)(f) / np.maximum(f, 200) ** 0.25)
    body = _shape(rng.standard_normal(n), _band(90, 700, 1.5))          # rain on the ground
    patter = _circular_convolve(_circular_events(n, 900, rng, 0.6), _drop_kernel(6, 1800, 7000, rng))
    leaves = _circular_convolve(_circular_events(n, 160, rng, 0.7), _drop_kernel(14, 700, 3200, rng))
    fat = _circular_convolve(_circular_events(n, 7, rng, 0.5), _drop_kernel(40, 250, 1800, rng))

    def lvl(x: np.ndarray, rms: float) -> np.ndarray:
        return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * rms

    mix = (lvl(hiss, 0.16) + lvl(body, 0.09) + lvl(patter, 0.07) + lvl(leaves, 0.06) + lvl(fat, 0.035)) * swell
    return _norm(mix, 0.9)


def thunder(seed: int, seconds: float = 8.0) -> np.ndarray:
    """A close strike: a sharp tearing crack on the flash, then a long, rolling rumble."""
    rng = np.random.default_rng(100 + seed)
    n = int(seconds * RATE)
    t = np.arange(n) / RATE

    # The crack: a few bright, tearing bursts in the first half second.
    crack = np.zeros(n)
    for k in range(rng.integers(3, 6)):
        at = 0.0 if k == 0 else rng.uniform(0.02, 0.45)
        tau = rng.uniform(0.04, 0.12) if k else 0.18
        env = np.where(t >= at, np.exp(-(t - at) / tau), 0.0)
        crack += env * rng.standard_normal(n) * (1.0 if k == 0 else rng.uniform(0.35, 0.8))
    crack = _shape(crack, _band(300, 9000, 1.0))
    crackle = _circular_convolve(_circular_events(n, 120, rng, 0.8), _drop_kernel(3, 1500, 9000, rng))
    crackle *= np.exp(-t / 0.5)

    # The rumble: deep noise rolling in a few waves, slowly dying away.
    rumble = _shape(rng.standard_normal(n), lambda f: _band(25, 220, 1.5)(f) / np.maximum(f, 25) ** 0.5)
    rolls = np.zeros(n)
    for _ in range(rng.integers(3, 6)):
        c, w, a = rng.uniform(0.3, 4.5), rng.uniform(0.4, 1.4), rng.uniform(0.5, 1.0)
        rolls += a * np.exp(-0.5 * ((t - c) / w) ** 2)
    rumble *= (np.minimum(t / 0.12, 1.0) * (0.35 + rolls)) * np.exp(-t / 3.2)

    def lvl(x: np.ndarray, rms: float) -> np.ndarray:
        return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * rms

    mix = lvl(crack, 0.10) + lvl(crackle, 0.03) + lvl(rumble, 0.20)
    fade = np.ones(n)
    fade[-int(0.8 * RATE):] = np.linspace(1, 0, int(0.8 * RATE)) ** 2
    return _norm(mix * fade, 0.92)


EFFECTS = {
    "rain": rain,
    **{f"thunder{i}": (lambda i=i: thunder(i)) for i in range(THUNDER_VARIANTS)},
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
