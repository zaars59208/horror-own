"""Review stills: frames from across the video (captions, a lightning strike) plus a contact sheet."""

from __future__ import annotations

import json
from pathlib import Path

from . import audio


def moments(props: dict, count: int = 14) -> list[tuple[str, int]]:
    caps = props["captions"]
    out = [("00-opening-strike", props["flashes"][0]["from"] + 1)] if props["flashes"] else []
    picks = sorted({round(k * (len(caps) - 1) / max(1, count - 3)) for k in range(count - 2)}) if caps else []
    for k in picks:
        c = caps[k]
        # after the last word has bled in and its drips have run
        frame = min(c["to"] - 2, c["words"][-1]["from"] + 24)
        out.append((f"{len(out):02d}-caption-{k + 1}", frame))
    if len(props["flashes"]) > 2:
        out.append((f"{len(out):02d}-strike", props["flashes"][1]["from"] + 2))
    return out


def run(props_path: Path, video: Path, out_dir: Path) -> list[Path]:
    props = json.loads(props_path.read_text(encoding="utf-8"))
    fps = props["fps"]
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = []
    for name, frame in moments(props):
        path = out_dir / f"{name}.jpg"
        audio.run(["-ss", f"{frame / fps:.3f}", "-i", str(video), "-frames:v", "1", "-q:v", "3", str(path)])
        paths.append(path)
    pattern = str(out_dir / "*.jpg")
    audio.run([
        "-pattern_type", "glob", "-i", pattern,
        "-vf", "scale=640:-1,tile=4x4:padding=8:margin=8:color=white", "-frames:v", "1",
        str(out_dir.parent / "contact-sheet.jpg"),
    ])
    return paths
