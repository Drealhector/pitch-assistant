# Pitch Assistant

A futuristic prep flow for the Live AI Pitch Assistant. Three modules feed into a future "live presenter" mode:

- **Voice Assistant** — clone your voice or pick from a library, with a guided cursor tour
- **Video Assistant** — clone yourself on camera or pick a template, paired with any saved voice
- **Pitch** — Claude-style chat that asks at most 10 personalized questions and generates a tailored pitch

Built on Next.js 16, React 19, Tailwind 4, React Three Fiber, Motion, and Claude. Convex schema and functions are wired and ready to activate when the deployment is provisioned.

## Status

- ✅ Landing, Voice, Video, Pitch routes — fully built UI/UX
- ✅ Streaming pitch chat (Claude Sonnet 4.6) and pitch generation (Claude Opus 4.7)
- ✅ Voice / video / session state persisted in `localStorage` via `LocalStoreProvider`
- ✅ Animated tour-guide cursor on Voice Assistant
- ✅ Convex schema (`voices`, `videos`, `pitchSessions`, `materials`, `chatMessages`) + CRUD ready to deploy
- ⏳ ElevenLabs voice cloning — clone forms are mocked; UI is real
- ⏳ Tavus video cloning — clone forms are mocked; UI is real
- ⏳ Live presenter mode (`/conductor`, `/avatar`) — to be rebuilt on top of the prep flow

## Quick start

```bash
npm install
cp .env.example .env.local
# Optional: fill in API keys (works in demo mode without them)

npm run dev
```

Visit `http://localhost:3000`.

### Demo mode (no API keys)

The app works without any keys configured:

- **Voice / Video Assistant**: voices and videos persist in `localStorage`. Mocked clone flows insert local entries.
- **Pitch chat**: `/api/pitch/chat` and `/api/pitch/generate` fall back to canned streaming responses when `ANTHROPIC_API_KEY` is missing.
- **Voice notes**: `/api/voicenote/transcribe` returns a placeholder transcript when `OPENAI_API_KEY` is missing.

### Real mode

Add API keys to `.env.local` to enable real LLM and Whisper:

```env
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
```

When `NEXT_PUBLIC_CONVEX_URL` is set the Convex provider activates automatically. To provision Convex when your subscription is active:

```bash
npx convex dev
# follow prompts, paste the URL into .env.local
```

The schema in `convex/schema.ts` and the CRUD modules in `convex/voices.ts`, `convex/videos.ts`, `convex/pitchSessions.ts`, `convex/materials.ts`, and `convex/chatMessages.ts` are ready to deploy with no further changes — `npx convex dev` will push them and start the realtime sync.

## Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 16 (App Router) + React 19 + Tailwind 4 |
| 3D backdrop | React Three Fiber + drei (`MeshDistortMaterial`, `Sparkles`, `Float`) |
| Animation | Motion (`motion/react`) — page transitions, hover, tour cursor springs |
| LLM | Claude (Sonnet 4.6 streaming chat, Opus 4.7 long-form generation) |
| STT | OpenAI Whisper for voice notes |
| Persistence | LocalStorage today; Convex schema deploy-ready |
| Voice clone | ElevenLabs (deferred — mocked) |
| Video clone | Tavus CVI (deferred — mocked) |

## Repo layout

```
app/
  layout.tsx, page.tsx, globals.css
  voice/page.tsx, video/page.tsx, pitch/page.tsx
  api/
    pitch/chat/route.ts        Claude streaming chat (SSE)
    pitch/generate/route.ts    Claude streaming pitch generation (SSE)
    voicenote/transcribe/route.ts  Whisper transcription
components/
  shell/   AppShell, BackdropScene (R3F), NavCard
  voice/   VoiceList, VoiceCloneForm, TourGuideCursor, TourScripts
  video/   VideoList, VideoCloneForm
  pitch/   PitchIntro, PitchChat, QuestionCounter, UploadDock, PitchResult
  ui/      Button, Card, Input, Textarea (shadcn-style)
  shared/  ErrorBoundary
convex/    schema.ts + CRUD per table (deploy when ready)
hooks/     useTourGuide, useStreamingChat, usePrefersReducedMotion, useMicRecording
lib/
  cn.ts            clsx + tailwind-merge
  anthropic.ts     Centralized Claude client + model ids
  tavus.ts         Tavus client (stub)
  prompts/         pitchChat.ts, pitchGenerate.ts
  store/LocalStore.tsx   Persistence + actions for voices/videos/sessions
```

## How the prep flow connects

1. **Voice Assistant** — clone or pick a voice → saved to `voices`
2. **Video Assistant** — clone or pick a video → saved to `videos`, optionally linked to a `voiceId`
3. **Pitch** — explanation → 10-question chat → streamed pitch generation

Voices saved in either Voice or Video Assistant appear in both, because both pages read from the shared `voices` collection.

## Migration to Convex (when you recharge)

The LocalStore is intentionally structured to mirror the Convex schema. To switch:

1. Run `npx convex dev` and paste the URL into `.env.local`
2. Replace the `useVoices()` / `useVideos()` / etc. imports in pages with `useQuery(api.voices.list)` (Convex types regenerate automatically)
3. Replace `useStore().addVoice()` calls with `useMutation(api.voices.create)`
4. Drop `LocalStoreProvider` from `app/layout.tsx`

The schema, indexes, and mutation signatures are 1:1 between LocalStore and Convex — no data shape changes required.

## License

Proprietary. All rights reserved.
