// Silent preview data for Remotion Studio (no voice). Real renders pass --props.
import {LessonProps} from './types';

export const sampleProps: LessonProps = {
  "lesson": {
    "id": "S01E01",
    "series": "ERPNext Essentials",
    "title": "What is ERPNext?",
    "subtitle": "The big picture in five minutes",
    "next": {
      "id": "S01E02",
      "title": "A first look around ERPNext"
    }
  },
  "sources": [
    {
      "id": "intro",
      "title": "ERPNext documentation: Introduction",
      "url": "https://docs.frappe.io/erpnext/introduction"
    }
  ],
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "durationInFrames": 6311,
  "introFrames": 90,
  "endCardFrom": 6191,
  "voice": null,
  "facecam": null,
  "music": null,
  "scenes": [
    {
      "id": "welcome",
      "type": "title",
      "data": {
        "kicker": "Lesson 1",
        "title": "What is ERPNext?",
        "subtitle": "The big picture in five minutes"
      },
      "from": 90,
      "durationInFrames": 349,
      "beats": [
        15,
        108
      ],
      "reveals": []
    },
    {
      "id": "definition",
      "type": "statement",
      "data": {
        "eyebrow": "In one sentence",
        "big": "Business management software",
        "small": "Inventory, finance, projects and customers: your whole operation, under control."
      },
      "from": 439,
      "durationInFrames": 381,
      "beats": [
        13,
        152
      ],
      "reveals": []
    },
    {
      "id": "one_place",
      "type": "statement",
      "data": {
        "eyebrow": "In other words",
        "big": "Everything in one place",
        "small": "Think of it as the central nervous system of your business."
      },
      "from": 820,
      "durationInFrames": 509,
      "beats": [
        13,
        256
      ],
      "reveals": []
    },
    {
      "id": "why",
      "type": "bullets",
      "data": {
        "heading": "Why ERPNext?",
        "items": [
          {
            "title": "A complete suite of tools",
            "text": "From assets to accounting to inventory, it is all built in."
          },
          {
            "title": "No vendor lock-in",
            "text": "Open source: you own your data and can customise it."
          },
          {
            "title": "Easy to use",
            "text": "A clean, modern interface."
          },
          {
            "title": "Cost-effective",
            "text": "No sky-high licensing fees."
          }
        ]
      },
      "from": 1329,
      "durationInFrames": 879,
      "beats": [
        14,
        164,
        384,
        626,
        777
      ],
      "reveals": [
        164,
        384,
        626,
        777
      ]
    },
    {
      "id": "features",
      "type": "grid",
      "data": {
        "heading": "What ERPNext helps you do",
        "items": [
          {
            "title": "Finance",
            "text": "Track your financial indicators"
          },
          {
            "title": "Invoices",
            "text": "Track all invoices and payments"
          },
          {
            "title": "Stock",
            "text": "Know what quantity is in stock"
          },
          {
            "title": "KPIs",
            "text": "Identify and track key indicators"
          },
          {
            "title": "Payroll",
            "text": "Manage employee payroll"
          },
          {
            "title": "Quotations",
            "text": "Prepare quotations for customers"
          }
        ]
      },
      "from": 2208,
      "durationInFrames": 834,
      "beats": [
        14,
        176,
        303,
        396,
        546,
        674,
        732
      ],
      "reveals": [
        176,
        303,
        396,
        546,
        674,
        732
      ]
    },
    {
      "id": "more_features",
      "type": "bullets",
      "data": {
        "heading": "And a ton more",
        "compact": true,
        "items": [
          {
            "title": "Assign tasks and follow up on them"
          },
          {
            "title": "One database of customers, suppliers and contacts"
          },
          {
            "title": "Track budgets and spending"
          },
          {
            "title": "Selling prices based on real costs"
          },
          {
            "title": "Maintenance schedule reminders"
          },
          {
            "title": "Publish your website"
          }
        ]
      },
      "from": 3042,
      "durationInFrames": 763,
      "beats": [
        14,
        152,
        453
      ],
      "reveals": [
        152,
        227,
        302,
        453,
        526,
        599
      ]
    },
    {
      "id": "under_the_hood",
      "type": "grid",
      "data": {
        "heading": "Under the hood",
        "items": [
          {
            "title": "Frappe Framework",
            "text": "A full-stack web framework written in Python and JavaScript"
          },
          {
            "title": "Frappe UI",
            "text": "A Vue-based library for a modern user interface"
          }
        ]
      },
      "from": 3805,
      "durationInFrames": 648,
      "beats": [
        14,
        141,
        464
      ],
      "reveals": [
        141,
        464
      ]
    },
    {
      "id": "who_for",
      "type": "statement",
      "data": {
        "eyebrow": "Who is it for?",
        "big": "Small businesses and growing enterprises",
        "small": "Stay organised, automate the boring stuff, and focus on running your business."
      },
      "from": 4453,
      "durationInFrames": 392,
      "beats": [
        13
      ],
      "reveals": []
    },
    {
      "id": "learn_more",
      "type": "steps",
      "data": {
        "heading": "Where to learn more",
        "steps": [
          {
            "title": "Frappe School",
            "text": "Courses on Frappe Framework and ERPNext"
          },
          {
            "title": "Documentation",
            "text": "docs.frappe.io/erpnext"
          },
          {
            "title": "User Forum",
            "text": "discuss.frappe.io"
          },
          {
            "title": "Telegram group",
            "text": "Instant help from the community"
          }
        ]
      },
      "from": 4845,
      "durationInFrames": 637,
      "beats": [
        13,
        164,
        303,
        361,
        523
      ],
      "reveals": [
        164,
        303,
        361,
        523
      ]
    },
    {
      "id": "recap",
      "type": "callout",
      "data": {
        "tone": "tip",
        "title": "Key takeaway",
        "text": "ERPNext is open-source business management software that brings accounting, stock, selling, payroll and more into one system."
      },
      "from": 5482,
      "durationInFrames": 301,
      "beats": [
        13
      ],
      "reveals": []
    },
    {
      "id": "outro",
      "type": "outro",
      "data": {
        "title": "Thanks for watching",
        "nextLabel": "Next lesson",
        "nextTitle": "A first look around ERPNext"
      },
      "from": 5783,
      "durationInFrames": 408,
      "beats": [
        13,
        245
      ],
      "reveals": []
    }
  ],
  "sfx": []
};
