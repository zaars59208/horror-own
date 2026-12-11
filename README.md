<h1 align="center">Hollow Hours · horror story video pipeline</h1>
<p align="center">Horror stories told in <b>your</b> voice over a storm: rain, lightning, a witch in the dark, and every word bleeding onto the screen as you say it. Rendered in GitHub Actions.</p>

---

## How it works

```
 Your story ──► episodes/S01E01/episode.json      (the narration, in beats)
                         │
   Workflow 1  "Guide voice + preview"
                         ├─► S01E01-guide.mp3             AI guide voice (free Edge TTS), slow and low
                         ├─► S01E01-recording-sheet.html  the story, scene by scene, with delivery tips
                         └─► S01E01-preview.mp4           the whole video, voiced by the guide
                         │
   You  ──► record voice.mp3 (your pace, your words)
        ──► upload it to a GitHub Release called rec-S01E01
                         │
   Workflow 2  "Final video"
                         ├─ cleans your voice (FFmpeg: denoise, EQ, compression, -16 LUFS)
                         ├─ finds every word you said and when (faster-whisper)
                         ├─► S01E01-final.mp4             1080p, the captions bleed on as you speak
                         ├─► S01E01-captions.srt          upload to YouTube as a subtitle track
                         └─► REPORT.md                    how much of the script was matched
```

Both workflows render the video in parallel: a *prepare* job makes the voice and the timeline,
up to 20 machines each draw a slice of the video, and an *assemble* job joins the slices and lays
the sound under them (`.github/workflows/render.yml`). A 7-minute story takes about half an hour.

## The look and sound

One continuous shot, nothing else on screen:

- **The storm:** a night sky of heavy, drifting clouds over a line of dead trees, rain falling in
  three depths (fine and far, close and fast) with splashes on the ground, and mist.
- **Lightning:** a strike every 9 to 17 seconds (and one to open and one to close): a jagged bolt
  with forks, the clouds lit from inside, the whole scene flickering white-blue 2 to 4 times.
- **The witch** on the left (`video/public/witch.jpg`): red LED eyes that burn and pulse and
  flare with the lightning, sharp yellow teeth, the gnarled wooden stick in her left hand. She
  breathes, and every strike lights her up.
- **Bleeding captions** in the middle: 5 to 7 words at a time, following the voice. Each word
  soaks onto the screen in fresh red the moment it is spoken, then drips: blood runs down from the
  letters, slows, and fat drops fall from the longest drips. The blood darkens as it dries.
  An SVG "goo" filter makes drips and letters merge like a liquid, with a wet shine.
- **Sound:** the voice, heavy rain under everything (a seamless loop), and a thunder clap on
  every flash: a tearing crack right on the light, then a long rolling rumble. All of it is
  synthesised with NumPy in `pipeline/sfx.py`, so there is nothing to license.

## Free tools used

| Job | Library | Licence |
|---|---|---|
| Animated video | [Remotion](https://www.remotion.dev) (React) | Free for individuals and companies of up to 3 people ([licence](https://www.remotion.dev/license)) |
| Guide voice | [edge-tts](https://github.com/rany2/edge-tts) (Microsoft Edge neural voices) | LGPL/GPL tool, free service |
| Word timings | [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | MIT |
| Audio/video processing | [FFmpeg](https://ffmpeg.org) | LGPL/GPL |
| Rain and thunder | Synthesised with NumPy in `pipeline/sfx.py` (no downloads, no licences) | yours |
| Witch picture | Generated with FLUX.1 [schnell] (Apache-2.0 model), mirrored and retouched | yours |
| Fonts | Oswald via `@remotion/google-fonts` | OFL |

## Make a video

1. **Actions → "1 - Guide voice + preview" → Run workflow** (episode `S01E01`).
   Download the `S01E01-guide` artifact when it finishes.
2. **Record.** Read the recording sheet, listen to the guide, then tell the story yourself. Tips:
   - Record at night in a quiet room, close to the mic. Low and slow: you're telling a secret.
   - **Pause before the scare.** The captions follow you, so take your time.
   - If you make a mistake, pause and say the whole sentence again.
   - A phone video works too (`facecam.mp4`): only its sound is used.
3. **Upload.** Repo → Releases → *Draft a new release* → tag `rec-S01E01` → drag in
   `voice.mp3` → *Publish* (mark it as a pre-release so it stays tidy).
4. **Actions → "2 - Final video" → Run workflow** (episode `S01E01`).
   Download `S01E01-final` and check `REPORT.md` first.

## Writing a new story

Copy `episodes/S01E01/episode.json` to `episodes/S01E02/episode.json` and edit it. What is spoken
is the `narration` of each scene: a list of **beats** (one or two sentences each). The guide voice
pauses a little between beats and longer between scenes. Each scene still has a `type` and
`data` (see `pipeline/episode.py`); they name and organise the recording sheet but don't change
the video.

**Voice direction.** The recording sheet shows, above every line, a *mood* (warm, uneasy, hushed,
whisper, character voice, shaken, dread, sudden, flat and still, ...) and a note on how to say
that line, and marks with a red `‖` where to pause before a sentence. Write your own next to the
narration with an optional `tones` list, one entry per beat (`null` lets the pipeline suggest
one from the scene type and the words):

```json
"narration": ["Then it knocked. Once.", "Twice."],
"tones": [
  {"mood": "sudden", "tip": "'Once.' short and sharp, like the knock itself. Silence."},
  null
]
```

The moods and what each one means are in `pipeline/tone.py`. Optional `"voice"` at the top picks another Edge TTS voice for the guide (default
`en-US-ChristopherNeural`, slowed down and lowered). Check your script with
`python -m pipeline validate`.

## Make it yours

- **The witch:** replace `video/public/witch.jpg` (a tall picture on a dark background works
  best), then set its pixel `size`, the `eyes` (centres as fractions of the picture) and
  `eyeRadius` in `WITCH` in `video/src/brand.ts`.
- **Captions:** position, width, size and the two blood colours are in `CAPTION` in the same file.
- **Your own rain or thunder:** put `.wav` files named `rain.wav` or `thunder0.wav`–`thunder3.wav`
  (48 kHz) in `video/public/sfx-custom/`.

## Development

```bash
pip install -e ".[dev]" && pytest          # pipeline unit tests
python -m pipeline validate                 # check episode scripts
cd video && npm ci && npm run typecheck     # video engine type-check
npm run studio                              # optional: browse the scenes (silent sample data)
```

Running it locally works too if you have FFmpeg installed: `pip install -e ".[cloud]"`, then
`python -m pipeline guide S01E01`, then
`cd video && npx remotion render src/index.ts Episode ../build/S01E01/preview.mp4 --props=../build/S01E01/props.json`
(slow: the blood is expensive to draw, which is why Actions renders in parallel).

The sample story, *The Third Knock*, is original fiction written for this channel.
