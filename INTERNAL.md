# INTERNAL — Pitch Assistant build notes

> Internal-only. Do not include real keys, customer data, or sensitive business info in this file.

## Build phase tracker

- [x] **Phase 0** — Account setup + repo skeleton _(scaffolded, awaiting API keys)_
- [ ] **Phase 1** — Tavus replica + first lip-sync test
- [ ] **Phase 2** — Conductor app skeleton + Claude wiring
- [ ] **Phase 3** — Push-to-talk + live segment playback
- [ ] **Phase 4** — Q&A mode + slide trigger system
- [ ] **Phase 5** — Polish + offline fallbacks
- [ ] **Phase 6** — Becca pitch content (script + FAQ + diagrams)
- [ ] **Phase 7** — Rehearsal sprint

Plan reference: `~/.claude/plans/can-you-describe-becca-sequential-treasure.md` (rename when convenient).

## Architectural decisions

| # | Decision | Reason |
|---|---|---|
| 1 | Two browser windows (conductor + avatar) over single split-screen | Lets conductor run on laptop while avatar is full-screen on projector via HDMI dual-output |
| 2 | Convex reactive queries over WebSocket-from-scratch | Founder already runs Convex elsewhere; reactive queries replace explicit channels |
| 3 | Tavus CVI over self-hosted lip-sync (Hedra/SadTalker) | Ships in 3 weeks. Self-host saves 30× per pitch but costs 2-3 mo + 1 ML eng. Defer to v2. |
| 4 | Sonnet 4.6 for narration, Opus 4.7 for Q&A | Sonnet is fast + cheap for scripted segments. Opus is more accurate for live Q&A under pressure. |
| 5 | Push-to-talk over wake-word | Reliability. PTT is deterministic on stage; wake-word fails in noisy rooms. |
| 6 | Pre-recorded MP4 fallback | When WiFi dies during a pitch, the show goes on. |

## Known TODOs (pre-keys)

- [ ] All `lib/*.ts` wrappers throw "not configured" until env vars are set. Wire them in Phase 1+.
- [ ] No content yet under `content/becca-seed-pitch/`. Phase 6 work.
- [ ] No real Tavus replica yet. Phase 1.
- [ ] Convex schema is defined in `convex/schema.ts` but a deployment is not yet provisioned. Run `npx convex dev` to push it.
- [ ] `convex/_generated/` contains placeholder stubs (committed so the project type-checks pre-`convex dev`). Convex regenerates them on first run; commit the resulting diff once.

## Cost tracker

Update after every billing cycle.

| Month | Tavus | Claude | OpenAI | Convex | Vercel | Total |
|---|---|---|---|---|---|---|
| _example_ | $99 | $4.20 | $0.80 | $25 (Convex Pro) | $0 | $129 |

## Risks log

See plan file for the full risks-and-mitigations table. Update with anything discovered during build.

## Day-of pitch checklist

- [ ] Clicker charged
- [ ] Lavalier mic batteries fresh
- [ ] HDMI adapter packed
- [ ] Backup HDMI cable packed
- [ ] Mobile hotspot ready (WiFi backup)
- [ ] Backup laptop loaded with offline MP4s
- [ ] `.env.local` synced to backup laptop
- [ ] Sound check in venue
- [ ] Projector handshake tested
