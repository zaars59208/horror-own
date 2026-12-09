"""Lesson scripts: loading and validation.

A lesson is a JSON file (lessons/<ID>/lesson.json). Each scene has a visual ``type``, the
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
LESSONS_DIR = ROOT / "lessons"

# type -> (required data keys, name of the list whose items are revealed beat by beat)
SCENE_TYPES: dict[str, tuple[tuple[str, ...], str | None]] = {
    "title": (("title",), None),
    "quote": (("text", "source"), None),
    "statement": (("big",), None),
    "bullets": (("heading", "items"), "items"),
    "grid": (("heading", "items"), "items"),
    "steps": (("heading", "steps"), "steps"),
    "callout": (("title", "text"), None),
    "outro": (("title",), None),
}

ID_RE = re.compile(r"^S\d{2}E\d{2}$")


class LessonError(ValueError):
    pass


@dataclass
class Scene:
    id: str
    type: str
    data: dict
    narration: list[str]

    @property
    def reveal_count(self) -> int:
        key = SCENE_TYPES[self.type][1]
        return len(self.data.get(key, [])) if key else 0


@dataclass
class Lesson:
    id: str
    series: str
    title: str
    subtitle: str
    sources: list[dict]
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


def lesson_path(lesson_id: str) -> Path:
    return LESSONS_DIR / lesson_id / "lesson.json"


def load(lesson: str | Path) -> Lesson:
    path = Path(lesson)
    if not path.suffix:
        path = lesson_path(str(lesson))
    raw = json.loads(path.read_text(encoding="utf-8"))
    problems = validate(raw)
    if problems:
        raise LessonError(f"{path}:\n  - " + "\n  - ".join(problems))
    return Lesson(
        id=raw["id"],
        series=raw.get("series", ""),
        title=raw["title"],
        subtitle=raw.get("subtitle", ""),
        sources=raw.get("sources", []),
        next=raw.get("next"),
        voice=raw.get("voice"),
        scenes=[Scene(s["id"], s["type"], s["data"], list(s["narration"])) for s in raw["scenes"]],
        path=path,
    )


def validate(raw: dict) -> list[str]:
    """Return a list of human-readable problems (empty when the lesson is valid)."""
    out: list[str] = []
    for key in ("id", "title", "scenes"):
        if key not in raw:
            out.append(f"missing top-level '{key}'")
    if out:
        return out
    if not ID_RE.match(raw["id"]):
        out.append(f"id '{raw['id']}' must look like S01E01")
    source_ids = {s.get("id") for s in raw.get("sources", [])}
    seen: set[str] = set()
    if not raw["scenes"]:
        out.append("lesson has no scenes")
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
        if stype == "quote" and data.get("source") not in source_ids:
            out.append(f"{where}: quote source '{data.get('source')}' is not in 'sources'")
        narration = scene.get("narration")
        if not isinstance(narration, list) or not narration:
            out.append(f"{where}: narration must be a non-empty list of beats")
        elif any(not isinstance(b, str) or not b.strip() for b in narration):
            out.append(f"{where}: every narration beat must be non-empty text")
    return out
