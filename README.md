# Pitch Assistant

Live AI co-presenter. A video avatar appears on screen alongside the human pitcher during a live pitch, lip-synced in real time, complementing the human with statistics, technical depth, prepared diagrams, and audience Q&A.

Built on Next.js 16, React 19, Tavus CVI, Claude, and Supabase.

> **Status:** v1 skeleton. Requires API keys and a trained Tavus replica before it does anything useful. See `INTERNAL.md` for build phase tracking.

## Quick start

```bash
npm install
cp .env.example .env.local
# Fill in API keys in .env.local
npm run dev
```

Then visit:

- `http://localhost:3000` — landing / pitch dashboard
- `http://localhost:3000/conductor` — live conductor (laptop, controlled by pitcher)
- `http://localhost:3000/avatar` — full-screen avatar (projector)
- `http://localhost:3000/pitches` — pitch editor

## Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 16 (App Router) + React 19 + Tailwind 4 |
| Avatar | Tavus CVI |
| LLM | Claude (Sonnet 4.6 default, Opus 4.7 for Q&A) |
| STT | OpenAI Whisper (audience question transcription) |
| Storage + Realtime | Supabase |
| Hosting | Vercel |

## Architecture

```
laptop on stage
├── /conductor   (laptop screen, pitcher's control panel)
└── /avatar      (HDMI to projector, full-screen avatar)

Bluetooth clicker  →  push-to-talk
Lavalier mic       →  audience Q capture
```

The two pages communicate over a Supabase realtime channel. Everything else is server actions / API routes.

## Repo layout

| Directory | Owner |
|---|---|
| `app/`, `lib/`, `components/`, `hooks/`, `prompts/` | **Engine Layer** — reusable, generic |
| `content/` | **Product Layer** — Becca-specific pitch data |

This split mirrors Schedule A of the founders agreement — engine code stays portable, product content stays separate.

## License

Proprietary. All rights reserved.
