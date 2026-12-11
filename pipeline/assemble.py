"""Put a video rendered in parallel back together.

The storm and the bleeding captions are heavy to draw, so GitHub Actions renders the video in
silent slices on many machines at once (``chunks``). ``assemble`` joins the slices without
re-encoding them and lays the sound under them: the voice, the rain loop and a thunder clap on
every lightning strike, mixed here exactly as the Remotion composition describes them.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import numpy as np

from . import audio

CHUNK_FRAMES = 1200   # about 40 s of video per machine
MAX_CHUNKS = 20       # GitHub runs up to 20 jobs at once on a free plan
SFX_MAX_FRAMES = 240  # each thunder clap plays for at most 8 s (as in Episode.tsx)
RAIN_FADE = (20, 45)  # rain fades in over 20 frames and out over the last 45


def chunks(total_frames: int, size: int = CHUNK_FRAMES, most: int = MAX_CHUNKS) -> list[str]:
    """Frame ranges ("first-last", inclusive) that cover the whole video."""
    n = min(most, max(1, math.ceil(total_frames / size)))
    edges = [round(k * total_frames / n) for k in range(n + 1)]
    return [f"{a}-{b - 1}" for a, b in zip(edges, edges[1:])]


def _place(buf: np.ndarray, clip: np.ndarray, at: int, gain: float) -> None:
    if at >= len(buf):
        return
    clip = clip[: len(buf) - at]
    buf[at : at + len(clip)] += clip * gain


def mixdown(props: dict, public: Path, rate: int = audio.RATE) -> np.ndarray:
    """The whole soundtrack, sample-exact with the video."""
    fps = props["fps"]
    n = int(round(props["durationInFrames"] / fps * rate))
    out = np.zeros(n, dtype=np.float64)

    def load(src: str) -> np.ndarray:
        x, r = audio.read_wav(public / src)
        if r != rate:
            raise ValueError(f"{src} is {r} Hz, expected {rate}")
        return x.astype(np.float64)

    def frames(k: float) -> int:
        return int(round(k / fps * rate))

    if props.get("rain"):
        rain = load(props["rain"]["src"])
        bed = np.resize(rain, n)  # the loop is seamless, so tiling it is too
        env = np.ones(n)
        a, b = frames(RAIN_FADE[0]), frames(RAIN_FADE[1])
        env[:a] = np.linspace(0, 1, a)
        env[n - b :] = np.minimum(env[n - b :], np.linspace(1, 0, b))
        out += bed * env * props["rain"]["volume"]
    for s in props["sfx"]:
        clip = load(s["src"])[: frames(SFX_MAX_FRAMES)]
        _place(out, clip, frames(s["from"]), s.get("volume", 0.6))
    if props.get("voice"):
        _place(out, load(props["voice"]["src"]), frames(props["voice"]["from"]), 1.0)

    if np.abs(out).max() > 0.97:  # thunder on top of a loud word: soft-clip instead of clipping
        out = 0.97 * np.tanh(out / 0.97)
    return out.astype(np.float32)


def run(props_path: Path, public: Path, parts: list[Path], out: Path) -> Path:
    props = json.loads(props_path.read_text(encoding="utf-8"))
    work = out.parent / "assemble"
    work.mkdir(parents=True, exist_ok=True)
    listing = work / "parts.txt"
    listing.write_text("".join(f"file '{p.resolve().as_posix()}'\n" for p in parts), encoding="utf-8")
    joined = work / "video.mp4"
    audio.run(["-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", str(joined)])
    mix = audio.write_wav(work / "mix.wav", mixdown(props, public))
    audio.run([
        "-i", str(joined), "-i", str(mix), "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", str(out),
    ])
    frames = int(round(audio.duration(out) * props["fps"]))
    if abs(frames - props["durationInFrames"]) > 2:
        raise SystemExit(f"Joined video has {frames} frames, expected {props['durationInFrames']}.")
    return out
