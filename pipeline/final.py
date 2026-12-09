"""The final cut: your voice + facecam, matched to the script.

1. Clean the voice (noise, rumble, loudness).
2. Transcribe it with faster-whisper to get the time of every word.
3. Match those words to the script so each scene and bullet appears when you say it.
4. Line up the facecam with the voice using the camera's own microphone track.
5. Write captions (SRT) for YouTube and the props for the Remotion render.
"""

from __future__ import annotations

import json
import os
from difflib import SequenceMatcher
from pathlib import Path

from . import align, audio, sfx, sync, timeline
from .lesson import Lesson

WHISPER_MODEL = os.environ.get("WHISPER_MODEL", "small.en")


def transcribe(wav: Path, hint: str) -> list[align.Word]:
    from faster_whisper import WhisperModel  # cloud-only dependency

    model = WhisperModel(WHISPER_MODEL, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(
        str(wav), language="en", word_timestamps=True, vad_filter=True,
        initial_prompt=hint, beam_size=5,
    )
    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append(align.Word(w.word.strip(), float(w.start), float(w.end)))
    return words


def run(lesson: Lesson, build: Path, public_run: Path, voice: Path | None, facecam: Path | None) -> dict:
    if not voice and not facecam:
        raise SystemExit("Give a voice recording, a facecam video with sound, or both.")
    if voice is None and facecam is not None and not audio.has_audio(facecam):
        raise SystemExit("The facecam video has no sound and no separate voice file was given.")
    work = build / "work"
    work.mkdir(parents=True, exist_ok=True)
    report: list[str] = [f"# {lesson.id} final render report", ""]

    # 1. Clean voice
    raw_source = voice or facecam
    clean = audio.clean_voice(raw_source, work / "voice_clean.wav")

    # 2. Transcribe
    hint = f"WebPenter, ERPNext, Frappe. {lesson.title}."
    print(f"[whisper] transcribing with {WHISPER_MODEL} ...", flush=True)
    words = transcribe(clean, hint)
    if not words:
        raise SystemExit("No speech was found in the recording.")

    # Trim silence before the first word
    t0 = max(0.0, words[0].start - 0.6)
    voice_wav = audio.trim(clean, public_run / "voice.wav", t0)
    words = [align.Word(w.text, w.start - t0, w.end - t0) for w in words]
    total = audio.duration(voice_wav)
    (build / "words.json").write_text(json.dumps([w.__dict__ for w in words], indent=1), encoding="utf-8")

    # 3. Match to script
    beats_text = [text for _, _, text in lesson.all_beats]
    times = align.beat_start_times(beats_text, words, total)
    script_words = align.normalise(" ".join(beats_text))
    heard_words = align.normalise(" ".join(w.text for w in words))
    match = SequenceMatcher(None, script_words, heard_words, autojunk=False)
    matched = sum(b.size for b in match.get_matching_blocks())
    coverage = matched / max(1, len(script_words))
    report += [f"- Recording length: {total:.1f} s (trimmed {t0:.1f} s of silence at the start)",
               f"- Script words matched in your recording: **{coverage:.0%}**"
               + ("  (low: check you recorded the right lesson)" if coverage < 0.6 else "")]

    # 4. Facecam
    media = timeline.Media(voice="run/voice.wav", voice_duration=total)
    if facecam:
        offset, confidence = 0.0, None
        if voice is not None:
            if audio.has_audio(facecam):
                v, rate = audio.read_wav(audio.to_wav(clean, work / "v8k.wav", rate=8000, extra=["-t", "240"]))
                c, _ = audio.read_wav(audio.to_wav(facecam, work / "c8k.wav", rate=8000, extra=["-t", "240"]))
                offset, confidence = sync.find_offset(v, c, rate)
            else:
                report.append("- WARNING: facecam has no sound, so it was assumed to start with the voice.")
        cam_start = t0 + offset
        delay = 0.0
        if cam_start < 0:
            delay, cam_start = -cam_start, 0.0
        audio.prepare_facecam(facecam, public_run / "facecam.mp4", cam_start)
        media.facecam, media.facecam_delay = "run/facecam.mp4", delay
        report.append(f"- Facecam offset vs voice: {offset:+.2f} s"
                      + (f" (sync confidence {confidence:.2f}; under 1.3 means please check lip-sync)"
                         if confidence is not None else " (same file as the voice)"))

    music = sorted(Path(public_run.parent / "music").glob("*.mp3")) if (public_run.parent / "music").exists() else []
    if music:
        media.music = f"music/{music[0].name}"

    sfx.generate_all(public_run / "sfx")
    props = timeline.build(lesson, times, media)
    timeline.write(props, build / "props.json")

    # 5. Captions on the video's own timeline
    cues = align.caption_cues(words, offset=timeline.INTRO_SECONDS)
    (build / f"{lesson.id}-captions.srt").write_text(align.to_srt(cues), encoding="utf-8")

    report += ["", "| # | Scene | Starts at |", "|---|---|---|"]
    for k, s in enumerate(props["scenes"]):
        report.append(f"| {k + 1} | {s['id']} | {s['from'] / timeline.FPS:.1f} s |")
    (build / "REPORT.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report), flush=True)
    return props
