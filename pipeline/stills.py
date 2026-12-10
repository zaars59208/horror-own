"""Review stills: one frame from the middle of every scene plus a contact sheet."""

from __future__ import annotations

import json
from pathlib import Path

from . import audio


def run(props_path: Path, video: Path, out_dir: Path) -> list[Path]:
    props = json.loads(props_path.read_text(encoding="utf-8"))
    fps = props["fps"]
    out_dir.mkdir(parents=True, exist_ok=True)
    moments = [("00-intro", props["introFrames"] * 0.6)]
    for k, s in enumerate(props["scenes"], 1):
        # Late in the scene, so every list item has appeared.
        last_reveal = max(s["reveals"], default=0)
        frame = s["from"] + max(last_reveal + 20, int(s["durationInFrames"] * 0.6))
        frame = min(frame, s["from"] + s["durationInFrames"] - 12)
        moments.append((f"{k:02d}-{s['id']}", frame))
    moments.append(("99-endcard", props["endCardFrom"] + 60))
    paths = []
    for name, frame in moments:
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
