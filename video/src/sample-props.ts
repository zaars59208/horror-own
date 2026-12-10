// Silent preview data for Remotion Studio (no voice). Real renders pass --props.
import {EpisodeProps} from './types';

export const sampleProps: EpisodeProps = {
  "episode": {
    "id": "S01E01",
    "series": "Mindset Mastery",
    "title": "Discipline Beats Motivation",
    "subtitle": "Why the strongest people don't wait to feel ready",
    "next": {
      "id": "S01E02",
      "title": "How to Stop Overthinking"
    }
  },
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "durationInFrames": 6203,
  "introFrames": 90,
  "introHitFrame": 30,
  "endCardFrom": 6053,
  "countFrames": 50,
  "voice": null,
  "facecam": null,
  "music": null,
  "scenes": [
    {
      "id": "welcome",
      "type": "title",
      "data": {
        "kicker": "Episode 1",
        "title": "Discipline Beats Motivation",
        "subtitle": "Why the strongest people don't wait to feel ready"
      },
      "from": 90,
      "durationInFrames": 350,
      "beats": [
        12,
        194
      ],
      "reveals": []
    },
    {
      "id": "the_guest",
      "type": "statement",
      "data": {
        "eyebrow": "The hard truth",
        "big": "Motivation is a guest",
        "highlight": [
          "guest"
        ],
        "small": "It shows up when it wants, and it leaves without warning."
      },
      "from": 440,
      "durationInFrames": 489,
      "beats": [
        13,
        145
      ],
      "reveals": []
    },
    {
      "id": "the_rule",
      "type": "punch",
      "data": {
        "items": [
          {
            "title": "Wake up."
          },
          {
            "title": "Show up."
          },
          {
            "title": "Never give up."
          }
        ]
      },
      "from": 929,
      "durationInFrames": 349,
      "beats": [
        13,
        195,
        238,
        282
      ],
      "reveals": [
        195,
        238,
        282
      ]
    },
    {
      "id": "the_difference",
      "type": "contrast",
      "data": {
        "heading": "The real difference",
        "items": [
          {
            "title": "Most people",
            "text": "Wait until they feel ready"
          },
          {
            "title": "The few",
            "text": "Start before they feel ready"
          }
        ]
      },
      "from": 1278,
      "durationInFrames": 659,
      "beats": [
        14,
        170,
        428
      ],
      "reveals": [
        170,
        428
      ]
    },
    {
      "id": "habit",
      "type": "quote",
      "data": {
        "text": "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
        "author": "Will Durant",
        "role": "summarising Aristotle"
      },
      "from": 1937,
      "durationInFrames": 339,
      "beats": [
        14,
        145
      ],
      "reveals": []
    },
    {
      "id": "one_percent",
      "type": "number",
      "data": {
        "eyebrow": "Do the maths",
        "value": 37.8,
        "decimals": 1,
        "suffix": "x",
        "label": "better in one year",
        "small": "Improve just 1% every day: 1.01 to the power of 365 is about 37.8."
      },
      "from": 2276,
      "durationInFrames": 464,
      "beats": [
        14,
        296
      ],
      "reveals": []
    },
    {
      "id": "how_to",
      "type": "steps",
      "data": {
        "heading": "Build discipline in 4 steps",
        "steps": [
          {
            "title": "Start tiny",
            "text": "Two minutes is enough to begin"
          },
          {
            "title": "Same time",
            "text": "Attach it to your daily routine"
          },
          {
            "title": "Track it",
            "text": "Mark every day you show up"
          },
          {
            "title": "Never miss twice",
            "text": "One slip is human, two is a habit"
          }
        ]
      },
      "from": 2740,
      "durationInFrames": 1085,
      "beats": [
        14,
        145,
        390,
        634,
        841
      ],
      "reveals": [
        145,
        390,
        634,
        841
      ]
    },
    {
      "id": "rewards",
      "type": "bullets",
      "data": {
        "heading": "What discipline gives you",
        "items": [
          {
            "title": "Self-respect",
            "text": "You keep the promises you make to yourself"
          },
          {
            "title": "Momentum",
            "text": "Small wins stack into big ones"
          },
          {
            "title": "Freedom",
            "text": "Your progress no longer depends on your mood"
          }
        ]
      },
      "from": 3825,
      "durationInFrames": 614,
      "beats": [
        14,
        132,
        314,
        445
      ],
      "reveals": [
        132,
        314,
        445
      ]
    },
    {
      "id": "daily_four",
      "type": "grid",
      "data": {
        "heading": "Your daily non-negotiables",
        "items": [
          {
            "title": "Move",
            "text": "Train your body"
          },
          {
            "title": "Learn",
            "text": "Feed your mind"
          },
          {
            "title": "Build",
            "text": "Work on your goal"
          },
          {
            "title": "Reflect",
            "text": "Review your day"
          }
        ]
      },
      "from": 4439,
      "durationInFrames": 783,
      "beats": [
        13,
        208,
        327,
        483,
        627
      ],
      "reveals": [
        208,
        327,
        483,
        627
      ]
    },
    {
      "id": "challenge",
      "type": "callout",
      "data": {
        "tone": "action",
        "title": "Your challenge",
        "text": "Pick one small habit. Do it today. Then do it again tomorrow."
      },
      "from": 5222,
      "durationInFrames": 320,
      "beats": [
        13
      ],
      "reveals": []
    },
    {
      "id": "outro",
      "type": "outro",
      "data": {
        "title": "Your move.",
        "nextLabel": "Next episode",
        "nextTitle": "How to Stop Overthinking"
      },
      "from": 5542,
      "durationInFrames": 511,
      "beats": [
        13,
        233
      ],
      "reveals": []
    }
  ],
  "sfx": []
};
