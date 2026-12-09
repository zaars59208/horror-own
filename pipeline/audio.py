"""Audio/video helpers built on FFmpeg (cloud only) and NumPy."""

from __future__ import annotations

import json
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np

RATE = 48_000


def _ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if not exe:
        raise RuntimeError("ffmpeg is not installed (it is available in the GitHub Actions runner)")
    return exe


def run(args: list[str]) -> None:
    cmd = [_ffmpeg(), "-hide_banner", "-loglevel", "error", "-y", *args]
    print("  $ ffmpeg " + " ".join(args), flush=True)
    subprocess.run(cmd, check=True)


def probe(path: Path) -> dict:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(path)],
        check=True, capture_output=True, text=True,
    ).stdout
    return json.loads(out)


def has_audio(path: Path) -> bool:
    return any(s.get("codec_type") == "audio" for s in probe(path)["streams"])


def to_wav(src: Path, dst: Path, rate: int = RATE, extra: list[str] | None = None) -> Path:
    """Decode any audio/video file to mono 16-bit WAV."""
    run(["-i", str(src), "-vn", *(extra or []), "-ac", "1", "-ar", str(rate), "-c:a", "pcm_s16le", str(dst)])
    return dst


def clean_voice(src: Path, dst: Path) -> Path:
    """Studio-style clean-up for a home recording: rumble cut, gentle denoise, de-harsh,
    light compression and loudness normalisation to -16 LUFS (YouTube/podcast level)."""
    chain = ",".join([
        "highpass=f=80",
        "lowpass=f=14000",
        "afftdn=nf=-25:tn=1",
        "acompressor=threshold=-21dB:ratio=3:attack=5:release=80:makeup=2",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
    ])
    return to_wav(src, dst, extra=["-af", chain])


def read_wav(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as w:
        rate = w.getframerate()
        frames = w.readframes(w.getnframes())
        channels = w.getnchannels()
    data = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    if channels > 1:
        data = data.reshape(-1, channels).mean(axis=1)
    return data, rate


def write_wav(path: Path, samples: np.ndarray, rate: int = RATE) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(samples, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm.tobytes())
    return path


def duration(path: Path) -> float:
    return float(probe(path)["format"]["duration"])


def trim(src: Path, dst: Path, start: float) -> Path:
    run(["-ss", f"{start:.3f}", "-i", str(src), "-c:a", "pcm_s16le", str(dst)])
    return dst


def to_mp3(src: Path, dst: Path) -> Path:
    run(["-i", str(src), "-c:a", "libmp3lame", "-b:a", "192k", str(dst)])
    return dst


def prepare_facecam(src: Path, dst: Path, start: float, size: int = 540) -> Path:
    """Square, centre-cropped, 30 fps H.264 copy of the facecam starting at ``start`` seconds.
    Phone videos (rotated, variable frame rate, HEVC) all come out the same way."""
    vf = f"crop='min(iw,ih)':'min(iw,ih)',scale={size}:{size},fps=30,format=yuv420p"
    run([
        "-ss", f"{max(0.0, start):.3f}", "-i", str(src), "-an", "-vf", vf,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", str(dst),
    ])
    return dst
