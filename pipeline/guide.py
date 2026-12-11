"""The guide: an AI voice (free Microsoft Edge TTS) reading the script, for you to record over.

Output: guide.mp3, a recording sheet (HTML) and the props for a full preview video voiced by
the guide voice (storm, witch and bleeding captions), so you can watch exactly what the
finished episode will look like and feel the pacing before you record.
"""

from __future__ import annotations

import asyncio
import html
import json
from pathlib import Path

import numpy as np

from . import align, audio, sfx, timeline
from .episode import Episode

# A low, calm voice suits a story told in the dark. Any Edge voice works: set "voice" in episode.json.
DEFAULT_VOICE = "en-US-ChristopherNeural"
TTS_RATE, TTS_PITCH = "-14%", "-6Hz"
# Horror pacing: slow, with long silences for the dread to build in.
START_PAD, BEAT_GAP, SCENE_GAP = 0.6, 0.85, 1.8


async def _speak(text: str, voice: str, out: Path) -> list[align.Word]:
    """Speak ``text`` into ``out`` (mp3); returns the time of every word Edge says."""
    import edge_tts  # cloud-only dependency

    for attempt in range(4):
        try:
            try:
                comm = edge_tts.Communicate(text, voice, rate=TTS_RATE, pitch=TTS_PITCH, boundary="WordBoundary")
            except TypeError:  # older edge-tts: word boundaries are the default
                comm = edge_tts.Communicate(text, voice, rate=TTS_RATE, pitch=TTS_PITCH)
            words: list[align.Word] = []
            with open(out, "wb") as fh:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        fh.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        start = chunk["offset"] / 1e7
                        words.append(align.Word(chunk["text"], start, start + chunk["duration"] / 1e7))
            return words
        except Exception as exc:  # network hiccups happen; retry with back-off
            if attempt == 3:
                raise
            print(f"  TTS retry {attempt + 1}: {exc}", flush=True)
            await asyncio.sleep(2 * (attempt + 1))
    return []


def synthesise(episode: Episode, work: Path, voice: str) -> tuple[np.ndarray, list[float], list[align.Word]]:
    """Speak every beat and join them with natural pauses.

    Returns (samples, beat start times, every word of the script with its time)."""
    work.mkdir(parents=True, exist_ok=True)
    pieces: list[np.ndarray] = [np.zeros(int(START_PAD * audio.RATE), dtype=np.float32)]
    times: list[float] = []
    words: list[align.Word] = []
    cursor = START_PAD
    beats = episode.all_beats
    for n, (si, bi, text) in enumerate(beats):
        print(f"[tts] {n + 1}/{len(beats)} {episode.scenes[si].id}#{bi + 1}", flush=True)
        mp3 = work / f"beat_{n:03d}.mp3"
        heard = asyncio.run(_speak(text, voice, mp3))
        samples, _ = audio.read_wav(audio.to_wav(mp3, work / f"beat_{n:03d}.wav"))
        samples, cut = _trim_silence(samples)
        length = len(samples) / audio.RATE
        tokens = text.split()
        if heard:
            heard = [align.Word(w.text, w.start - cut, w.end - cut) for w in heard]
        else:  # no word timings from the service: spread the words by their length
            heard = _spread(tokens, length)
        words += [align.Word(w.text, w.start + cursor, w.end + cursor)
                  for w in align.word_times(tokens, heard, length)]
        times.append(cursor)
        pieces.append(samples)
        cursor += length
        last = n + 1 == len(beats)
        gap = 0.0 if last else (SCENE_GAP if beats[n + 1][0] != si else BEAT_GAP)
        pieces.append(np.zeros(int(gap * audio.RATE), dtype=np.float32))
        cursor += gap
    return np.concatenate(pieces), times, words


def _spread(tokens: list[str], length: float) -> list[align.Word]:
    weights = np.array([len(t) + 2 for t in tokens], dtype=float)
    edges = np.concatenate([[0.0], np.cumsum(weights)]) / weights.sum() * length
    return [align.Word(t, float(a), float(b)) for t, a, b in zip(tokens, edges[:-1], edges[1:])]


def _trim_silence(x: np.ndarray, threshold: float = 0.01) -> tuple[np.ndarray, float]:
    """Cut the silence around a clip; returns (clip, seconds cut from the start)."""
    loud = np.flatnonzero(np.abs(x) > threshold)
    if not len(loud):
        return x, 0.0
    pad = int(0.03 * audio.RATE)
    start = max(0, loud[0] - pad)
    return x[start : loud[-1] + pad], start / audio.RATE


def run(episode: Episode, build: Path, public_run: Path) -> dict:
    voice = episode.voice or DEFAULT_VOICE
    samples, times, words = synthesise(episode, build / "tts", voice)
    voice_wav = audio.write_wav(public_run / "voice.wav", samples)
    audio.to_mp3(voice_wav, build / f"{episode.id}-guide.mp3")
    sfx.generate_all(public_run / "sfx")
    total = len(samples) / audio.RATE

    props = timeline.build(episode, words, "run/voice.wav", total)
    timeline.write(props, build / "props.json")
    cues = align.caption_cues(words, offset=timeline.LEAD_SECONDS)
    (build / f"{episode.id}-captions.srt").write_text(align.to_srt(cues), encoding="utf-8")
    (build / "timing.json").write_text(json.dumps({
        "voice": voice, "duration": round(total, 2),
        "beats": [{"scene": episode.scenes[si].id, "beat": bi + 1, "start": round(t, 2)}
                  for (si, bi, _), t in zip(episode.all_beats, times)],
    }, indent=2), encoding="utf-8")
    (build / f"{episode.id}-recording-sheet.html").write_text(recording_sheet(episode, times), encoding="utf-8")
    return props


def _clock(t: float) -> str:
    return f"{int(t // 60)}:{int(t % 60):02d}"


def recording_sheet(episode: Episode, times: list[float]) -> str:
    rows, n = [], 0
    for si, scene in enumerate(episode.scenes):
        beats = []
        for text in scene.narration:
            beats.append(f'<p><span class="t">{_clock(times[n])}</span>{html.escape(text)}</p>')
            n += 1
        rows.append(
            f'<section><h2><span class="n">{si + 1}</span>{html.escape(scene.id.replace("_", " ").title())}'
            f'<small>{scene.type}</small></h2>{"".join(beats)}</section>'
        )
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{episode.id} recording sheet</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{{font:20px/1.6 Georgia,serif;max-width:860px;margin:40px auto;padding:0 24px;color:#e8e0d0;background:#09080a}}
header{{border-left:8px solid #B3122A;padding:4px 0 4px 18px;margin-bottom:28px}}
h1{{margin:0;font-size:32px;letter-spacing:.5px}} .sub{{color:#9a8f86}}
.tips{{background:#141013;border:1px solid #2b1a1d;font-family:system-ui,Segoe UI,sans-serif;border-radius:12px;padding:16px 22px;font-size:16px}}
.tips b{{color:#E0394E}}
section{{background:#121013;border:1px solid #261a1c;border-radius:14px;padding:18px 24px;margin:18px 0;break-inside:avoid}}
h2{{font-size:18px;margin:0 0 8px;display:flex;align-items:center;gap:10px;color:#E0394E;text-transform:uppercase;letter-spacing:2px;font-family:system-ui,Segoe UI,sans-serif}}
h2 small{{margin-left:auto;color:#6f6a60;font-weight:400;letter-spacing:0;text-transform:none}}
.n{{background:linear-gradient(135deg,#E0394E,#6E0A14);color:#f4ece0;border-radius:50%;width:30px;height:30px;display:inline-grid;place-items:center;font-size:15px;letter-spacing:0}}
p{{margin:10px 0;font-size:25px}} .t{{font:13px monospace;color:#6f6a60;margin-right:12px;vertical-align:middle}}
@media print{{body{{background:#fff;color:#111}} section,.tips{{background:#fff;border-color:#ddd}}}}
</style></head><body>
<header><h1>{html.escape(episode.id)} &middot; {html.escape(episode.title)}</h1>
<div class="sub">Recording sheet &middot; {html.escape(episode.series)}</div></header>
<div class="tips"><b>How to deliver it</b><ul>
<li>Listen to the guide mp3 (or watch the preview) once, then tell it <b>your</b> way, as if it happened to you.</li>
<li>Record at night, in a quiet room, close to the mic. Speak <b>low and slow</b>: you are telling a secret, not giving a speech.</li>
<li><b>Pause before the scare.</b> Silence is where the fear lives. Drop almost to a whisper on the quiet lines, then land the last line flat and still.</li>
<li>Leave a short pause between numbered scenes. If you stumble, pause, then say the whole sentence again.</li>
<li>Recording facecam with sound? Then you don't need a separate voice file.</li>
<li>Timestamps show where each line falls in the guide audio.</li></ul></div>
{"".join(rows)}
</body></html>
"""
