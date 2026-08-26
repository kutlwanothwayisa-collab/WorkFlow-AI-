# WorkFlow — AI Workplace Productivity Assistant

An AI-powered assistant that automates three common office chores:

1. **Smart Email Generator** — drafts context-aware emails with tone/audience control
2. **Meeting Notes Summarizer** — turns messy notes into a summary, decisions, action items, and deadlines
3. **AI Task Planner** — turns a raw task list into a prioritized, scheduled plan

Built for the CAPACITI AI Skill Accelerator Programme project brief
("AI-Powered Workplace Productivity Assistant").

## Live demo

Just open `index.html` in a browser — no build step, no server, no install.
It's a static HTML/CSS/JS app that calls an AI provider's API directly from
the browser.

```bash
# from the project folder
open index.html      # macOS
start index.html      # Windows
xdg-open index.html   # Linux
```

Or use the VS Code "Live Server" extension for auto-reload while you edit.

## Setup

1. Open the app and click **⚙ API Settings** (top right).
2. Choose a provider:
   - **OpenAI** — get a key at https://platform.openai.com/api-keys
   - **Google Gemini** — get a key at https://aistudio.google.com/app/apikey
3. Paste your key and click **Save**.

Your key is stored only in your browser's `localStorage` and is sent
directly from your browser to the provider you chose — it never touches
any other server.

> Both providers offer free-tier usage that's enough for demoing this project.

## Project structure

```
workflow-ai/
├── index.html      # markup + all three feature panels
├── style.css       # design system (binder/notebook visual concept)
├── script.js       # tab logic, prompt construction, API calls
├── README.md
└── DOCUMENTATION.md  # problem statement, prompts, challenges (project deliverable)
```

## How each feature works

Each feature builds a **system prompt** (sets the AI's role and guardrails,
e.g. "don't invent facts not given to you") and a **user prompt** (the
actual request, built from your form inputs), then sends both to your
chosen provider's chat/generate endpoint. See `DOCUMENTATION.md` for the
exact prompt templates and the reasoning behind them.

## Responsible AI notes

- Every output panel carries a visible disclaimer that the result is a
  draft and should be reviewed before use.
- Prompts explicitly instruct the model not to invent facts, names, or
  dates that weren't provided — the model is told to leave a placeholder
  instead.
- The "time saved" counter is a transparent, fixed per-feature estimate
  for demo purposes, not a measured or scientific metric.

## Tech stack

Plain HTML/CSS/JavaScript (no framework, no build tools) + your choice of
the OpenAI or Google Gemini API. Chosen deliberately so the whole project
is readable in three files and runs anywhere without `npm install`.

## Author

Built as part of the CAPACITI AI Skill Accelerator Programme.
