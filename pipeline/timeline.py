"""Turn beat start times into the frame-exact props the Remotion video reads."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from .lesson import Lesson

FPS = 30
WIDTH, HEIGHT = 1920, 1080
INTRO_SECONDS = 3.0      # logo sting before the first scene
END_CARD_SECONDS = 4.0   # branded end card after the last scene
LEAD_SECONDS = 0.45      # a scene appears this long before its first word
TAIL_SECONDS = 1.2       # hold the last scene after the voice ends
SFX_VOLUME = {"whoosh": 0.35, "pop": 0.3, "tick": 0.3, "chime": 0.5, "riser": 0.35}


@dataclass
class Media:
    voice: str | None = None          # path relative to video/public
    voice_duration: float = 0.0
    facecam: str | None = None
    facecam_delay: float = 0.0        # seconds after the voice starts that the facecam starts
    music: str | None = None


def f(seconds: float) -> int:
    return int(round(seconds * FPS))


def reveal_frames(n_items: int, beats: list[int], duration: int) -> list[int]:
    """Frame (relative to scene start) at which each list item appears.

    One item per beat after the first when the script has enough beats; otherwise items are
    grouped over the beats that remain and spread out within each beat."""
    if n_items == 0:
        return []
    ends = beats[1:] + [duration - f(0.6)]
    if len(beats) - 1 >= n_items:
        return beats[1 : n_items + 1]
    if len(beats) == 1:
        start, span = max(beats[0], f(0.6)), max(duration * 0.7 - beats[0], n_items)
        return [int(start + span * k / n_items) for k in range(n_items)]
    groups = len(beats) - 1
    out: list[int] = []
    for k in range(n_items):
        g = min(groups - 1, k * groups // n_items)
        members = [i for i in range(n_items) if min(groups - 1, i * groups // n_items) == g]
        pos = members.index(k)
        start, end = beats[g + 1], ends[g + 1]
        out.append(int(start + (end - start) * 0.75 * pos / len(members)))
    return out


def build(lesson: Lesson, beat_times: list[float], media: Media) -> dict:
    """``beat_times``: start of every beat in seconds on the voice track, in lesson order."""
    per_scene: list[list[float]] = []
    i = 0
    for scene in lesson.scenes:
        per_scene.append(beat_times[i : i + len(scene.narration)])
        i += len(scene.narration)

    intro = f(INTRO_SECONDS)
    starts = [0.0] + [max(0.0, times[0] - LEAD_SECONDS) for times in per_scene[1:]]
    for k in range(1, len(starts)):
        starts[k] = max(starts[k], starts[k - 1] + 1.0)
    end_of_voice = max(media.voice_duration, beat_times[-1] + 1.0) + TAIL_SECONDS

    scenes, sfx = [], [_sfx("chime", 4), _sfx("whoosh", intro - 10)]
    for k, scene in enumerate(lesson.scenes):
        start = starts[k]
        end = starts[k + 1] if k + 1 < len(starts) else end_of_voice
        frm, dur = intro + f(start), f(end) - f(start)
        beats = [max(0, f(t - start)) for t in per_scene[k]]
        reveals = reveal_frames(scene.reveal_count, beats, dur)
        scenes.append({
            "id": scene.id, "type": scene.type, "data": scene.data,
            "from": frm, "durationInFrames": dur, "beats": beats, "reveals": reveals,
        })
        if k > 0:
            sfx.append(_sfx("whoosh", frm - 8))
        sfx.extend(_sfx("pop" if scene.type != "steps" else "tick", frm + r) for r in reveals)

    body_end = intro + f(end_of_voice)
    total = body_end + f(END_CARD_SECONDS)
    sfx.append(_sfx("riser", body_end - f(1.0)))
    return {
        "lesson": {
            "id": lesson.id, "series": lesson.series, "title": lesson.title,
            "subtitle": lesson.subtitle, "next": lesson.next,
        },
        "sources": lesson.sources,
        "fps": FPS, "width": WIDTH, "height": HEIGHT,
        "durationInFrames": total, "introFrames": intro, "endCardFrom": body_end,
        "voice": {"src": media.voice, "from": intro} if media.voice else None,
        "facecam": {"src": media.facecam, "from": intro + f(media.facecam_delay), "until": body_end}
        if media.facecam else None,
        "music": {"src": media.music, "volume": 0.06} if media.music else None,
        "scenes": scenes,
        "sfx": sfx,
    }


def _sfx(name: str, frame: int) -> dict:
    return {"src": f"run/sfx/{name}.wav", "from": max(0, frame), "volume": SFX_VOLUME[name]}


def write(props: dict, path: Path) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")
    return path
