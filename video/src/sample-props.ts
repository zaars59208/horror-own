// Silent preview data for Remotion Studio (no voice). Real renders pass --props.
import {EpisodeProps} from './types';

export const sampleProps: EpisodeProps = {
  "episode": {
    "id": "S01E01",
    "series": "Stories After Midnight",
    "title": "The Third Knock",
    "subtitle": "The cabin came with four rules. I almost broke the last one.",
    "next": {
      "id": "S01E02",
      "title": "The Lighthouse Log"
    }
  },
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "durationInFrames": 11755,
  "introFrames": 105,
  "introHitFrame": 42,
  "endCardFrom": 11575,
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
        "title": "The Third Knock",
        "subtitle": "The cabin came with four rules. I almost broke the last one."
      },
      "from": 105,
      "durationInFrames": 831,
      "beats": [
        30,
        415
      ],
      "reveals": []
    },
    {
      "id": "before_we_begin",
      "type": "statement",
      "data": {
        "eyebrow": "Before we begin",
        "big": "Some doors should stay shut",
        "highlight": [
          "shut"
        ],
        "small": "What you're about to hear happened over five nights, one October, on Larkspur Lake."
      },
      "from": 936,
      "durationInFrames": 607,
      "beats": [
        15,
        354
      ],
      "reveals": []
    },
    {
      "id": "the_rent",
      "type": "number",
      "data": {
        "eyebrow": "The listing",
        "prefix": "$",
        "value": 400,
        "label": "a month",
        "small": "A furnished cabin on the lake. Utilities included. No neighbors for miles."
      },
      "from": 1543,
      "durationInFrames": 504,
      "beats": [
        15,
        296
      ],
      "reveals": []
    },
    {
      "id": "the_rules",
      "type": "note",
      "data": {
        "heading": "Found in the kitchen drawer",
        "items": [
          {
            "title": "1. Lock the door before dark."
          },
          {
            "title": "2. Never open the curtains facing the lake at night."
          },
          {
            "title": "3. If someone knocks after 3 AM, count the knocks."
          },
          {
            "title": "4. If there are three, do not answer. Whatever it sounds like."
          }
        ]
      },
      "from": 2047,
      "durationInFrames": 1670,
      "beats": [
        15,
        538,
        761,
        1134,
        1311
      ],
      "reveals": [
        538,
        761,
        1134,
        1311
      ]
    },
    {
      "id": "first_nights",
      "type": "steps",
      "data": {
        "heading": "The first four nights",
        "steps": [
          {
            "title": "Night 1",
            "text": "Nothing. Just the wind."
          },
          {
            "title": "Night 2",
            "text": "Footsteps on the porch."
          },
          {
            "title": "Night 3",
            "text": "One knock. 3:17 AM."
          },
          {
            "title": "Night 4",
            "text": "Two knocks. Closer together."
          }
        ]
      },
      "from": 3717,
      "durationInFrames": 1358,
      "beats": [
        15,
        296,
        496,
        834,
        1058
      ],
      "reveals": [
        296,
        496,
        834,
        1058
      ]
    },
    {
      "id": "the_voice",
      "type": "quote",
      "data": {
        "text": "Sweetheart, it's freezing out here. Open the door.",
        "author": "The voice on the porch",
        "role": "Night 5 · 3:17 AM"
      },
      "from": 5075,
      "durationInFrames": 958,
      "beats": [
        15,
        319,
        531
      ],
      "reveals": []
    },
    {
      "id": "the_texts",
      "type": "chat",
      "data": {
        "heading": "Mom",
        "items": [
          {
            "title": "Mom? Are you outside the cabin right now?",
            "from": "me"
          },
          {
            "title": "What? No, honey. I'm in bed. It's 3am.",
            "from": "them"
          },
          {
            "title": "Someone's at my door. They sound exactly like you.",
            "from": "me"
          },
          {
            "title": "Do not open that door.",
            "from": "them"
          }
        ]
      },
      "from": 6033,
      "durationInFrames": 839,
      "beats": [
        15,
        192,
        311,
        523,
        700
      ],
      "reveals": [
        192,
        311,
        523,
        700
      ]
    },
    {
      "id": "three_knocks",
      "type": "punch",
      "data": {
        "heading": "3:17 AM",
        "items": [
          {
            "title": "Knock."
          },
          {
            "title": "Knock."
          },
          {
            "title": "Knock."
          }
        ]
      },
      "from": 6872,
      "durationInFrames": 904,
      "beats": [
        15,
        365,
        438,
        592
      ],
      "reveals": [
        365,
        438,
        592
      ]
    },
    {
      "id": "the_morning",
      "type": "grid",
      "data": {
        "heading": "What I found in the morning",
        "items": [
          {
            "title": "Scratches",
            "text": "On the outside of the door. Five thin lines, at the height of my face."
          },
          {
            "title": "Footprints",
            "text": "Wet and bare, coming up from the lake. None going back."
          },
          {
            "title": "My phone",
            "text": "The texts were still there. The number wasn't Mom's."
          }
        ]
      },
      "from": 7776,
      "durationInFrames": 1296,
      "beats": [
        15,
        261,
        554,
        800
      ],
      "reveals": [
        261,
        554,
        800
      ]
    },
    {
      "id": "rule_five",
      "type": "callout",
      "data": {
        "tone": "rule",
        "title": "A new line on the sheet",
        "text": "5. Thank you for not answering. The last tenant did."
      },
      "from": 9072,
      "durationInFrames": 828,
      "beats": [
        15,
        480
      ],
      "reveals": []
    },
    {
      "id": "what_i_know",
      "type": "contrast",
      "data": {
        "heading": "Two years later",
        "items": [
          {
            "title": "What I tell myself",
            "text": "It was a prank"
          },
          {
            "title": "What I know",
            "text": "It learned her voice"
          }
        ]
      },
      "from": 9900,
      "durationInFrames": 957,
      "beats": [
        15,
        388,
        623
      ],
      "reveals": [
        388,
        623
      ]
    },
    {
      "id": "outro",
      "type": "outro",
      "data": {
        "title": "Count the knocks",
        "nextLabel": "Next time"
      },
      "from": 10857,
      "durationInFrames": 718,
      "beats": [
        15,
        457
      ],
      "reveals": []
    }
  ],
  "sfx": []
};
