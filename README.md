<h1 align="center">Rise Daily · motivational video pipeline</h1>
<p align="center">Cinematic motivational videos made from a script, voiced by <b>you</b>, with an original score and sound design, rendered in GitHub Actions.</p>

---

## How it works

```
 Your script ──► episodes/S01E01/episode.json      (scenes + narration beats)
                         │
   Workflow 1  "Guide voice + preview"
                         ├─► S01E01-guide.mp3             AI guide voice (free Edge TTS)
                         ├─► S01E01-recording-sheet.html  the script, scene by scene, with delivery tips
                         └─► S01E01-preview.mp4           the whole video: guide voice, score, sound effects
                         │
   You  ──► record voice.mp3 and/or facecam.mp4 (your pace, your words)
        ──► upload them to a GitHub Release called rec-S01E01
                         │
   Workflow 2  "Final video"
                         ├─ cleans your voice (FFmpeg: denoise, EQ, compression, -16 LUFS)
                         ├─ finds every word you said (faster-whisper)
                         ├─ matches your words to the script, so every line lands when you say it
                         ├─ syncs the facecam to your voice using the camera's own sound
                         ├─ composes a score cut to your exact timing, ducked under your voice
                         ├─► S01E01-final.mp4             1080p, cinematic, sound design, facecam bubble
                         ├─► S01E01-captions.srt          upload to YouTube as a subtitle track
                         └─► REPORT.md                    match quality and scene timings
```

Nothing heavy has to run on your laptop: text-to-speech, speech recognition, FFmpeg, music and
rendering all run in GitHub Actions.

## The look and sound

- **Visuals:** dark cinematic backdrop with a warm horizon glow, slow light rays, rising embers,
  film grain and a vignette. The type is gold and white: Anton for impact lines, Montserrat and
  Inter for text, and Playfair Display italic for quotes.
- **Intro:** a light streak builds in the dark, then the logo slams in with a flash and a shockwave.
- **End card:** the channel mark, the next episode, and a pulsing *Subscribe* button.
- **Sound effects** (`pipeline/sfx.py`, made with NumPy): `boom` (a deep cinematic hit),
  `impact`, `hit`, `whoosh`, `riser`, `swell`, and rising piano plucks `step0`–`step5`.
- **Music** (`pipeline/music.py`): an original score, composed fresh for every video and cut to
  its exact length. It uses the "epic" chord loop Am–F–C–G at 84 BPM. It starts with a pad and a
  soft piano, adds bass and then a heartbeat kick as the video builds, and ends on a big C major
  chord on the end card. It drops while you speak and comes back up in your pauses.

## Free tools used

| Job | Library | Licence |
|---|---|---|
| Animated video | [Remotion](https://www.remotion.dev) (React) | Free for individuals and companies of up to 3 people ([licence](https://www.remotion.dev/license)) |
| Guide voice | [edge-tts](https://github.com/rany2/edge-tts) (Microsoft Edge neural voices) | LGPL/GPL tool, free service |
| Word timings | [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | MIT |
| Audio/video processing | [FFmpeg](https://ffmpeg.org) | LGPL/GPL |
| Sound effects | Synthesised with NumPy in `pipeline/sfx.py` (no downloads, no licences) | yours |
| Background music | Composed and synthesised with NumPy in `pipeline/music.py` (royalty-free, no Content ID claims) | yours |
| Logo | Drawn in code (`video/src/components/Logo.tsx`) | yours |
| Fonts | Anton, Montserrat, Inter, Playfair Display via `@remotion/google-fonts` | OFL |

## Make a video

1. **Actions → "1 - Guide voice + preview" → Run workflow** (episode `S01E01`).
   Download the `S01E01-guide` artifact when it finishes.
2. **Record.** Read the recording sheet, listen to the guide, then record yourself. Tips:
   - Use your own pace. The video stretches each scene to fit you.
   - Slow down on the big lines and pause between scenes. If you make a mistake, pause and say
     the whole sentence again.
   - Recording facecam **with sound** is enough. A separate, better mic file (`voice.mp3`) is
     optional: it is synced to the camera automatically.
3. **Upload.** Repo → Releases → *Draft a new release* → tag `rec-S01E01` → drag in
   `voice.mp3` and/or `facecam.mp4` → *Publish* (mark it as a pre-release so it stays tidy).
4. **Actions → "2 - Final video" → Run workflow** (episode `S01E01`).
   Download `S01E01-final` and check `REPORT.md` first.

## Writing a new episode

Copy `episodes/S01E01/episode.json` to `episodes/S01E02/episode.json` and edit it. Each scene has a
`type`, its `data`, and `narration`: a list of **beats** (one or two sentences each). In list
scenes (`punch`, `contrast`, `bullets`, `grid`, `steps`), item 1 appears when beat 2 starts, item 2
with beat 3, and so on. Each one lands with its own sound effect.

| type | data | what it looks like |
|---|---|---|
| `title` | `kicker`, `title`, `subtitle` | big title that comes into focus, last word in gold |
| `statement` | `eyebrow`, `big`, `small`, `highlight: [words]` | one huge line, slammed in word by word |
| `punch` | `heading`, `items: [{title}]` | one short line per beat, with a camera shake and an impact |
| `quote` | `text`, `author`, `role` | italic serif quote; the words light up as they are read |
| `number` | `eyebrow`, `value`, `decimals`, `prefix`, `suffix`, `label`, `small` | a number that counts up and lands with an impact |
| `contrast` | `heading`, `items: [{title, text}, {title, text}]` | before vs after; the first side gets struck out |
| `bullets` | `heading`, `items: [{title, text}]`, `compact` | numbered rows; the current one glows |
| `grid` | `heading`, `items: [{title, text}]` | cards that pop in |
| `steps` | `heading`, `steps: [{title, text}]` | a glowing path with rising piano notes |
| `callout` | `tone` (`action`/`truth`/`warning`), `title`, `text` | a challenge or hard truth in a glowing panel |
| `outro` | `title`, `nextLabel`, `nextTitle` | next-episode teaser, then the closing line in gold |

Optional `"voice"` at the top of the file picks another Edge TTS voice for the guide (the default
is `en-US-ChristopherNeural`). Check your script with `python -m pipeline validate`.

## Make it yours

- **Channel name, tagline, presenter:** `CHANNEL`, `TAGLINE` and `PRESENTER` in `video/src/brand.ts`.
  The presenter's name appears beside the facecam for the first 6 seconds.
- **Colours and fonts:** `colors` and `fonts` in the same file.
- **Your own music:** put one `.mp3` in `video/public/music/` and add it with `git add -f`
  (audio files are git-ignored). It is used instead of the generated score, at a low volume.
- **Your own sound effects:** put `.wav` files named like the built-in ones (`boom.wav`,
  `impact.wav`, …) in `video/public/sfx-custom/`.

## Development

```bash
pip install -e ".[dev]" && pytest          # pipeline unit tests
python -m pipeline validate                 # check episode scripts
cd video && npm ci && npm run typecheck     # video engine type-check
npm run studio                              # optional: browse the scenes (silent sample data)
```

Running it locally works too if you have FFmpeg installed: `pip install -e ".[cloud]"`, then
`python -m pipeline guide S01E01`, then
`cd video && npx remotion render src/index.ts Episode ../build/S01E01/preview.mp4 --props=../build/S01E01/props.json`.

Quote attributions in the sample script are checked: the line "We are what we repeatedly do…"
is Will Durant's summary of Aristotle, not a direct Aristotle quote.
