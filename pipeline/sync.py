"""Find how far the facecam's own microphone track is shifted from the voice recording.

Both microphones heard the same speech, so their loudness envelopes (how loud, 100 times a
second) look alike. Cross-correlating the envelopes gives the time shift, even when the two
mics sound very different.
"""

from __future__ import annotations

import numpy as np

ENV_RATE = 100  # envelope samples per second


def envelope(samples: np.ndarray, rate: int) -> np.ndarray:
    hop = rate // ENV_RATE
    n = len(samples) // hop
    if n == 0:
        return np.zeros(1, dtype=np.float32)
    frames = np.abs(samples[: n * hop]).reshape(n, hop).mean(axis=1)
    env = np.log1p(frames * 100.0)
    env -= env.mean()
    std = env.std()
    return env / std if std > 0 else env


def find_offset(voice: np.ndarray, cam: np.ndarray, rate: int, max_shift: float = 60.0) -> tuple[float, float]:
    """Return (offset, confidence). ``offset`` is the time in the facecam clip at which the
    voice recording's time 0 happens (positive: the camera started first)."""
    a, b = envelope(voice, rate), envelope(cam, rate)
    size = 1
    while size < len(a) + len(b):
        size *= 2
    corr = np.fft.irfft(np.fft.rfft(b, size) * np.conj(np.fft.rfft(a, size)), size)
    max_lag = int(max_shift * ENV_RATE)
    lags = np.concatenate([np.arange(0, max_lag + 1), np.arange(-max_lag, 0)])
    values = np.concatenate([corr[: max_lag + 1], corr[-max_lag:]])
    best = int(np.argmax(values))
    peak = values[best]
    confidence = float(peak / (np.sort(values)[-50:].mean() + 1e-9)) if len(values) > 50 else 1.0
    return lags[best] / ENV_RATE, confidence
