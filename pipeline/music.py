"""An original, royalty-free background score, composed and synthesised with NumPy.

Every video gets its own score cut to its exact length:

  intro sting   warm pad swells in under the logo
  opening       pad + a soft piano arpeggio (the "reflective" part)
  build         a bass line joins about a quarter of the way in
  drive         a heartbeat kick and a high octave lift join for the last stretch
  end card      the progression resolves on a big C major chord that rings out

The chords are the classic "epic" loop Am - F - C - G at 84 BPM. The score ducks under the
voice automatically (quiet while you speak, up in the pauses), so it never fights your words.

Put your own .mp3 in ``video/public/music/`` to use that instead.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np

from .audio import write_wav
from .sfx import fft_convolve

MUSIC_RATE = 32_000
BPM = 84
BAR = 4 * 60 / BPM

# (pad voicing, bass note) as MIDI numbers
PROGRESSION = [
    ((57, 60, 64), 33),  # A minor
    ((53, 57, 60), 29),  # F major
    ((55, 60, 64), 36),  # C major
    ((55, 59, 62), 31),  # G major
]
FINAL = ((48, 55, 60, 64, 67, 72), 36)  # C major, wide
ARP_PATTERN = (0, 1, 2, 3, 2, 1, 2, 1)

CUSTOM_MUSIC_VOLUME = 0.08
DUCK_DEPTH = 0.72  # how far the music drops while you speak (0.72 = to 28 %)
TARGET_RMS = 0.09

_rng = np.random.default_rng(11)


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def _t(seconds: float) -> np.ndarray:
    return np.arange(int(seconds * MUSIC_RATE)) / MUSIC_RATE


def _adsr(n: int, attack: float, release_from: float, release: float) -> np.ndarray:
    t = np.arange(n) / MUSIC_RATE
    up = np.clip(t / attack, 0, 1) ** 2
    down = np.clip(1 - (t - release_from) / release, 0, 1) ** 2
    return up * down


def _pad_tone(midi: float, seconds: float, hold: float, attack: float = 0.9, release: float = 1.4) -> np.ndarray:
    t = _t(seconds)
    f = hz(midi)
    x = np.zeros_like(t)
    for detune, phase in ((0.9975, 0.0), (1.0025, 1.3), (1.0, 2.1)):
        for k in range(1, 7):
            x += np.sin(2 * np.pi * f * detune * k * t + phase * k) / k ** 1.7
    x *= 0.92 + 0.08 * np.sin(2 * np.pi * 0.35 * t)
    return x * _adsr(len(t), attack, hold, release)


def _piano(midi: float, seconds: float = 1.8) -> np.ndarray:
    t = _t(seconds)
    f = hz(midi)
    x = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * np.exp(-t * (1.6 + 1.4 * k)) / k ** 1.2
            for k in range(1, 7))
    hammer = _rng.standard_normal(len(t)) * np.exp(-t * 300) * 0.05
    return (x + hammer) * _adsr(len(t), 0.004, seconds - 0.3, 0.3)


def _bass(midi: float, seconds: float, hold: float) -> np.ndarray:
    t = _t(seconds)
    f = hz(midi)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) + 0.08 * np.sin(6 * np.pi * f * t)
    return x * _adsr(len(t), 0.05, hold, 0.5)


def _kick() -> np.ndarray:
    t = _t(0.6)
    freq = 38 + 70 * np.exp(-t * 28)
    x = np.sin(2 * np.pi * np.cumsum(freq) / MUSIC_RATE) * np.exp(-t * 7)
    return x * _adsr(len(t), 0.002, 0.45, 0.15)


def _place(buf: np.ndarray, seg: np.ndarray, at: float, gain: float) -> None:
    if gain <= 0:
        return
    i = int(at * MUSIC_RATE)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(seg))
    buf[i:j] += gain * seg[: j - i]


def _ramp(p: float, a: float, b: float) -> float:
    """0 before ``a``, 1 after ``b``, smooth in between."""
    x = min(1.0, max(0.0, (p - a) / (b - a)))
    return x * x * (3 - 2 * x)


def _bar_parts(chord: tuple[int, ...], bass: int) -> dict[str, np.ndarray]:
    step = BAR / 8
    pad = sum(_pad_tone(m, BAR + 1.6, BAR + 0.1) for m in chord)
    lift = sum(_pad_tone(m + 12, BAR + 1.6, BAR + 0.1, attack=1.2) for m in chord)
    tones = [m + 12 for m in chord] + [chord[0] + 24]
    arp = np.zeros(int((BAR + 1.8) * MUSIC_RATE))
    for k, idx in enumerate(ARP_PATTERN):
        vel = 1.0 if k % 4 == 0 else 0.72 if k % 2 == 0 else 0.55
        _place(arp, _piano(tones[idx]), k * step, vel)
    low = _bass(bass + 12, BAR / 2 + 0.6, BAR / 2 - 0.05)
    bass_bar = np.zeros(int((BAR + 0.8) * MUSIC_RATE))
    _place(bass_bar, low, 0, 1.0)
    _place(bass_bar, low, BAR / 2, 0.85)
    return {"pad": pad, "lift": lift, "arp": arp, "bass": bass_bar}


def _duck_gain(n: int, voice: np.ndarray | None, voice_rate: int, offset: float) -> np.ndarray:
    """Per-sample music gain: 1 in silence, (1 - DUCK_DEPTH) while the voice is speaking."""
    if voice is None or not len(voice):
        return np.ones(n, dtype=np.float32)
    hop = voice_rate // 100  # 10 ms frames
    frames = len(voice) // hop
    rms = np.sqrt((voice[: frames * hop].reshape(frames, hop) ** 2).mean(axis=1))
    speaking = np.clip((rms - 0.008) / 0.03, 0, 1)
    # Fast attack (music drops quickly), slow release (it comes back gently in pauses).
    smooth = np.empty_like(speaking)
    acc = 0.0
    for i, s in enumerate(speaking):
        acc += (s - acc) * (0.35 if s > acc else 0.025)
        smooth[i] = acc
    env_t = offset + np.arange(frames) / 100
    t = np.arange(n) / MUSIC_RATE
    level = np.interp(t, env_t, smooth, left=0.0, right=0.0)
    return (1 - DUCK_DEPTH * level).astype(np.float32)


def score(total: float, intro: float, end_card: float, voice: np.ndarray | None = None,
          voice_rate: int = 48_000, voice_offset: float = 0.0) -> np.ndarray:
    """The whole score, ``total`` seconds long. ``intro``/``end_card``: where the body starts
    and where the end card starts. ``voice`` (placed at ``voice_offset``) drives the ducking."""
    n = int(total * MUSIC_RATE)
    mix = np.zeros(n + int(4 * MUSIC_RATE))
    parts = [_bar_parts(*c) for c in PROGRESSION]
    kick = _kick()
    body = max(1.0, end_card - intro)

    bar = 0
    while bar * BAR < end_card - 0.4:
        start = bar * BAR
        p = (start - intro) / body  # < 0 during the intro sting
        part = parts[bar % len(parts)]
        fade_in = min(1.0, (start + BAR) / 2.0)
        _place(mix, part["pad"], start, 0.55 * fade_in * (0.8 + 0.2 * max(0.0, p)))
        _place(mix, part["arp"], start, 0.34 * _ramp(p, 0.0, 0.08) * (0.75 + 0.25 * max(0.0, p)))
        _place(mix, part["bass"], start, 0.5 * _ramp(p, 0.22, 0.34))
        _place(mix, part["lift"], start, 0.22 * _ramp(p, 0.68, 0.8))
        kick_gain = 0.55 * _ramp(p, 0.52, 0.6) * (0.8 + 0.2 * _ramp(p, 0.8, 0.9))
        for beat in range(4):
            _place(mix, kick, start + beat * BAR / 4, kick_gain * (1.0 if beat in (0, 2) else 0.55))
        bar += 1

    # Close the loop just before the end card, then land on the final chord.
    t = np.arange(len(mix)) / MUSIC_RATE
    mix *= np.clip((end_card + 0.05 - t) / 0.35, 0, 1)
    chord, root = FINAL
    ring = max(2.0, total - end_card)
    final = np.zeros(int((ring + 0.5) * MUSIC_RATE))
    for m in chord:
        _place(final, _pad_tone(m, ring + 0.5, ring - 0.8, attack=0.05, release=1.2), 0, 1.0)
    for m in chord[2:]:
        _place(final, _piano(m + 12, min(3.5, ring + 0.5)), 0, 0.8)
    _place(final, _bass(root, ring + 0.5, ring - 0.8), 0, 1.2)
    _place(mix, final, end_card, 0.45)
    _place(mix, kick, end_card, 0.9)

    ir_t = _t(2.6)
    ir = _rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.6)
    wet = fft_convolve(mix, ir)[: len(mix)]
    wet *= np.abs(mix).max() / max(1e-9, np.abs(wet).max())
    out = (mix + 0.32 * wet)[:n]

    rms = np.sqrt(np.mean(out[int(intro * MUSIC_RATE) : int(end_card * MUSIC_RATE)] ** 2)) or 1.0
    out *= TARGET_RMS / rms
    out *= _duck_gain(n, voice, voice_rate, voice_offset)
    fade = min(n, int(1.2 * MUSIC_RATE))
    out[-fade:] *= np.linspace(1, 0, fade) ** 2
    return np.tanh(out * 1.1) / 1.1  # gentle soft clip, never harsh


def attach(props: dict, public_run: Path, voice: np.ndarray | None, voice_rate: int) -> None:
    """Add background music to ``props``: your own mp3 if there is one, else a fresh score."""
    custom_dir = public_run.parent / "music"
    custom = sorted(custom_dir.glob("*.mp3")) if custom_dir.exists() else []
    if custom:
        props["music"] = {"src": f"music/{custom[0].name}", "volume": CUSTOM_MUSIC_VOLUME}
        print(f"[music] using your track {custom[0].name}", flush=True)
        return
    fps = props["fps"]
    print("[music] composing an original score ...", flush=True)
    samples = score(
        total=props["durationInFrames"] / fps,
        intro=props["introFrames"] / fps,
        end_card=props["endCardFrom"] / fps,
        voice=voice,
        voice_rate=voice_rate,
        voice_offset=props["voice"]["from"] / fps if props.get("voice") else 0.0,
    )
    write_wav(public_run / "music.wav", samples.astype(np.float32), MUSIC_RATE)
    props["music"] = {"src": "run/music.wav", "volume": 1.0}
