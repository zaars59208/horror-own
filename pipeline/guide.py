"""The guide: an AI voice (free Microsoft Edge TTS) reading the script, for you to record over.

Output: guide.mp3, a recording sheet (HTML) and the props for a full preview video voiced by
the guide voice, so you can watch exactly what the finished lesson will look like.
"""

from __future__ import annotations

import asyncio
import html
import json
from pathlib import Path

import numpy as np

from . import audio, sfx, timeline
from .lesson import Lesson

DEFAULT_VOICE = "en-US-AndrewNeural"
START_PAD, BEAT_GAP, SCENE_GAP = 0.4, 0.35, 0.9


async def _speak(text: str, voice: str, out: Path) -> None:
    import edge_tts  # cloud-only dependency

    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, voice, rate="-4%").save(str(out))
            return
        except Exception as exc:  # network hiccups happen; retry with back-off
            if attempt == 3:
                raise
            print(f"  TTS retry {attempt + 1}: {exc}", flush=True)
            await asyncio.sleep(2 * (attempt + 1))


def synthesise(lesson: Lesson, work: Path, voice: str) -> tuple[np.ndarray, list[float]]:
    """Speak every beat and join them with natural pauses. Returns (samples, beat start times)."""
    work.mkdir(parents=True, exist_ok=True)
    pieces: list[np.ndarray] = [np.zeros(int(START_PAD * audio.RATE), dtype=np.float32)]
    times: list[float] = []
    cursor = START_PAD
    beats = lesson.all_beats
    for n, (si, bi, text) in enumerate(beats):
        print(f"[tts] {n + 1}/{len(beats)} {lesson.scenes[si].id}#{bi + 1}", flush=True)
        mp3 = work / f"beat_{n:03d}.mp3"
        asyncio.run(_speak(text, voice, mp3))
        samples, _ = audio.read_wav(audio.to_wav(mp3, work / f"beat_{n:03d}.wav"))
        samples = _trim_silence(samples)
        times.append(cursor)
        pieces.append(samples)
        cursor += len(samples) / audio.RATE
        last = n + 1 == len(beats)
        gap = 0.0 if last else (SCENE_GAP if beats[n + 1][0] != si else BEAT_GAP)
        pieces.append(np.zeros(int(gap * audio.RATE), dtype=np.float32))
        cursor += gap
    return np.concatenate(pieces), times


def _trim_silence(x: np.ndarray, threshold: float = 0.01) -> np.ndarray:
    loud = np.flatnonzero(np.abs(x) > threshold)
    if not len(loud):
        return x
    pad = int(0.03 * audio.RATE)
    return x[max(0, loud[0] - pad) : loud[-1] + pad]


def run(lesson: Lesson, build: Path, public_run: Path) -> dict:
    voice = lesson.voice or DEFAULT_VOICE
    samples, times = synthesise(lesson, build / "tts", voice)
    voice_wav = audio.write_wav(public_run / "voice.wav", samples)
    audio.to_mp3(voice_wav, build / f"{lesson.id}-guide.mp3")
    sfx.generate_all(public_run / "sfx")
    total = len(samples) / audio.RATE

    props = timeline.build(lesson, times, timeline.Media(voice="run/voice.wav", voice_duration=total))
    timeline.write(props, build / "props.json")
    (build / "timing.json").write_text(json.dumps({
        "voice": voice, "duration": round(total, 2),
        "beats": [{"scene": lesson.scenes[si].id, "beat": bi + 1, "start": round(t, 2)}
                  for (si, bi, _), t in zip(lesson.all_beats, times)],
    }, indent=2), encoding="utf-8")
    (build / f"{lesson.id}-recording-sheet.html").write_text(recording_sheet(lesson, times), encoding="utf-8")
    return props


def _clock(t: float) -> str:
    return f"{int(t // 60)}:{int(t % 60):02d}"


def recording_sheet(lesson: Lesson, times: list[float]) -> str:
    rows, n = [], 0
    for si, scene in enumerate(lesson.scenes):
        beats = []
        for text in scene.narration:
            beats.append(f'<p><span class="t">{_clock(times[n])}</span>{html.escape(text)}</p>')
            n += 1
        rows.append(
            f'<section><h2><span class="n">{si + 1}</span>{html.escape(scene.id.replace("_", " ").title())}'
            f'<small>{scene.type}</small></h2>{"".join(beats)}</section>'
        )
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{lesson.id} recording sheet</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{{font:20px/1.6 system-ui,Segoe UI,sans-serif;max-width:860px;margin:40px auto;padding:0 24px;color:#14201a;background:#f6f8f7}}
header{{border-left:8px solid #3DB44C;padding:4px 0 4px 18px;margin-bottom:28px}}
h1{{margin:0;font-size:30px}} .sub{{color:#5b6b62}}
.tips{{background:#fff;border-radius:12px;padding:16px 22px;font-size:16px;box-shadow:0 1px 3px #0001}}
section{{background:#fff;border-radius:14px;padding:18px 24px;margin:18px 0;box-shadow:0 1px 3px #0001;break-inside:avoid}}
h2{{font-size:18px;margin:0 0 8px;display:flex;align-items:center;gap:10px;color:#2a7a33}}
h2 small{{margin-left:auto;color:#9aa8a0;font-weight:400}}
.n{{background:#3DB44C;color:#fff;border-radius:50%;width:30px;height:30px;display:inline-grid;place-items:center;font-size:15px}}
p{{margin:8px 0;font-size:24px}} .t{{font:13px monospace;color:#9aa8a0;margin-right:12px;vertical-align:middle}}
</style></head><body>
<header><h1>{html.escape(lesson.id)} &middot; {html.escape(lesson.title)}</h1>
<div class="sub">Recording sheet &middot; WebPenter</div></header>
<div class="tips"><b>How to record</b><ul>
<li>Listen to the guide mp3 (or watch the preview video) once, then record in your own words and pace. Small changes are fine.</li>
<li>Leave a short pause between numbered scenes. If you make a mistake, pause, then say the whole sentence again.</li>
<li>Recording facecam with sound? Then you don't need a separate voice file.</li>
<li>Timestamps show where each line falls in the guide audio.</li></ul></div>
{"".join(rows)}
</body></html>
"""
