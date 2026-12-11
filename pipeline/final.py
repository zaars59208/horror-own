"""The final cut: your voice, with the story bleeding onto the screen as you say it.

1. Clean the voice (noise, rumble, loudness). A facecam video works too: its sound is used.
2. Transcribe it with faster-whisper to get the time of every word.
3. Check the words against the script (the report says how much of it you read).
4. Write the props for the Remotion render (captions follow your words exactly) and an SRT.
"""

from __future__ import annotations

import json
import os
from difflib import SequenceMatcher
from pathlib import Path

from . import align, audio, sfx, timeline
from .episode import Episode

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


def run(episode: Episode, build: Path, public_run: Path, voice: Path | None, facecam: Path | None) -> dict:
    if not voice and not facecam:
        raise SystemExit("Give a voice recording, a facecam video with sound, or both.")
    if voice is None and facecam is not None and not audio.has_audio(facecam):
        raise SystemExit("The facecam video has no sound and no separate voice file was given.")
    work = build / "work"
    work.mkdir(parents=True, exist_ok=True)
    report: list[str] = [f"# {episode.id} final render report", ""]

    # 1. Clean voice
    raw_source = voice or facecam
    clean = audio.clean_voice(raw_source, work / "voice_clean.wav")

    # 2. Transcribe
    hint = f"{episode.series}. {episode.title}."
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

    # 3. Check against the script
    beats_text = [text for _, _, text in episode.all_beats]
    script_words = align.normalise(" ".join(beats_text))
    heard_words = align.normalise(" ".join(w.text for w in words))
    match = SequenceMatcher(None, script_words, heard_words, autojunk=False)
    matched = sum(b.size for b in match.get_matching_blocks())
    coverage = matched / max(1, len(script_words))
    report += [f"- Recording length: {total:.1f} s (trimmed {t0:.1f} s of silence at the start)",
               f"- Script words matched in your recording: **{coverage:.0%}**"
               + ("  (low: check you recorded the right episode)" if coverage < 0.6 else "")]

    # 4. Props and captions
    sfx.generate_all(public_run / "sfx")
    props = timeline.build(episode, words, "run/voice.wav", total)
    timeline.write(props, build / "props.json")
    cues = align.caption_cues(words, offset=timeline.LEAD_SECONDS)
    (build / f"{episode.id}-captions.srt").write_text(align.to_srt(cues), encoding="utf-8")

    report += [f"- On-screen captions: {len(props['captions'])}, lightning strikes: {len(props['flashes'])}",
               f"- Video length: {props['durationInFrames'] / timeline.FPS:.1f} s"]
    (build / "REPORT.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report), flush=True)
    return props
