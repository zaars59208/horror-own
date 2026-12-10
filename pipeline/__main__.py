"""Command line: python -m pipeline <command> ...

  validate [LESSON ...]              check lesson scripts (default: all)
  guide LESSON                       TTS guide voice + recording sheet + preview props
  final LESSON [--voice F] [--facecam F]   your voice/facecam matched to the script
  stills LESSON VIDEO                review frames from a rendered video
"""

from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

from . import lesson as lessons
from .lesson import ROOT

PUBLIC_RUN = ROOT / "video" / "public" / "run"


def _fresh(path: Path) -> Path:
    shutil.rmtree(path, ignore_errors=True)
    path.mkdir(parents=True)
    return path


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="pipeline")
    sub = p.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("validate")
    v.add_argument("lessons", nargs="*")
    g = sub.add_parser("guide")
    g.add_argument("lesson")
    fin = sub.add_parser("final")
    fin.add_argument("lesson")
    fin.add_argument("--voice", type=Path)
    fin.add_argument("--facecam", type=Path)
    st = sub.add_parser("stills")
    st.add_argument("lesson")
    st.add_argument("video", type=Path)
    args = p.parse_args(argv)

    if args.cmd == "stills":
        from . import stills
        build = ROOT / "build" / args.lesson
        stills.run(build / "props.json", args.video, build / "stills")
        return 0

    if args.cmd == "validate":
        ids = args.lessons or sorted(d.name for d in lessons.LESSONS_DIR.iterdir() if (d / "lesson.json").exists())
        bad = 0
        for lid in ids:
            try:
                lesson = lessons.load(lid)
                words = sum(len(b.split()) for _, _, b in lesson.all_beats)
                print(f"OK   {lid}: {len(lesson.scenes)} scenes, {words} words (~{words / 150:.1f} min spoken)")
            except lessons.LessonError as exc:
                bad += 1
                print(f"FAIL {exc}")
        return 1 if bad else 0

    lesson = lessons.load(args.lesson)
    build = _fresh(ROOT / "build" / lesson.id)
    public_run = _fresh(PUBLIC_RUN)
    if args.cmd == "guide":
        from . import guide
        guide.run(lesson, build, public_run)
    else:
        from . import final
        final.run(lesson, build, public_run, args.voice, args.facecam)
    print(f"\nProps written to {build / 'props.json'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
