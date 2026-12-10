import numpy as np
import pytest

from pipeline import align, episode, music, sfx, sync, timeline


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


def test_sync_finds_offset():
    rng = np.random.default_rng(1)
    rate = 8000
    speech = np.repeat(rng.random(400) > 0.5, rate // 20) * rng.standard_normal(400 * rate // 20) * 0.5
    voice = speech
    cam = np.concatenate([np.zeros(int(2.5 * rate)), speech * 0.3]) + rng.standard_normal(int(2.5 * rate) + len(speech)) * 0.01
    offset, _ = sync.find_offset(voice.astype(np.float32), cam.astype(np.float32), rate)
    assert offset == pytest.approx(2.5, abs=0.02)


def test_reveal_frames():
    assert timeline.reveal_frames(3, [10, 50, 90, 130], 200) == [50, 90, 130]
    grouped = timeline.reveal_frames(6, [10, 100, 300], 500)
    assert grouped == sorted(grouped) and grouped[0] == 100 and grouped[3] == 300
    assert len(timeline.reveal_frames(4, [10], 300)) == 4


def test_timeline_build_is_consistent():
    les = episode.load("S01E01")
    n = len(les.all_beats)
    times = [1.0 + 3.0 * i for i in range(n)]
    props = timeline.build(les, times, timeline.Media(voice="run/voice.wav", voice_duration=times[-1] + 3))
    scenes = props["scenes"]
    assert scenes[0]["from"] == props["introFrames"]
    for a, b in zip(scenes, scenes[1:]):
        assert a["from"] + a["durationInFrames"] == b["from"]
        assert all(0 <= r < a["durationInFrames"] for r in a["reveals"])
    assert props["durationInFrames"] > scenes[-1]["from"] + scenes[-1]["durationInFrames"]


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


def test_sound_design_cues():
    les = episode.load("S01E01")
    times = [1.0 + 3.0 * i for i in range(len(les.all_beats))]
    props = timeline.build(les, times, timeline.Media(voice="run/voice.wav", voice_duration=times[-1] + 3))
    names = [s["src"].split("/")[-1] for s in props["sfx"]]
    assert {"boom.wav", "impact.wav", "whoosh.wav", "toll0.wav", "whisper.wav", "stinger.wav",
            "ping.wav", "type.wav", "heartbeat.wav"} <= set(names)
    assert all(n[:-4] in sfx.EFFECTS for n in names)
    assert all(0 <= s["from"] < props["durationInFrames"] for s in props["sfx"])
    punch = next(s for s in props["scenes"] if s["type"] == "punch")
    hits = {s["from"]: s["src"].split("/")[-1] for s in props["sfx"] if s["src"].endswith(("impact.wav", "stinger.wav"))}
    assert [hits.get(punch["from"] + r) for r in punch["reveals"]] == ["impact.wav", "impact.wav", "stinger.wav"]


def test_effects_are_clean():
    for name, fn in sfx.EFFECTS.items():
        x = fn()
        assert 0.2 < np.abs(x).max() <= 0.95, name
        assert np.isfinite(x).all(), name


def test_score_length_and_ducking():
    rate = 48_000
    voice = np.zeros(int(12 * rate), dtype=np.float32)
    voice[4 * rate : 8 * rate] = 0.3 * np.sin(np.arange(4 * rate) * 2 * np.pi * 200 / rate)
    x = music.score(total=16.0, intro=2.0, end_card=12.0, voice=voice, voice_rate=rate, voice_offset=2.0)
    r = music.MUSIC_RATE
    assert len(x) == int(16.0 * r)
    assert np.abs(x).max() < 1.0
    rms = lambda a, b: np.sqrt(np.mean(x[int(a * r) : int(b * r)] ** 2))
    assert rms(7.0, 9.5) < 0.6 * rms(10.4, 10.9)  # quieter while the voice speaks
    assert rms(11.3, 11.95) < 0.01 * rms(10.4, 10.9)  # the drop: silence before the end card
    assert rms(12.2, 13.0) > 0.2 * rms(10.4, 10.9)  # ...then the end card hits
