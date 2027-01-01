# ADR-003: Musicoku Remote as a minimal companion SPA

- Status: Accepted
- Date: 2026-01-02

## Context

Playlet ships `playlet-web`, a Svelte SPA served by a web server running inside the Roku app on port 8888. It provides remote control, casting, settings, and browser-side PoToken minting via BotGuard. A full music browsing UI in the browser is not required for the MVP.

## Decision

1. Keep `PlayletWebServer` and the static Svelte build pipeline.
2. Rebrand the companion as **Musicoku Remote** and reduce it to:
   - track search and “play / enqueue” actions,
   - playback and queue controls,
   - basic settings,
   - PoToken status and minting.
3. Do not port video-specific screens, video bookmarks, or Invidious account UI to the Musicoku remote for the MVP.
4. Keep the existing `PlayletApi`/`InvidiousApi` HTTP contract where possible so the Roku server routes stay stable.

## Consequences

- PoToken minting stays available from a phone browser without new infrastructure.
- The companion remains optional: Musicoku works on the TV UI alone.
