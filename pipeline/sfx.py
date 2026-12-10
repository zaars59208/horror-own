"""Horror sound design, synthesised from scratch with NumPy.

No downloads and no licences to worry about: every effect is generated in the run. Drop your
own files with the same names into ``video/public/sfx-custom/`` to replace them.

  boom       dissonant horror "braam" for the intro logo and the end card
  impact     heavy sub hit when a big line slams in
  hit        soft, low thud for reveals
  whoosh     dark air sweep between scenes
  riser      dissonant tension build into a hit
  stinger    the jump scare: screeching string cluster on top of a hit
  heartbeat  a slow lub-dub
  whisper    breathy, wordless whisper in a big dark room
  ping       an eerie, slightly out-of-tune message tone (chat scenes)
  type       a typewriter key strike (note scenes)
  toll0-5    a church bell, falling one step lower each time (steps scenes)
"""

from __future__ import annotations

from pathlib import Path

import numpy as np

from .audio import RATE, write_wav

_rng = np.random.default_rng(13)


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


def _band(x: np.ndarray, low: np.ndarray | float, high: np.ndarray | float) -> np.ndarray:
    """Crude band-pass: the difference of two low-passes."""
    return _lowpass(x, high) - _lowpass(x, low)


def _sweep(freq: np.ndarray) -> np.ndarray:
    """Sine whose frequency follows ``freq`` (Hz per sample)."""
    return np.sin(2 * np.pi * np.cumsum(freq) / RATE)


def _saw(freq: np.ndarray | float, t: np.ndarray, harmonics: int = 12) -> np.ndarray:
    """Band-limited sawtooth (sum of harmonics) with a time-varying frequency."""
    freq = np.broadcast_to(np.asarray(freq, dtype=float), t.shape)
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    return sum(np.sin(k * phase) / k for k in range(1, harmonics + 1))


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


def _space(x: np.ndarray, seconds: float = 1.2, mix: float = 0.35, dark: float = 4500) -> np.ndarray:
    """Cheap hall: convolve with a decaying noise burst and keep the dry signal in front."""
    ir_t = _t(seconds)
    ir = _rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 5.5 / seconds)
    ir = _lowpass(ir, dark)
    wet = fft_convolve(x, ir)[: len(x) + len(ir) // 2]
    wet = _norm(wet, np.abs(x).max())
    out = np.zeros(len(wet))
    out[: len(x)] += x
    return out + mix * wet


def boom() -> np.ndarray:
    t = _t(3.6)
    sub = _sweep(64 * np.exp(-t * 1.2) + 30) * np.exp(-t * 0.9)
    # "braam" with a minor second and a tritone rubbing against the root: wrong on purpose
    brass = np.zeros_like(t)
    for f in (36.71, 73.42, 77.78, 103.83, 110.0, 146.83):
        brass += _saw(f * (1 + 0.003 * np.sin(2 * np.pi * 0.7 * t)), t, 10)
    brass = _lowpass(brass, 250 + 1100 * np.exp(-t * 1.8)) * np.exp(-t * 0.7)
    click = _lowpass(_rng.standard_normal(len(t)), 2000) * np.exp(-t * 55)
    x = 1.0 * sub + 0.45 * _norm(brass, 1) + 0.45 * _norm(click, 1)
    x = _space(x * _env(len(t), 0.004, 1.4), 2.6, 0.32, dark=2500)
    return _norm(x, 0.9)


def impact() -> np.ndarray:
    t = _t(1.6)
    sub = _sweep(90 * np.exp(-t * 8) + 36) * np.exp(-t * 2.8)
    body = _lowpass(_rng.standard_normal(len(t)), 700) * np.exp(-t * 12)
    snap = _rng.standard_normal(len(t)) * np.exp(-t * 90)
    x = sub + 0.6 * _norm(body, 1) + 0.2 * snap
    x = _space(x * _env(len(t), 0.002, 0.5), 1.8, 0.35, dark=3000)
    return _norm(x, 0.9)


def hit() -> np.ndarray:
    t = _t(0.6)
    thump = _sweep(140 * np.exp(-t * 28) + 48) * np.exp(-t * 10)
    tap = _lowpass(_rng.standard_normal(len(t)), 1800) * np.exp(-t * 60)
    x = (thump + 0.3 * _norm(tap, 1)) * _env(len(t), 0.002, 0.2)
    return _norm(_space(x, 0.9, 0.25, dark=2500), 0.8)


def whoosh() -> np.ndarray:
    t = _t(0.9)
    noise = _rng.standard_normal(len(t))
    shape = np.sin(np.pi * t / t[-1])
    x = _lowpass(noise, 150 + 1600 * shape ** 2) - _lowpass(noise, 90)
    tone = _sweep(70 + 90 * shape) * 0.12
    return _norm((x / np.abs(x).max() + tone) * shape ** 1.8, 0.7)


def riser() -> np.ndarray:
    t = _t(1.4)
    ramp = t / t[-1]
    noise = _lowpass(_rng.standard_normal(len(t)), 200 + 5000 * ramp ** 2)
    # three voices a semitone and a tritone apart, all sliding up together
    glide = 2 ** (2 * ramp ** 2.0)
    tones = sum(_saw(f * glide, t, 6) for f in (110.0, 116.54, 155.56))
    tones = _lowpass(tones, 400 + 3000 * ramp)
    x = 0.6 * _norm(noise, 1) + 0.5 * _norm(tones, 1)
    return _norm(x * ramp ** 2.6 * _env(len(t), 0.02, 0.02), 0.75)


def stinger() -> np.ndarray:
    t = _t(2.4)
    # A screeching string cluster: four close, detuned notes bowed hard, sliding sharp.
    slide = 1 + 0.06 * (1 - np.exp(-t * 3))
    tremolo = 0.7 + 0.3 * np.sin(2 * np.pi * 13 * t)
    cluster = sum(_saw(f * slide * (1 + 0.004 * np.sin(2 * np.pi * (5 + k) * t)), t, 14)
                  for k, f in enumerate((739.99, 783.99, 830.61, 880.0)))
    cluster = _band(cluster, 500, 6000) * tremolo
    shape = np.minimum(1, t / 0.015) * np.exp(-t * 1.6)
    low = impact()[: len(t)]
    x = 0.75 * _norm(cluster * shape, 1) + 0.6 * low
    return _norm(_space(x, 2.0, 0.3, dark=5000), 0.85)


def heartbeat() -> np.ndarray:
    t = _t(1.1)

    def thump(at: float, gain: float) -> np.ndarray:
        u = np.clip(t - at, 0, None)
        on = (t >= at).astype(float)
        return gain * on * _sweep(on * (70 * np.exp(-u * 30) + 42)) * np.exp(-u * 16)

    x = thump(0.0, 1.0) + thump(0.26, 0.75)
    x = _lowpass(x, 300)
    return _norm(x * _env(len(t), 0.002, 0.2), 0.85)


def whisper() -> np.ndarray:
    t = _t(2.6)
    noise = _rng.standard_normal(len(t))
    # moving "vowel" resonance and syllable-like puffs of breath
    centre = 1800 + 900 * np.sin(2 * np.pi * 0.9 * t) + 400 * np.sin(2 * np.pi * 2.3 * t)
    breath = _band(noise, centre * 0.55, centre * 1.6)
    hiss = _band(noise, 4000, 9000) * 0.35
    puffs = np.zeros_like(t)
    for start, length in ((0.1, 0.32), (0.5, 0.22), (0.8, 0.4), (1.35, 0.28), (1.7, 0.55)):
        u = (t - start) / length
        puffs += np.where((u > 0) & (u < 1), np.sin(np.pi * np.clip(u, 0, 1)) ** 1.5, 0)
    x = (breath + hiss) * puffs
    return _norm(_space(x * _env(len(t), 0.05, 0.4), 2.0, 0.6, dark=6000), 0.55)


def ping() -> np.ndarray:
    t = _t(1.6)
    x = np.zeros_like(t)
    # two partials a quarter-tone apart beat against each other: a message tone gone wrong
    for f, g in ((1318.5, 1.0), (1357.0, 0.6), (2637.0, 0.25), (659.25, 0.3)):
        x += g * np.sin(2 * np.pi * f * t) * np.exp(-t * (5 + f / 900))
    return _norm(_space(x * _env(len(t), 0.002, 0.3), 1.6, 0.55, dark=7000), 0.5)


def type_key() -> np.ndarray:
    t = _t(0.3)
    clack = _band(_rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t * 120)
    thunk = _sweep(220 * np.exp(-t * 40) + 90) * np.exp(-t * 45)
    x = clack + 0.6 * thunk
    return _norm(_space(x * _env(len(t), 0.001, 0.05), 0.5, 0.2), 0.7)


# Bell partials (minor-third "hum", prime, tierce, quint, nominal, ...): a dull, old bell.
BELL = ((0.5, 0.5, 0.6), (1.0, 1.0, 1.0), (1.19, 0.6, 1.4), (1.5, 0.35, 1.8),
        (2.0, 0.5, 2.2), (2.52, 0.25, 3.0), (3.0, 0.18, 3.6), (4.1, 0.1, 5.0))


def _toll(freq: float) -> np.ndarray:
    t = _t(3.4)
    x = sum(g * np.sin(2 * np.pi * freq * r * t + r) * np.exp(-t * d) for r, g, d in BELL)
    strike = _lowpass(_rng.standard_normal(len(t)), 3000) * np.exp(-t * 90) * 0.4
    return _norm(_space((x + strike) * _env(len(t), 0.002, 0.6), 2.4, 0.4, dark=3500), 0.6)


# D minor, falling: each step sounds a little lower, a little worse, than the one before.
TOLL_NOTES = (293.66, 261.63, 220.0, 196.0, 174.61, 146.83)

EFFECTS = {
    "boom": boom,
    "impact": impact,
    "hit": hit,
    "whoosh": whoosh,
    "riser": riser,
    "stinger": stinger,
    "heartbeat": heartbeat,
    "whisper": whisper,
    "ping": ping,
    "type": type_key,
    **{f"toll{i}": (lambda f=f: _toll(f)) for i, f in enumerate(TOLL_NOTES)},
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
