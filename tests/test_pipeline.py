import numpy as np
import pytest

from pipeline import align, episode, sfx, timeline


def words_for(text: str, start: float = 0.0, step: float = 0.4) -> list[align.Word]:
    out = []
    for i, w in enumerate(text.split()):
        out.append(align.Word(w, start + i * step, start + i * step + 0.3))
    return out


def test_all_episodes_valid():
    for d in episode.EPISODES_DIR.iterdir():
        if (d / "episode.json").exists():
            episode.load(d.name)


def test_validation_messages():
    bad = {"id": "X1", "title": "t", "scenes": [{"id": "Bad Id", "type": "nope", "data": {}, "narration": []}]}
    problems = episode.validate(bad)
    assert any("S01E01" in p for p in problems)
    assert any("unknown type" in p for p in problems)


def test_alignment_exact_reading():
    beats = ["Hello and welcome to the course.", "Today we talk about discipline.", "Thanks for watching."]
    words = words_for(" ".join(beats), start=1.0)
    times = align.beat_start_times(beats, words, total=20)
    assert times[0] == pytest.approx(1.0)
    assert times[1] == pytest.approx(1.0 + 6 * 0.4)
    assert times[2] == pytest.approx(1.0 + 11 * 0.4)


def test_alignment_tolerates_ad_libs_and_pauses():
    beats = ["First we open the stock module.", "Then we create an item called brake pads.", "Finally we save it."]
    spoken = (words_for("Okay so first we open the stock module", 0.0)
              + words_for("um then we create a new item called brake pads", 10.0)
              + words_for("and finally we save it", 25.0))
    times = align.beat_start_times(beats, spoken, total=30)
    assert times[0] == pytest.approx(0.8, abs=0.5)
    assert times[1] == pytest.approx(10.4, abs=0.6)
    assert times[2] == pytest.approx(25.4, abs=0.6)


def test_alignment_skipped_beat_is_interpolated_and_monotonic():
    beats = ["one two three four", "five six seven eight", "nine ten eleven twelve"]
    spoken = words_for("one two three four", 0) + words_for("nine ten eleven twelve", 10)
    times = align.beat_start_times(beats, spoken, total=15)
    assert times[0] < times[1] < times[2]
    assert 1.0 < times[1] < 10.0


def test_srt_format():
    cues = align.caption_cues(words_for("Hello there. This is a test."), offset=3.0)
    srt = align.to_srt(cues)
    assert srt.startswith("1\n00:00:03,000 --> ")
    assert "Hello there." in srt and "2\n" in srt


def test_horror_scene_rules():
    base = {"id": "S01E02", "title": "t", "scenes": []}
    def check(stype, data):
        raw = dict(base, scenes=[{"id": "s", "type": stype, "data": data, "narration": ["a"]}])
        return episode.validate(raw)
    assert check("punch", {"items": [{"title": "Knock."}]}) == []
    assert any("exactly 2" in p for p in check("contrast", {"items": [{"title": "a"}]}))
    assert any("must be a number" in p for p in check("number", {"value": "37"}))
    assert any("tone" in p for p in check("callout", {"title": "x", "text": "y", "tone": "action"}))
    assert check("callout", {"title": "x", "text": "y", "tone": "secret"}) == []
    assert check("quote", {"text": "Open the door.", "author": "The voice"}) == []
    assert check("note", {"items": [{"title": "1. Lock the door."}]}) == []
    assert check("chat", {"items": [{"title": "hi", "from": "me"}, {"title": "who is this"}]}) == []
    assert any("from must be" in p for p in check("chat", {"items": [{"title": "hi", "from": "mom"}]}))


def test_captions_are_five_to_seven_words():
    text = ("Some places are cheap because they're old. Some places are cheap because they're far "
            "from everything. And some places are cheap because of what happens there after three "
            "in the morning. Let's begin.")
    chunks = align.chunk_words(words_for(text))
    assert [w.text for c in chunks for w in c] == text.split()
    assert all(5 <= len(c) <= 9 for c in chunks)
    assert sum(5 <= len(c) <= 7 for c in chunks) >= len(chunks) - 1
    assert chunks[0][-1].text == "old."  # breaks at the sentence end once it has 5 words


def test_caption_breaks_at_pauses_and_short_tails():
    spoken = words_for("one two three four five", 0) + words_for("six seven eight", 10)
    chunks = align.chunk_words(spoken)
    assert [len(c) for c in chunks] == [8]  # a 3-word tail merges back
    many = words_for(" ".join(f"w{i}" for i in range(12)))
    assert [len(c) for c in align.chunk_words(many)] == [7, 5]
    assert align.chunk_words([]) == []


def test_word_times_follow_tts_words():
    tokens = "I was twenty-six, broke, and tired.".split()
    heard = [align.Word(t, 0.5 * i, 0.5 * i + 0.4) for i, t in
             enumerate(["I", "was", "twenty", "six", "broke", "and", "tired"])]
    out = align.word_times(tokens, heard, total=4.0)
    assert [w.text for w in out] == tokens
    assert [round(w.start, 2) for w in out] == [0.0, 0.5, 1.0, 2.0, 2.5, 3.0]


def test_timeline_build():
    les = episode.load("S01E01")
    words = words_for(" ".join(b for _, _, b in les.all_beats), start=0.6)
    props = timeline.build(les, words, "run/voice.wav", words[-1].end + 0.5)
    caps, total = props["captions"], props["durationInFrames"]
    assert props["voice"]["from"] == timeline.f(timeline.LEAD_SECONDS)
    assert sum(len(c["words"]) for c in caps) == len(words)
    for a, b in zip(caps, caps[1:]):
        assert a["from"] < a["to"] <= b["from"]
        assert [w["from"] for w in a["words"]] == sorted(w["from"] for w in a["words"])
        assert a["from"] <= a["words"][0]["from"]
    flashes = props["flashes"]
    assert flashes[0]["from"] < props["voice"]["from"] and flashes[-1]["from"] < total
    gaps = [b["from"] - a["from"] for a, b in zip(flashes, flashes[1:-1])]
    assert all(g >= timeline.f(timeline.FLASH_GAP[0] * 0.7) for g in gaps)
    # one thunder clap on every flash
    assert [s["from"] for s in props["sfx"]] == [fl["from"] for fl in flashes]
    assert all(s["src"].split("/")[-1][:-4] in sfx.EFFECTS for s in props["sfx"])


def test_rain_loops_seamlessly_and_thunder_is_clean():
    x = sfx.rain(seconds=4.0)
    assert np.isfinite(x).all() and 0.5 < np.abs(x).max() <= 0.95
    # the loop point is no louder a jump than any other sample-to-sample step
    steps = np.abs(np.diff(x))
    assert abs(float(x[0] - x[-1])) <= steps.max()
    for i in range(sfx.THUNDER_VARIANTS):
        t = sfx.thunder(i)
        r = sfx.RATE
        assert np.isfinite(t).all() and 0.5 < np.abs(t).max() <= 0.95
        early = np.sqrt(np.mean(t[: int(0.4 * r)] ** 2))
        late = np.sqrt(np.mean(t[-int(1.0 * r):] ** 2))
        assert early > 5 * late  # the crack is right on the flash, then it dies away


def test_render_chunks_cover_every_frame():
    from pipeline import assemble
    for total in (1, 900, 1200, 1201, 14_400, 90_000):
        parts = assemble.chunks(total)
        frames = [tuple(map(int, c.split("-"))) for c in parts]
        assert frames[0][0] == 0 and frames[-1][1] == total - 1
        assert all(b[0] == a[1] + 1 and a[0] <= a[1] for a, b in zip(frames, frames[1:]))
        assert len(parts) <= assemble.MAX_CHUNKS


def test_mixdown_places_voice_rain_and_thunder(tmp_path):
    from pipeline import assemble, audio
    rate = audio.RATE
    (tmp_path / "run" / "sfx").mkdir(parents=True)
    audio.write_wav(tmp_path / "run" / "voice.wav", np.full(rate, 0.5, dtype=np.float32))
    audio.write_wav(tmp_path / "run" / "sfx" / "rain.wav", np.full(rate // 2, 0.1, dtype=np.float32))
    audio.write_wav(tmp_path / "run" / "sfx" / "thunder0.wav", np.full(rate * 20, 0.2, dtype=np.float32))
    props = {"fps": 30, "durationInFrames": 360,
             "voice": {"src": "run/voice.wav", "from": 60},
             "rain": {"src": "run/sfx/rain.wav", "volume": 0.5},
             "sfx": [{"src": "run/sfx/thunder0.wav", "from": 30, "volume": 0.5}]}
    x = assemble.mixdown(props, tmp_path)
    at = lambda s: float(x[int(s * rate)])
    assert len(x) == 12 * rate
    assert at(0.0) == pytest.approx(0.0, abs=1e-3)           # rain fades in
    assert at(0.9) == pytest.approx(0.05, abs=2e-3)          # rain only (looped)
    assert at(1.5) == pytest.approx(0.05 + 0.1, abs=2e-3)    # + thunder
    assert at(2.5) == pytest.approx(0.05 + 0.1 + 0.5, abs=3e-3)  # + voice
    assert at(9.5) == pytest.approx(0.05, abs=2e-3)          # thunder stops after 8 s


def test_tone_directions():
    from pipeline import tone
    les = episode.load("S01E01")
    for sc in les.scenes:
        dirs = tone.for_scene(sc.type, sc.narration, sc.tones)
        assert len(dirs) == len(sc.narration) and all(d["mood"] in tone.MOODS for d in dirs)
    # suggestions when a story has no tones of its own
    assert tone.suggest("punch", "Then my mother's voice whispered: I know you're awake.", 3, 4)["mood"] == "whisper"
    assert tone.suggest("punch", "Then it knocked. Once.", 1, 4)["mood"] == "sudden"
    assert tone.suggest("callout", "It said: the last tenant did.", 1, 2)["mood"] in ("character", "flat")
    assert tone.suggest("title", "Welcome in.", 0, 2)["mood"] == "warm"
    assert tone.suggest("outro", "Sleep well.", 1, 2)["mood"] == "closing"
    assert [p for _, p in tone.pauses("I found it. And I did everything right. Almost everything.")] == [False, True, False]


def test_tone_validation():
    base = {"id": "S01E02", "title": "t"}
    scene = {"id": "s", "type": "title", "data": {"title": "x"}, "narration": ["a", "b"]}
    ok = dict(base, scenes=[dict(scene, tones=[{"mood": "warm", "tip": "smile"}, None])])
    assert episode.validate(ok) == []
    bad = dict(base, scenes=[dict(scene, tones=[{"mood": "angry"}])])
    assert any("needs a mood" in p for p in episode.validate(bad))
    long = dict(base, scenes=[dict(scene, tones=[None, None, None])])
    assert any("at most one entry" in p for p in episode.validate(long))
