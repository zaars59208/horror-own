"""Turn beat start times into the frame-exact props the Remotion video reads."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from .episode import Episode
from .sfx import STEP_NOTES

FPS = 30
WIDTH, HEIGHT = 1920, 1080
INTRO_SECONDS = 3.0      # cinematic logo sting before the first scene
INTRO_HIT_FRAME = 30     # the logo slams in here (the riser builds into it)
END_CARD_SECONDS = 5.0   # subscribe end card after the last scene
LEAD_SECONDS = 0.45      # a scene appears this long before its first word
TAIL_SECONDS = 1.5       # hold the last scene after the voice ends
COUNT_FRAMES = 50        # how long a ``number`` scene counts up
SFX_VOLUME = {
    "boom": 0.6, "impact": 0.42, "hit": 0.32, "whoosh": 0.26, "riser": 0.3, "swell": 0.3,
    **{f"step{i}": 0.34 for i in range(len(STEP_NOTES))},
}


@dataclass
class Media:
    voice: str | None = None          # path relative to video/public
    voice_duration: float = 0.0
    facecam: str | None = None
    facecam_delay: float = 0.0        # seconds after the voice starts that the facecam starts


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


def scene_sfx(stype: str, frm: int, beats: list[int], reveals: list[int], duration: int) -> list[dict]:
    """The sound design for one scene (``frm`` is its first frame on the video timeline)."""
    out: list[dict] = []
    if stype == "title":
        out.append(_sfx("impact", frm + 10))
    elif stype == "statement":
        out.append(_sfx("hit", frm + 8))
    elif stype == "quote":
        out.append(_sfx("swell", frm))
    elif stype == "outro":
        # the closing line slams in on the second beat (same rule as OutroScene.tsx)
        title_at = min(beats[1] if len(beats) > 1 else 50, max(20, duration - 70))
        out += [_sfx("swell", frm), _sfx("impact", frm + title_at)]
    elif stype == "number":
        out += [_sfx("riser", frm + 10 + COUNT_FRAMES - 30), _sfx("impact", frm + 10 + COUNT_FRAMES)]
    elif stype == "callout":
        out.append(_sfx("impact", frm + 4))
    for i, r in enumerate(reveals):
        if stype == "punch":
            out.append(_sfx("impact", frm + r))
        elif stype == "steps":
            out.append(_sfx(f"step{min(i, len(STEP_NOTES) - 1)}", frm + r))
        else:
            out.append(_sfx("hit", frm + r))
    return out


def build(episode: Episode, beat_times: list[float], media: Media) -> dict:
    """``beat_times``: start of every beat in seconds on the voice track, in episode order."""
    per_scene: list[list[float]] = []
    i = 0
    for scene in episode.scenes:
        per_scene.append(beat_times[i : i + len(scene.narration)])
        i += len(scene.narration)

    intro = f(INTRO_SECONDS)
    starts = [0.0] + [max(0.0, times[0] - LEAD_SECONDS) for times in per_scene[1:]]
    for k in range(1, len(starts)):
        starts[k] = max(starts[k], starts[k - 1] + 1.0)
    end_of_voice = max(media.voice_duration, beat_times[-1] + 1.0) + TAIL_SECONDS

    sfx = [_sfx("riser", INTRO_HIT_FRAME - 30), _sfx("boom", INTRO_HIT_FRAME), _sfx("whoosh", intro - 10)]
    scenes = []
    for k, scene in enumerate(episode.scenes):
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
        sfx.extend(scene_sfx(scene.type, frm, beats, reveals, dur))

    body_end = intro + f(end_of_voice)
    total = body_end + f(END_CARD_SECONDS)
    sfx += [_sfx("riser", body_end - 30), _sfx("boom", body_end)]
    return {
        "episode": {
            "id": episode.id, "series": episode.series, "title": episode.title,
            "subtitle": episode.subtitle, "next": episode.next,
        },
        "fps": FPS, "width": WIDTH, "height": HEIGHT,
        "durationInFrames": total, "introFrames": intro, "introHitFrame": INTRO_HIT_FRAME,
        "endCardFrom": body_end, "countFrames": COUNT_FRAMES,
        "voice": {"src": media.voice, "from": intro} if media.voice else None,
        "facecam": {"src": media.facecam, "from": intro + f(media.facecam_delay), "until": body_end}
        if media.facecam else None,
        "music": None,
        "scenes": scenes,
        "sfx": sorted(sfx, key=lambda s: s["from"]),
    }


def _sfx(name: str, frame: int) -> dict:
    return {"src": f"run/sfx/{name}.wav", "from": max(0, frame), "volume": SFX_VOLUME[name]}


def write(props: dict, path: Path) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")
    return path
