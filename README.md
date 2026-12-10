<h1 align="center">Hollow Hours · horror story video pipeline</h1>
<p align="center">Cinematic horror story videos made from a script, told in <b>your</b> voice, with an original score and sound design, rendered in GitHub Actions.</p>

---

## How it works

```
 Your story ──► episodes/S01E01/episode.json      (scenes + narration beats)
                         │
   Workflow 1  "Guide voice + preview"
                         ├─► S01E01-guide.mp3             AI guide voice (free Edge TTS), slow and low
                         ├─► S01E01-recording-sheet.html  the story, scene by scene, with delivery tips
                         └─► S01E01-preview.mp4           the whole video: guide voice, score, sound effects
                         │
   You  ──► record voice.mp3 and/or facecam.mp4 (your pace, your words)
        ──► upload them to a GitHub Release called rec-S01E01
                         │
   Workflow 2  "Final video"
                         ├─ cleans your voice (FFmpeg: denoise, EQ, compression, -16 LUFS)
                         ├─ finds every word you said (faster-whisper)
                         ├─ matches your words to the script, so every line and every scare lands when you say it
                         ├─ syncs the facecam to your voice using the camera's own sound
                         ├─ composes a score cut to your exact timing, ducked under your voice
                         ├─► S01E01-final.mp4             1080p, cinematic, sound design, facecam bubble
                         ├─► S01E01-captions.srt          upload to YouTube as a subtitle track
                         └─► REPORT.md                    match quality and scene timings
```

Nothing heavy has to run on your laptop: text-to-speech, speech recognition, FFmpeg, music and
rendering all run in GitHub Actions.

## The look and sound

- **Visuals:** near-black with cold moonlight, two layers of drifting fog, falling ash, a red glow
  from below, a light that sometimes flickers like a failing bulb, heavy film grain and a deep
  vignette. Bone-white and blood-red type: Cinzel for titles, Oswald for the big lines and scares,
  IM Fell English italic for things people (or other things) say, Special Elite for typed notes.
- **Intro:** darkness; the logo stutters in and out under a riser, then slams on with the boom, a
  red flash, a glitch and a shake.
- **End card:** the channel mark, the next story, and *Subscribe · if you dare*.
- **Sound effects** (`pipeline/sfx.py`, made with NumPy): `boom` (a dissonant braam), `impact`,
  `hit`, `whoosh`, `riser`, `stinger` (the jump scare: a screeching string cluster on a hit),
  `heartbeat`, `whisper`, `ping` (a message tone gone wrong), `type` (a typewriter key), and a
  falling church bell `toll0`–`toll5`.
- **Music** (`pipeline/music.py`): an original score, composed fresh for every video and cut to its
  exact length. D minor at 60 BPM (Dm–Bb–Gm–A with a flat 9), with a low drone and wind under
  everything. It opens with dark pads and a warped music box; the music box fades and a slow
  heartbeat replaces it; near the end the heartbeat doubles and a screeching string cluster creeps
  in. Then everything cuts to **silence** under the riser, and the end card lands on a low hit and
  a chord that never resolves. It drops while you speak and comes back up in your pauses.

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
| Fonts | Cinzel, Oswald, Inter, IM Fell English, Special Elite via `@remotion/google-fonts` | OFL |

## Make a video

1. **Actions → "1 - Guide voice + preview" → Run workflow** (episode `S01E01`).
   Download the `S01E01-guide` artifact when it finishes.
2. **Record.** Read the recording sheet, listen to the guide, then tell the story yourself. Tips:
   - Record at night in a quiet room, close to the mic. Low and slow: you're telling a secret.
   - **Pause before the scare.** The video stretches each scene to fit you, so take your time.
   - If you make a mistake, pause and say the whole sentence again.
   - Recording facecam **with sound** is enough. A separate, better mic file (`voice.mp3`) is
     optional: it is synced to the camera automatically.
3. **Upload.** Repo → Releases → *Draft a new release* → tag `rec-S01E01` → drag in
   `voice.mp3` and/or `facecam.mp4` → *Publish* (mark it as a pre-release so it stays tidy).
4. **Actions → "2 - Final video" → Run workflow** (episode `S01E01`).
   Download `S01E01-final` and check `REPORT.md` first.

## Writing a new story

Copy `episodes/S01E01/episode.json` to `episodes/S01E02/episode.json` and edit it. Each scene has a
`type`, its `data`, and `narration`: a list of **beats** (one or two sentences each). In list
scenes (`punch`, `contrast`, `bullets`, `grid`, `steps`, `note`, `chat`), item 1 appears when beat
2 starts, item 2 with beat 3, and so on. Each one lands with its own sound effect.

| type | data | what it looks like |
|---|---|---|
| `title` | `kicker`, `title`, `subtitle` | engraved title that comes into focus out of the dark, last word in red |
| `statement` | `eyebrow`, `big`, `small`, `highlight: [words]` | one huge line, word by word, surfacing out of the dark |
| `punch` | `heading`, `items: [{title}]` | the scare: one short line per beat, slammed in with a shake and a glitch. The last line lands on the `stinger` |
| `quote` | `text`, `author`, `role` | something someone said, in old-print italic; the words surface as they are read |
| `note` | `heading`, `items: [{title}]` | a typed sheet of old paper (rules, a letter, a diary): each line types itself out |
| `chat` | `heading` (contact), `label` (clock), `items: [{title, from: me/them}]` | text messages on a phone in the dark, with a typing indicator before each reply |
| `number` | `eyebrow`, `value`, `decimals`, `prefix`, `suffix`, `label`, `small` | a number that counts up and lands with an impact |
| `contrast` | `heading`, `items: [{title, text}, {title, text}]` | what you tell yourself *but* the truth; the first side gets struck out |
| `bullets` | `heading`, `items: [{title, text}]`, `compact` | numbered rows; the current one glows |
| `grid` | `heading`, `items: [{title, text}]` | evidence cards that appear one by one |
| `steps` | `heading`, `steps: [{title, text}]` | a timeline (night 1, night 2, ...): a bell tolls lower at each step |
| `callout` | `tone` (`warning`/`secret`/`rule`), `title`, `text` | a panel waiting in the dark; the text lands with the stinger on beat 2. `rule` types itself out |
| `outro` | `title`, `nextLabel`, `nextTitle` | next-story teaser, then the closing line in red |

Optional `"voice"` at the top of the file picks another Edge TTS voice for the guide (the default
is `en-US-ChristopherNeural`, slowed down and lowered). Check your script with
`python -m pipeline validate`.

## Make it yours

- **Channel name, tagline, presenter:** `CHANNEL`, `TAGLINE` and `PRESENTER` in `video/src/brand.ts`.
  The presenter's name appears beside the facecam for the first 6 seconds.
- **Colours and fonts:** `colors` and `fonts` in the same file.
- **Your own music:** put one `.mp3` in `video/public/music/` and add it with `git add -f`
  (audio files are git-ignored). It is used instead of the generated score, at a low volume.
- **Your own sound effects:** put `.wav` files named like the built-in ones (`stinger.wav`,
  `boom.wav`, …) in `video/public/sfx-custom/`.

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

The sample story, *The Third Knock*, is original fiction written for this channel.
