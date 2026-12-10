"""Command line: python -m pipeline <command> ...

  validate [EPISODE ...]              check episode scripts (default: all)
  guide EPISODE                       TTS guide voice + recording sheet + score + preview props
  final EPISODE [--voice F] [--facecam F]   your voice/facecam matched to the script
  stills EPISODE VIDEO                review frames from a rendered video
"""

from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

from . import episode as episodes
from .episode import ROOT

PUBLIC_RUN = ROOT / "video" / "public" / "run"


def _fresh(path: Path) -> Path:
    shutil.rmtree(path, ignore_errors=True)
    path.mkdir(parents=True)
    return path


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="pipeline")
    sub = p.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("validate")
    v.add_argument("episodes", nargs="*")
    g = sub.add_parser("guide")
    g.add_argument("episode")
    fin = sub.add_parser("final")
    fin.add_argument("episode")
    fin.add_argument("--voice", type=Path)
    fin.add_argument("--facecam", type=Path)
    st = sub.add_parser("stills")
    st.add_argument("episode")
    st.add_argument("video", type=Path)
    args = p.parse_args(argv)

    if args.cmd == "stills":
        from . import stills
        build = ROOT / "build" / args.episode
        stills.run(build / "props.json", args.video, build / "stills")
        return 0

    if args.cmd == "validate":
        ids = args.episodes or sorted(d.name for d in episodes.EPISODES_DIR.iterdir() if (d / "episode.json").exists())
        bad = 0
        for lid in ids:
            try:
                episode = episodes.load(lid)
                words = sum(len(b.split()) for _, _, b in episode.all_beats)
                print(f"OK   {lid}: {len(episode.scenes)} scenes, {words} words (~{words / 150:.1f} min spoken)")
            except episodes.EpisodeError as exc:
                bad += 1
                print(f"FAIL {exc}")
        return 1 if bad else 0

    episode = episodes.load(args.episode)
    build = _fresh(ROOT / "build" / episode.id)
    public_run = _fresh(PUBLIC_RUN)
    if args.cmd == "guide":
        from . import guide
        guide.run(episode, build, public_run)
    else:
        from . import final
        final.run(episode, build, public_run, args.voice, args.facecam)
    print(f"\nProps written to {build / 'props.json'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
