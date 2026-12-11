"""Episode scripts: loading and validation.

An episode is a JSON file (episodes/<ID>/episode.json). Each scene has a visual ``type``, the
``data`` that type needs, and ``narration``: a list of *beats*. Each beat is one or two spoken
sentences. Beats drive the animation: in list scenes, item N appears when beat N+1 starts, so
the visuals follow the voice whether it is the TTS guide voice or your own recording.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EPISODES_DIR = ROOT / "episodes"

# type -> (required data keys, name of the list whose items are revealed beat by beat)
SCENE_TYPES: dict[str, tuple[tuple[str, ...], str | None]] = {
    "title": (("title",), None),
    "statement": (("big",), None),
    "punch": (("items",), "items"),
    "quote": (("text",), None),
    "number": (("value",), None),
    "contrast": (("items",), "items"),
    "bullets": (("heading", "items"), "items"),
    "grid": (("heading", "items"), "items"),
    "steps": (("heading", "steps"), "steps"),
    "callout": (("title", "text"), None),
    "note": (("items",), "items"),
    "chat": (("items",), "items"),
    "outro": (("title",), None),
}

CALLOUT_TONES = ("warning", "secret", "rule")
CHAT_SIDES = ("me", "them")
ID_RE = re.compile(r"^S\d{2}E\d{2}$")


class EpisodeError(ValueError):
    pass


@dataclass
class Scene:
    id: str
    type: str
    data: dict
    narration: list[str]
    tones: list | None = None  # optional voice direction per beat (see pipeline/tone.py)

    @property
    def reveal_count(self) -> int:
        key = SCENE_TYPES[self.type][1]
        return len(self.data.get(key, [])) if key else 0


@dataclass
class Episode:
    id: str
    series: str
    title: str
    subtitle: str
    next: dict | None
    scenes: list[Scene]
    voice: str | None
    path: Path

    @property
    def all_beats(self) -> list[tuple[int, int, str]]:
        """(scene index, beat index, text) for every beat, in order."""
        return [
            (si, bi, text)
            for si, scene in enumerate(self.scenes)
            for bi, text in enumerate(scene.narration)
        ]


def episode_path(episode_id: str) -> Path:
    return EPISODES_DIR / episode_id / "episode.json"


def load(episode: str | Path) -> Episode:
    path = Path(episode)
    if not path.suffix:
        path = episode_path(str(episode))
    raw = json.loads(path.read_text(encoding="utf-8"))
    problems = validate(raw)
    if problems:
        raise EpisodeError(f"{path}:\n  - " + "\n  - ".join(problems))
    return Episode(
        id=raw["id"],
        series=raw.get("series", ""),
        title=raw["title"],
        subtitle=raw.get("subtitle", ""),
        next=raw.get("next"),
        voice=raw.get("voice"),
        scenes=[Scene(s["id"], s["type"], s["data"], list(s["narration"]), s.get("tones")) for s in raw["scenes"]],
        path=path,
    )


def validate(raw: dict) -> list[str]:
    """Return a list of human-readable problems (empty when the episode is valid)."""
    out: list[str] = []
    for key in ("id", "title", "scenes"):
        if key not in raw:
            out.append(f"missing top-level '{key}'")
    if out:
        return out
    if not ID_RE.match(raw["id"]):
        out.append(f"id '{raw['id']}' must look like S01E01")
    seen: set[str] = set()
    if not raw["scenes"]:
        out.append("episode has no scenes")
    for i, scene in enumerate(raw["scenes"]):
        where = f"scene {i + 1} ({scene.get('id', '?')})"
        sid = scene.get("id")
        if not sid or not re.match(r"^[a-z0-9_]+$", sid):
            out.append(f"{where}: id must be lower_snake_case")
        elif sid in seen:
            out.append(f"{where}: duplicate id")
        seen.add(sid or "")
        stype = scene.get("type")
        if stype not in SCENE_TYPES:
            out.append(f"{where}: unknown type '{stype}' (use one of {', '.join(SCENE_TYPES)})")
            continue
        data = scene.get("data")
        if not isinstance(data, dict):
            out.append(f"{where}: 'data' must be an object")
            continue
        required, list_key = SCENE_TYPES[stype]
        for key in required:
            if key not in data or data[key] in ("", [], None):
                out.append(f"{where}: data.{key} is required")
        if list_key and isinstance(data.get(list_key), list):
            for j, item in enumerate(data[list_key]):
                if not isinstance(item, dict) or not item.get("title"):
                    out.append(f"{where}: {list_key}[{j}] needs a 'title'")
        if stype == "contrast" and isinstance(data.get("items"), list) and len(data["items"]) != 2:
            out.append(f"{where}: contrast needs exactly 2 items (the 'before' and the 'after')")
        if stype == "number" and "value" in data and not isinstance(data["value"], (int, float)):
            out.append(f"{where}: data.value must be a number")
        if stype == "callout" and data.get("tone", "warning") not in CALLOUT_TONES:
            out.append(f"{where}: tone must be one of {', '.join(CALLOUT_TONES)}")
        if stype == "chat" and isinstance(data.get("items"), list):
            for j, item in enumerate(data["items"]):
                if isinstance(item, dict) and item.get("from", "them") not in CHAT_SIDES:
                    out.append(f"{where}: items[{j}].from must be one of {', '.join(CHAT_SIDES)}")
        if "highlight" in data and not isinstance(data["highlight"], list):
            out.append(f"{where}: data.highlight must be a list of words")
        narration = scene.get("narration")
        if not isinstance(narration, list) or not narration:
            out.append(f"{where}: narration must be a non-empty list of beats")
        elif any(not isinstance(b, str) or not b.strip() for b in narration):
            out.append(f"{where}: every narration beat must be non-empty text")
        tones = scene.get("tones")
        if tones is not None:
            from .tone import MOODS
            if not isinstance(tones, list) or (isinstance(narration, list) and len(tones) > len(narration)):
                out.append(f"{where}: tones must be a list with at most one entry per narration beat")
            else:
                for j, t in enumerate(tones):
                    if t is None:
                        continue
                    if not isinstance(t, dict) or t.get("mood") not in MOODS:
                        out.append(f"{where}: tones[{j}] needs a mood, one of {', '.join(MOODS)}")
                    elif not isinstance(t.get("tip", ""), str):
                        out.append(f"{where}: tones[{j}].tip must be text")
    return out
