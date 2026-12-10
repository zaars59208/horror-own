"""An original, royalty-free horror score, composed and synthesised with NumPy.

Every video gets its own score, cut to its exact length:

  intro sting   low drone and wind rise out of silence under the logo
  opening       dark pads and a slightly warped music box (the "something is off" part)
  build         the music box fades away and a slow heartbeat takes its place
  dread         the heartbeat doubles and a thin, screeching string cluster creeps in on top
  the drop      everything cuts to silence under the riser, just before the end card...
  end card      ...then a low hit and a dissonant chord that never resolves

The harmony is D minor (Dm - Bb - Gm - A) at 60 BPM, with a minor second and a tritone
rubbing against it so it never quite feels safe. The score ducks under the voice
automatically (quiet while you speak, up in the pauses), so it never fights your words.

Put your own .mp3 in ``video/public/music/`` to use that instead.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np

from .audio import write_wav
from .sfx import fft_convolve

MUSIC_RATE = 32_000
BPM = 60
BAR = 4 * 60 / BPM

# (pad voicing, bass note, music-box phrase as (eighth-note step, note)) as MIDI numbers
PROGRESSION = [
    ((50, 53, 57), 38, ((0, 74), (2, 77), (4, 81), (6, 77))),           # D minor
    ((46, 50, 53), 34, ((0, 74), (2, 77), (4, 82), (7, 81))),           # Bb major
    ((43, 46, 50), 31, ((0, 79), (2, 74), (4, 70), (6, 74))),           # G minor
    ((45, 49, 52, 58), 33, ((0, 73), (2, 76), (4, 81), (5, 80), (6, 76))),  # A with a flat 9
]
FINAL = (38, 50, 51, 57, 62, 68)  # D minor with an Eb and a G# in it: no resolution
DRONE = (26, 38, 45)               # D0, D1, A1

CUSTOM_MUSIC_VOLUME = 0.08
DUCK_DEPTH = 0.72  # how far the music drops while you speak (0.72 = to 28 %)
TARGET_RMS = 0.085
DROP_SECONDS = 0.8  # how long the music is silent before the end card hits

_rng = np.random.default_rng(31)


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def _t(seconds: float) -> np.ndarray:
    return np.arange(int(seconds * MUSIC_RATE)) / MUSIC_RATE


def _adsr(n: int, attack: float, release_from: float, release: float) -> np.ndarray:
    t = np.arange(n) / MUSIC_RATE
    up = np.clip(t / attack, 0, 1) ** 2
    down = np.clip(1 - (t - release_from) / release, 0, 1) ** 2
    return up * down


def _pad_tone(midi: float, seconds: float, hold: float, attack: float = 1.4, release: float = 2.0) -> np.ndarray:
    """A dark, slowly beating pad: few harmonics, falling off fast."""
    t = _t(seconds)
    f = hz(midi)
    x = np.zeros_like(t)
    for detune, phase in ((0.996, 0.0), (1.004, 1.3), (1.0, 2.1)):
        for k in range(1, 5):
            x += np.sin(2 * np.pi * f * detune * k * t + phase * k) / k ** 2.2
    x *= 0.85 + 0.15 * np.sin(2 * np.pi * 0.18 * t)
    return x * _adsr(len(t), attack, hold, release)


def _music_box(midi: float, seconds: float = 2.6) -> np.ndarray:
    """A small, cheap music-box tine: bright inharmonic partials, a fast decay, a little warped."""
    t = _t(seconds)
    f = hz(midi) * (1 + 0.004 * np.sin(2 * np.pi * 0.6 * t + midi))  # the warble of an old spring
    phase = 2 * np.pi * np.cumsum(f) / MUSIC_RATE
    x = sum(g * np.sin(r * phase) * np.exp(-t * d) for r, g, d in
            ((1.0, 1.0, 2.2), (2.76, 0.35, 6.0), (5.40, 0.12, 11.0), (8.93, 0.05, 18.0)))
    tick = _rng.standard_normal(len(t)) * np.exp(-t * 400) * 0.08
    return (x + tick) * _adsr(len(t), 0.002, seconds - 0.4, 0.4)


def _bass(midi: float, seconds: float, hold: float) -> np.ndarray:
    t = _t(seconds)
    f = hz(midi)
    x = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t)
    return x * _adsr(len(t), 0.6, hold, 1.2)


def _thump() -> np.ndarray:
    """One heartbeat: lub-dub."""
    t = _t(1.0)
    out = np.zeros_like(t)
    for at, gain in ((0.0, 1.0), (0.24, 0.7)):
        u = np.clip(t - at, 0, None)
        on = (t >= at).astype(float)
        freq = on * (60 * np.exp(-u * 26) + 40)
        out += gain * on * np.sin(2 * np.pi * np.cumsum(freq) / MUSIC_RATE) * np.exp(-u * 13)
    return out * _adsr(len(t), 0.002, 0.8, 0.2)


def _loop_noise(seconds: float, low: float, high: float) -> np.ndarray:
    """Band-limited noise that loops seamlessly (made in the frequency domain)."""
    n = int(seconds * MUSIC_RATE)
    freqs = np.fft.rfftfreq(n, 1 / MUSIC_RATE)
    spec = (_rng.standard_normal(len(freqs)) + 1j * _rng.standard_normal(len(freqs)))
    spec *= np.where((freqs > low) & (freqs < high), 1.0, 0.0) / np.maximum(freqs, 20) ** 0.5
    x = np.fft.irfft(spec, n)
    return x / np.abs(x).max()


def _wind(n: int) -> np.ndarray:
    """Low wind and rumble for the whole video, gusting slowly."""
    loop = _loop_noise(16.0, 30, 420)
    bed = np.tile(loop, n // len(loop) + 1)[:n]
    t = np.arange(n) / MUSIC_RATE
    gust = 0.55 + 0.3 * np.sin(2 * np.pi * t / 11.0) + 0.15 * np.sin(2 * np.pi * t / 4.3 + 1)
    return bed * gust


def _drone(n: int) -> np.ndarray:
    t = np.arange(n) / MUSIC_RATE
    x = np.zeros(n)
    for k, m in enumerate(DRONE):
        f = hz(m)
        x += np.sin(2 * np.pi * f * t) / (k + 1) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t + k) / (k + 1)
    return x * (0.8 + 0.2 * np.sin(2 * np.pi * t / 7.0))


def _strings(n: int) -> np.ndarray:
    """A thin, high cluster (a minor second apart) with a nervous tremolo."""
    t = np.arange(n) / MUSIC_RATE
    x = sum(np.sin(2 * np.pi * hz(m) * t * (1 + 0.002 * np.sin(2 * np.pi * (4 + k) * t)))
            for k, m in enumerate((86, 87, 92)))
    return x * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))


def _place(buf: np.ndarray, seg: np.ndarray, at: float, gain: float) -> None:
    if gain <= 0:
        return
    i = int(at * MUSIC_RATE)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(seg))
    buf[i:j] += gain * seg[: j - i]


def _ramp(p: float | np.ndarray, a: float, b: float) -> float | np.ndarray:
    """0 before ``a``, 1 after ``b``, smooth in between."""
    x = np.clip((np.asarray(p, dtype=float) - a) / (b - a), 0.0, 1.0)
    out = x * x * (3 - 2 * x)
    return float(out) if out.ndim == 0 else out


def _bar_parts(chord: tuple[int, ...], bass: int, phrase: tuple[tuple[int, int], ...]) -> dict[str, np.ndarray]:
    step = BAR / 8
    pad = sum(_pad_tone(m, BAR + 2.2, BAR + 0.1) for m in chord)
    box = np.zeros(int((BAR + 2.8) * MUSIC_RATE))
    for k, (at, note) in enumerate(phrase):
        _place(box, _music_box(note), at * step + 0.02 * np.sin(k * 3.1), 1.0 if k == 0 else 0.75)
    return {"pad": pad, "box": box, "bass": _bass(bass, BAR + 1.4, BAR)}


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
    pad_n = n + int(4 * MUSIC_RATE)
    mix = np.zeros(pad_n)
    body = max(1.0, end_card - intro)
    t = np.arange(pad_n) / MUSIC_RATE
    p = (t - intro) / body  # story progress: < 0 during the intro, 1 at the end card

    # Beds that run under everything: wind, a low drone, and (late) the string cluster.
    rise = np.clip(t / 2.5, 0, 1) ** 2
    mix += 0.22 * _wind(pad_n) * rise
    mix += 0.16 * _drone(pad_n) * rise * (0.8 + 0.4 * _ramp(p, 0.5, 0.9))
    mix += 0.05 * _strings(pad_n) * _ramp(p, 0.68, 0.85)

    parts = [_bar_parts(*c) for c in PROGRESSION]
    thump = _thump()
    bar = 0
    while bar * BAR < end_card - 0.4:
        start = bar * BAR
        q = (start - intro) / body
        part = parts[bar % len(parts)]
        _place(mix, part["pad"], start, 0.42 * (0.85 + 0.25 * max(0.0, q)))
        _place(mix, part["box"], start, 0.3 * _ramp(q, -0.05, 0.03) * (1 - _ramp(q, 0.42, 0.58)))
        _place(mix, part["bass"], start, 0.45 * _ramp(q, 0.2, 0.32))
        beat_gain = 0.62 * _ramp(q, 0.38, 0.5)
        for beat in range(4):
            # one heartbeat per two beats, then every beat as the dread builds
            double = _ramp(q, 0.72, 0.8)
            gain = beat_gain if beat in (0, 2) else beat_gain * double
            _place(mix, thump, start + beat * BAR / 4, gain)
        bar += 1

    # The drop: silence just before the end card, then the hit and an unresolved chord.
    drop = np.where(t >= end_card, 1.0, np.clip((end_card - DROP_SECONDS - t) / 0.3, 0, 1))
    mix *= drop
    ring = max(2.5, total - end_card)
    final = np.zeros(int((ring + 0.5) * MUSIC_RATE))
    for k, m in enumerate(FINAL):
        _place(final, _pad_tone(m, ring + 0.5, ring - 1.0, attack=0.04, release=1.4), 0, 1.0 if k else 1.4)
    for k, m in enumerate((81, 80, 74)):
        _place(final, _music_box(m, min(3.0, ring)), 0.6 + 0.7 * k, 0.6)
    _place(final, thump, 0, 1.6)
    _place(mix, final, end_card, 0.28)

    ir_t = _t(3.6)
    ir = _rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.0)
    wet = fft_convolve(mix, ir)[: len(mix)]
    wet *= np.abs(mix).max() / max(1e-9, np.abs(wet).max())
    out = ((mix + 0.4 * wet) * drop)[:n]  # gate again so the reverb tail can't fill the silence

    rms = np.sqrt(np.mean(out[int(intro * MUSIC_RATE) : int(end_card * MUSIC_RATE)] ** 2)) or 1.0
    out *= TARGET_RMS / rms
    out *= _duck_gain(n, voice, voice_rate, voice_offset)
    fade = min(n, int(1.5 * MUSIC_RATE))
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
    print("[music] composing an original horror score ...", flush=True)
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
