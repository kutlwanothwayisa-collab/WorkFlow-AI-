# Project Documentation — WorkFlow: AI Workplace Productivity Assistant

## Problem Statement

Professionals spend a disproportionate amount of their working day on
repetitive, low-creativity tasks: drafting routine emails, digesting long
meeting notes into something actionable, and figuring out what to work on
first. None of these tasks are hard individually, but doing them manually,
every day, adds up to hours of lost focus time each week. WorkFlow targets
exactly these three tasks with a single, lightweight assistant.

## Solution Overview

WorkFlow is a single-page web app with three tools, navigated via a
tabbed "binder" interface:

| Feature | Input | Output |
|---|---|---|
| Smart Email Generator | audience, tone, purpose, key points | A drafted email with subject line |
| Meeting Notes Summarizer | raw/messy meeting notes | Summary, key decisions, action items, deadlines |
| AI Task Planner | a raw task list + horizon (today/this week) | Prioritized order with reasons, a schedule, one optimization tip |

The user brings their own API key (OpenAI or Gemini), so the app has no
backend, no database, and no hosting cost — it runs by opening a single
HTML file.

## Tools Used

- **AI models:** OpenAI `gpt-4o-mini` (Chat Completions API) or Google
  `gemini-1.5-flash` (Generative Language API) — user selects one.
- **Frontend:** vanilla HTML/CSS/JavaScript (no framework), built and
  tested in VS Code.
- **Version control:** GitHub.

## Sample Prompts

Each feature uses a **system prompt** (defines the AI's role and
guardrails) and a **user prompt** (built dynamically from form inputs).

**Email Generator — system prompt:**
> "You are a professional workplace writing assistant. You write clear,
> well-structured emails that sound like a competent human colleague
> wrote them, not an AI. Never invent facts, names, or figures that were
> not given to you — leave a clearly marked placeholder like [insert
> date] instead."

**Email Generator — user prompt (templated):**
> "Write an email to a {audience}. Tone: {tone}. Purpose: {purpose}. Key
> points to include (do not add unlisted facts): {points}. Format: a
> subject line, then the email body."

**Meeting Summarizer — user prompt (templated):**
> "Read these raw meeting notes and produce a structured summary with
> exactly these four sections, in this order: 1. Summary (2–4 sentences)
> 2. Key Decisions 3. Action Items (include owner if mentioned)
> 4. Deadlines ('None noted' if none appear)."

**Task Planner — user prompt (templated):**
> "Here is a raw task list for {horizon}. Produce: 1. A prioritized order
> with a one-line reason for each 2. A suggested schedule 3. One
> time-optimization tip based on the specific tasks listed."

**Prompt design choices worth noting:**
- Every system prompt includes an explicit anti-hallucination instruction
  ("don't invent facts not given to you") — the single highest-leverage
  line for reducing incorrect output in this kind of tool.
- Output structure is specified exactly (numbered sections, bullet
  format) so the UI can display results predictably without needing to
  parse free-form text.

## Challenges and Solutions

| Challenge | Solution |
|---|---|
| Users shouldn't need a backend server just to try the project | Chose a client-side-only architecture; the user supplies their own API key, stored only in `localStorage` |
| Different AI providers have different request/response formats | Wrote a single `callAI()` function that branches on provider and normalizes both responses to plain text before display |
| Risk of the AI inventing facts (names, dates, figures) in emails/summaries | Added explicit "do not invent" instructions in every system prompt, and told the model to use bracketed placeholders instead |
| Messy, unstructured meeting notes are hard to summarize consistently | Locked the output format to four fixed sections so results are predictable regardless of input messiness |

## Responsible AI Considerations

- **Review before use:** every output includes a visible disclaimer
  reminding the user to check facts, names, and tone before sending or
  acting on AI output.
- **No silent invention:** prompts instruct the model to flag missing
  information rather than guess it.
- **Data handling:** the API key and all inputs stay in the browser and
  go directly to the chosen provider — no third-party server sits in
  between.
- **Known limitation:** output quality depends on the underlying model
  and can vary; this tool assists drafting, it does not replace human
  judgment on final content.

## Impact / Productivity Improvement

Based on rough per-feature time estimates (shown live in the app's "time
saved" counter — 8 min/email, 12 min/meeting summary, 6 min/task plan),
a user running each tool a few times a day could reclaim roughly
20–45 minutes of manual drafting and organizing time per day.
