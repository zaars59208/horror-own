"""Turn word timings into the frame-exact props the Remotion video reads.

The video is one continuous shot: a storm at night, the witch on the left, and the story in
blood in the middle of the screen, 5 to 7 words at a time, each word bleeding in as it is said.
Lightning strikes every so often; each flash lands with its own thunder crack.
"""

from __future__ import annotations

import json
import random
from pathlib import Path

from . import align
from .episode import Episode
from .sfx import THUNDER_VARIANTS

FPS = 30
WIDTH, HEIGHT = 1920, 1080
LEAD_SECONDS = 1.6       # storm (and the first lightning strike) before the first word
TAIL_SECONDS = 3.5       # storm after the last word, ending on a strike and a fade to black
FIRST_FLASH = 0.35       # the opening strike
FLASH_GAP = (9.0, 17.0)  # seconds between strikes
CAPTION_HOLD = 1.2       # a caption stays this long after its last word when the voice pauses
RAIN_VOLUME = 0.42
THUNDER_VOLUME = (0.55, 0.85)


def f(seconds: float) -> int:
    return int(round(seconds * FPS))


def captions(words: list[align.Word], offset: float) -> list[dict]:
    """On-screen captions: 5-7 words each, every word with the frame it is spoken on."""
    chunks = align.chunk_words(words)
    out = []
    for k, chunk in enumerate(chunks):
        start = f(chunk[0].start + offset) - 3
        end = f(chunk[-1].end + offset + CAPTION_HOLD)
        if k + 1 < len(chunks):
            end = min(end, f(chunks[k + 1][0].start + offset) - 3)
        out.append({
            "from": max(0, start),
            "to": max(start + 8, end),
            "words": [{"text": w.text.strip(), "from": f(w.start + offset)} for w in chunk],
        })
    return out


def lightning(total_seconds: float, seed: str) -> list[dict]:
    """When lightning strikes: an opening strike, then one every 9-17 s, and one at the end."""
    rng = random.Random(seed)
    times = [FIRST_FLASH]
    t = FIRST_FLASH + rng.uniform(*FLASH_GAP) * 0.7
    end = total_seconds - TAIL_SECONDS + 0.6
    while t < end - 4.0:
        times.append(t)
        t += rng.uniform(*FLASH_GAP)
    times.append(end)
    flashes = []
    for i, at in enumerate(times):
        strength = 1.0 if i in (0, len(times) - 1) else rng.uniform(0.55, 1.0)
        flashes.append({
            "from": f(at),
            "strength": round(strength, 2),
            "seed": rng.randrange(1_000_000),
            # where the bolt comes down (fraction of the width); keep it off the witch
            "x": round(rng.uniform(0.45, 0.92), 3),
            "bolt": strength > 0.7,
        })
    return flashes


def build(episode: Episode, words: list[align.Word], voice: str | None, voice_duration: float) -> dict:
    """``words``: every spoken word, in seconds on the voice track."""
    last = max(voice_duration, words[-1].end if words else 0.0)
    total_seconds = LEAD_SECONDS + last + TAIL_SECONDS
    total = f(total_seconds)
    flashes = lightning(total_seconds, episode.id)
    rng = random.Random(episode.id + "thunder")
    sfx = []
    for k, fl in enumerate(flashes):
        lo, hi = THUNDER_VOLUME
        sfx.append({
            "src": f"run/sfx/thunder{k % THUNDER_VARIANTS}.wav",
            "from": fl["from"],
            "volume": round(lo + (hi - lo) * fl["strength"] * rng.uniform(0.85, 1.0), 2),
        })
    return {
        "episode": {"id": episode.id, "series": episode.series, "title": episode.title},
        "fps": FPS, "width": WIDTH, "height": HEIGHT,
        "durationInFrames": total,
        "voice": {"src": voice, "from": f(LEAD_SECONDS)} if voice else None,
        "rain": {"src": "run/sfx/rain.wav", "volume": RAIN_VOLUME},
        "captions": captions(words, LEAD_SECONDS),
        "flashes": flashes,
        "sfx": sfx,
    }


def write(props: dict, path: Path) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    # ASCII-escaped, so the renderer reads it the same way on every platform
    path.write_text(json.dumps(props, ensure_ascii=True, indent=2), encoding="utf-8")
    return path
