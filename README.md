<p align="center"><img src="video/public/brand/wp-logo.webp" width="96" alt="WebPenter logo"></p>

<h1 align="center">ERPNext Learning by WebPenter</h1>
<p align="center">Branded ERPNext lessons made from the official docs, voiced by <b>you</b>, rendered in GitHub Actions.</p>

---

## How it works

```
 ERPNext docs ──► lessons/S01E01/lesson.json        (the script: scenes + narration beats)
                         │
   Workflow 1  "Guide voice + preview"
                         ├─► S01E01-guide.mp3             AI guide voice (free Edge TTS)
                         ├─► S01E01-recording-sheet.html  the script, scene by scene
                         └─► S01E01-preview.mp4           the whole video with the guide voice
                         │
   You  ──► record voice.mp3 and/or facecam.mp4 (your pace, your words)
        ──► upload them to a GitHub Release called rec-S01E01
                         │
   Workflow 2  "Final video"
                         ├─ cleans your voice (FFmpeg: denoise, EQ, compression, -16 LUFS)
                         ├─ finds every word you said (faster-whisper)
                         ├─ matches your words to the script, so each scene and bullet appears when you say it
                         ├─ syncs the facecam to your voice using the camera's own sound
                         ├─► S01E01-final.mp4             1080p, branded, sound effects, facecam bubble
                         ├─► S01E01-captions.srt          upload to YouTube as a subtitle track
                         └─► REPORT.md                    match quality and scene timings
```

Nothing heavy runs on your laptop: text-to-speech, speech recognition, FFmpeg and rendering all
run in GitHub Actions.

## Free tools used

| Job | Library | Licence |
|---|---|---|
| Animated video | [Remotion](https://www.remotion.dev) (React) | Free for individuals and companies of up to 3 people ([licence](https://www.remotion.dev/license)) |
| Guide voice | [edge-tts](https://github.com/rany2/edge-tts) (Microsoft Edge neural voices) | LGPL/GPL tool, free service |
| Word timings | [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | MIT |
| Audio/video processing | [FFmpeg](https://ffmpeg.org) | LGPL/GPL |
| Sound effects | Synthesised with NumPy in `pipeline/sfx.py` (no downloads, no licences) | yours |
| Fonts | Poppins + Inter via `@remotion/google-fonts` | OFL |

## Make a lesson video

1. **Actions → "1 - Guide voice + preview" → Run workflow** (lesson `S01E01`).
   Download the `S01E01-guide` artifact when it finishes (about 10 minutes).
2. **Record.** Read the recording sheet, listen to the guide, then record yourself. Tips:
   - Use your own pace. The video stretches each scene to fit you.
   - Leave a short pause between scenes. If you make a mistake, pause and repeat the sentence.
   - Recording facecam **with sound** is enough. A separate, better mic file (`voice.mp3`) is
     optional: it is synced to the camera automatically.
3. **Upload.** Repo → Releases → *Draft a new release* → tag `rec-S01E01` → drag in
   `voice.mp3` and/or `facecam.mp4` → *Publish* (mark it as a pre-release so it stays tidy).
4. **Actions → "2 - Final video" → Run workflow** (lesson `S01E01`).
   Download `S01E01-final` and check `REPORT.md` first.

## Writing a new lesson

Copy `lessons/S01E01/lesson.json` to `lessons/S01E02/lesson.json` and edit it. Each scene has a
`type`, its `data`, and `narration`: a list of **beats** (one or two sentences each). In list
scenes (`bullets`, `grid`, `steps`), item 1 appears when beat 2 starts, item 2 with beat 3, and so on.

| type | data |
|---|---|
| `title` | `kicker`, `title`, `subtitle` |
| `quote` | `label`, `text`, `source` (an id from `sources`) |
| `statement` | `eyebrow`, `big`, `small` |
| `bullets` | `heading`, `items: [{title, text}]`, `compact` |
| `grid` | `heading`, `items: [{title, text}]` |
| `steps` | `heading`, `steps: [{title, text}]` |
| `callout` | `tone` (`tip`/`note`/`warning`), `title`, `text` |
| `outro` | `title`, `nextLabel`, `nextTitle` |

Check it with `python -m pipeline validate`.

## Development (no rendering)

```bash
pip install -e ".[dev]" && pytest          # pipeline unit tests
python -m pipeline validate                 # check lesson scripts
cd video && npm ci && npm run typecheck     # video engine type-check
npm run studio                              # optional: browse the scenes (silent sample data)
```

Your name label beside the facecam (shown for the first 6 seconds) is set in `PRESENTER` in
`video/src/brand.ts`.

Background music (optional): put one `.mp3` in `video/public/music/` and add it with
`git add -f` (audio files are git-ignored). It plays quietly under the voice in the final video.
Free sources: YouTube Audio Library, Pixabay Music.

## Trademarks

ERPNext and the ERPNext logo are trademarks of Frappe Technologies Pvt. Ltd. The logo is shown
unmodified (`video/public/brand/erpnext-logo.png`) to identify the subject of the course. This
course is produced independently by WebPenter and is not affiliated with or endorsed by Frappe. Lesson facts come from the official
[ERPNext documentation](https://docs.frappe.io/erpnext).
