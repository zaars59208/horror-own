"""Voice direction for the recording sheet: how to say each beat.

Every beat gets a *mood* (one of MOODS, each with a colour and a general rule for that delivery)
and a *tip* for that exact line. Write your own in episode.json with an optional ``tones`` list
next to ``narration`` (one entry per beat, or null to let the pipeline suggest one):

    "tones": [
      {"mood": "warm", "tip": "Smile a little. You're inviting them in."},
      null
    ]

Beats without one get a suggestion from the scene type and the words in the line.
"""

from __future__ import annotations

import re

# mood -> (label, colour, how to deliver it)
MOODS: dict[str, tuple[str, str, str]] = {
    "warm": ("Warm", "#C9A86A",
             "Close to the mic, relaxed, a little smile in the voice. Like telling a story by a fire."),
    "calm": ("Matter-of-fact", "#8FA3B8",
             "Plain and steady, no drama. Normal things said normally make the strange parts land harder."),
    "uneasy": ("Uneasy", "#B59A4A",
               "Slow down. Let sentences trail off. You don't like where this is going yet."),
    "reading": ("Reading aloud", "#A0957F",
                "Read the words as if you're holding the paper: careful, measured, a beat after each one."),
    "tense": ("Tense", "#C7733A",
              "Quieter and tighter, shorter breaths. Each line a little slower than the last."),
    "hushed": ("Hushed", "#7E8FB0",
               "Drop your volume right down, lean in to the mic. As if something might hear you."),
    "whisper": ("Whisper", "#9C7FB8",
                "A real whisper: breath, almost no voice. Get very close to the mic and slow right down."),
    "character": ("Character voice", "#C46A9A",
                  "Become the other speaker: change your pitch and rhythm, then step back out into your own voice."),
    "shaken": ("Shaken", "#D0574F",
               "Faster, breathy, a slight tremble. You're scared and trying to hold it together."),
    "dread": ("Dread", "#B3122A",
              "Low, slow, heavy. Leave long silences. The fear is in the pauses, not the volume."),
    "sudden": ("Sudden", "#E5303F",
               "Hit the key word harder and sharper than anything before it, then drop straight back to quiet."),
    "flat": ("Flat and still", "#E8E0D0",
             "The scare line. Pause first. Then say it completely flat: no emotion, no volume. Let it sit."),
    "haunted": ("Haunted", "#6F8F86",
                "Looking back. Tired and quiet, as if you've told yourself this a thousand times."),
    "closing": ("Closing", "#9A8F86",
                "Slow everything down. Soft and close. The last words almost a whisper, then silence."),
}

_SCENE_DEFAULT = {
    "title": "warm", "statement": "calm", "number": "calm", "note": "reading", "steps": "tense",
    "quote": "hushed", "chat": "shaken", "punch": "dread", "grid": "haunted", "callout": "dread",
    "contrast": "haunted", "bullets": "calm", "outro": "closing",
}

_SUDDEN = re.compile(r"\b(knock(ed|s)?|bang(ed)?|slam(med)?|scream(ed)?|shook|crash(ed)?|smash(ed)?)\b", re.I)
_WHISPER = re.compile(r"\bwhisper(ed|ing|s)?\b", re.I)
_SPEECH = re.compile(r"[\"“][^\"”]+[\"”]|:\s+[A-Z][^.?!]*[.?!]")


def suggest(scene_type: str, text: str, beat: int, beats: int) -> dict:
    """A best guess at how to deliver one beat, from the scene type and the words in it."""
    last = beat == beats - 1
    sentences = [s for s in re.split(r"(?<=[.?!])\s+", text.strip()) if s]
    if _WHISPER.search(text):
        return {"mood": "whisper", "tip": "Whisper the quoted words themselves; say the lead-in in your low storytelling voice."}
    if _SPEECH.search(text) and scene_type in ("quote", "chat", "punch", "callout"):
        return {"mood": "character", "tip": "Change voice for the words someone (or something) else says; your own words stay low."}
    if _SUDDEN.search(text) and scene_type in ("punch", "steps", "quote", "grid"):
        word = _SUDDEN.search(text).group(0)
        return {"mood": "sudden", "tip": f"Hit “{word}” hard, then fall back to almost nothing."}
    if last and scene_type in ("punch", "callout") or (len(sentences[-1].split()) <= 4 and scene_type in ("punch", "callout", "grid")):
        return {"mood": "flat", "tip": f"Pause before “{sentences[-1]}” and say it with no emotion at all."}
    if text.rstrip().endswith("?"):
        return {"mood": "uneasy", "tip": "Let the question hang: don't drop your pitch at the end, and leave a silence after."}
    if text.rstrip().endswith(("...", "…")):
        return {"mood": "hushed", "tip": "Trail off and leave a long silence: the next line is the reveal."}
    mood = _SCENE_DEFAULT.get(scene_type, "calm")
    if scene_type == "outro" and last:
        return {"mood": "closing", "tip": "Slow right down; the very last words barely above a whisper."}
    if beat == 0 and scene_type != "title" and mood not in ("calm", "warm"):
        return {"mood": mood, "tip": "Ease into it: start this part a touch quieter than you ended the last one."}
    return {"mood": mood, "tip": ""}


def for_scene(scene_type: str, narration: list[str], tones: list | None) -> list[dict]:
    """The direction for every beat of a scene: what the script says, else a suggestion."""
    out = []
    for i, text in enumerate(narration):
        given = tones[i] if tones and i < len(tones) else None
        if given:
            out.append({"mood": given["mood"], "tip": given.get("tip", ""), "suggested": False})
        else:
            out.append({**suggest(scene_type, text, i, len(narration)), "suggested": True})
    return out


def pauses(text: str) -> list[tuple[str, bool]]:
    """Split a beat into (sentence, pause_after) pieces: a pause mark goes before a short,
    punchy sentence that follows a longer one, and after an ellipsis."""
    sentences = [s for s in re.split(r"(?<=[.?!…])\s+", text.strip()) if s]
    out = []
    for k, s in enumerate(sentences):
        nxt = sentences[k + 1] if k + 1 < len(sentences) else None
        pause = bool(nxt) and (
            s.endswith(("...", "…")) or (len(nxt.split()) <= 4 and len(s.split()) > len(nxt.split()))
        )
        out.append((s, pause))
    return out
