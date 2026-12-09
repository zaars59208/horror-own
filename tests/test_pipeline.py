import numpy as np
import pytest

from pipeline import align, lesson, sync, timeline


def words_for(text: str, start: float = 0.0, step: float = 0.4) -> list[align.Word]:
    out = []
    for i, w in enumerate(text.split()):
        out.append(align.Word(w, start + i * step, start + i * step + 0.3))
    return out


def test_all_lessons_valid():
    for d in lesson.LESSONS_DIR.iterdir():
        if (d / "lesson.json").exists():
            lesson.load(d.name)


def test_validation_messages():
    bad = {"id": "X1", "title": "t", "scenes": [{"id": "Bad Id", "type": "nope", "data": {}, "narration": []}]}
    problems = lesson.validate(bad)
    assert any("S01E01" in p for p in problems)
    assert any("unknown type" in p for p in problems)


def test_alignment_exact_reading():
    beats = ["Hello and welcome to the course.", "Today we learn about ERPNext.", "Thanks for watching."]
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
    les = lesson.load("S01E01")
    n = len(les.all_beats)
    times = [1.0 + 3.0 * i for i in range(n)]
    props = timeline.build(les, times, timeline.Media(voice="run/voice.wav", voice_duration=times[-1] + 3))
    scenes = props["scenes"]
    assert scenes[0]["from"] == props["introFrames"]
    for a, b in zip(scenes, scenes[1:]):
        assert a["from"] + a["durationInFrames"] == b["from"]
        assert all(0 <= r < a["durationInFrames"] for r in a["reveals"])
    assert props["durationInFrames"] > scenes[-1]["from"] + scenes[-1]["durationInFrames"]
