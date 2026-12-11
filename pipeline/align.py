"""Match your recorded voice to the script.

Whisper gives the time of every word you said. We line those words up with the script's words
(difflib finds the longest matching runs, so ad-libs, skipped words and small mistakes are
fine), then read off when each narration beat starts. Beats with no matched word are placed
proportionally between their neighbours.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from difflib import SequenceMatcher

_WORD = re.compile(r"[a-z0-9]+")


@dataclass
class Word:
    text: str
    start: float
    end: float


def normalise(text: str) -> list[str]:
    text = text.lower().replace("’", "'").replace("'", "")
    return _WORD.findall(text)


def beat_start_times(beats: list[str], words: list[Word], total: float) -> list[float]:
    """Start time (seconds) of every beat, in order. ``total`` is the recording length."""
    script: list[tuple[str, int]] = []  # (word, beat index)
    for bi, beat in enumerate(beats):
        script.extend((w, bi) for w in normalise(beat))

    heard: list[tuple[str, float]] = []  # (word, start time)
    for w in words:
        heard.extend((t, w.start) for t in normalise(w.text))

    matched_time: dict[int, float] = {}
    if script and heard:
        sm = SequenceMatcher(None, [w for w, _ in script], [w for w, _ in heard], autojunk=False)
        for block in sm.get_matching_blocks():
            # Ignore lone 1-word matches of very common words; they are often accidental.
            if block.size == 1 and len(script[block.a][0]) <= 3:
                continue
            for k in range(block.size):
                matched_time[block.a + k] = heard[block.b + k][1]

    # First word index of each beat, and the time of the first matched word in the beat.
    first_index: list[int] = []
    idx = 0
    for beat in beats:
        first_index.append(idx)
        idx += len(normalise(beat))
    n_words = max(idx, 1)

    times: list[float | None] = []
    for bi in range(len(beats)):
        lo = first_index[bi]
        hi = first_index[bi + 1] if bi + 1 < len(beats) else idx
        found = None
        for k in range(lo, hi):
            if k in matched_time:
                # Extrapolate back to the beat's first word (~0.35 s per word).
                found = max(0.0, matched_time[k] - 0.35 * (k - lo))
                break
        times.append(found)

    return _fill_gaps(times, first_index, n_words, total)


def _fill_gaps(times: list[float | None], first_index: list[int], n_words: int, total: float) -> list[float]:
    """Interpolate missing beat times by word position and force them to increase."""
    known = [(first_index[i], t) for i, t in enumerate(times) if t is not None]
    anchors = [(0, 0.0)] + known + [(n_words, total)]
    out: list[float] = []
    for i, t in enumerate(times):
        if t is None:
            pos = first_index[i]
            left = max((a for a in anchors if a[0] <= pos), key=lambda a: a[0])
            right = min((a for a in anchors if a[0] >= pos), key=lambda a: a[0])
            if right[0] == left[0]:
                t = left[1]
            else:
                t = left[1] + (right[1] - left[1]) * (pos - left[0]) / (right[0] - left[0])
        out.append(t)
    for i in range(1, len(out)):
        out[i] = max(out[i], out[i - 1] + 0.2)
    return out


def caption_cues(words: list[Word], offset: float = 0.0, max_chars: int = 42, max_secs: float = 4.0) -> list[tuple[float, float, str]]:
    """Group words into subtitle cues (start, end, text), shifted by ``offset`` seconds."""
    cues: list[tuple[float, float, str]] = []
    cur: list[Word] = []

    def flush() -> None:
        if cur:
            text = " ".join(w.text.strip() for w in cur).strip()
            cues.append((cur[0].start + offset, cur[-1].end + offset, text))
            cur.clear()

    for w in words:
        if cur:
            text_len = len(" ".join(x.text.strip() for x in cur)) + 1 + len(w.text.strip())
            gap = w.start - cur[-1].end
            if text_len > max_chars or w.end - cur[0].start > max_secs or gap > 0.7:
                flush()
        cur.append(w)
        if w.text.strip().endswith((".", "?", "!")):
            flush()
    flush()
    return cues


def to_srt(cues: list[tuple[float, float, str]]) -> str:
    def ts(t: float) -> str:
        ms = int(round(max(t, 0) * 1000))
        h, ms = divmod(ms, 3_600_000)
        m, ms = divmod(ms, 60_000)
        s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    return "\n".join(f"{i}\n{ts(a)} --> {ts(b)}\n{text}\n" for i, (a, b, text) in enumerate(cues, 1))


def chunk_words(words: list[Word], low: int = 5, high: int = 7, pause: float = 0.6) -> list[list[Word]]:
    """Group words into on-screen captions of ``low``-``high`` words, following the voice.

    A caption ends at a sentence end or a pause once it has ``low`` words, and always at
    ``high``. A short leftover is merged into the previous caption when that stays readable
    (at most ``high`` + 2 words), otherwise the two are split evenly."""
    chunks: list[list[Word]] = []
    cur: list[Word] = []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        sentence_end = w.text.strip().endswith((".", "?", "!", ",", ";", ":", "…"))
        long_pause = nxt is not None and nxt.start - w.end > pause
        if len(cur) >= high or (len(cur) >= low and (sentence_end or long_pause)):
            chunks.append(cur)
            cur = []
    if cur and len(cur) < low and chunks:
        both = chunks.pop() + cur
        if len(both) <= high + 2:
            chunks.append(both)
        else:
            half = (len(both) + 1) // 2
            chunks += [both[:half], both[half:]]
    elif cur:
        chunks.append(cur)
    return chunks


def word_times(tokens: list[str], heard: list[Word], total: float) -> list[Word]:
    """Times for every script token (word with its punctuation), from recognised/TTS words."""
    starts = beat_start_times(tokens, heard, total)
    out = []
    for k, (tok, start) in enumerate(zip(tokens, starts)):
        end = starts[k + 1] - 0.05 if k + 1 < len(starts) else min(total, start + 0.6)
        out.append(Word(tok, start, max(start + 0.1, end)))
    return out
