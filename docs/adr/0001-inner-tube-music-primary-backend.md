# ADR-001: InnerTube Music (`WEB_REMIX`) as primary catalog backend

- Status: Accepted
- Date: 2026-01-02

## Context

Musicoku needs music catalog discovery (tracks, albums, artists, playlists) and audio playback on Roku. Playlet already supports InnerTube and an Invidious-compatible backend. Invidious is video-centric, instance-dependent, and does not expose YouTube Music entities such as albums or artists.

## Decision

1. Use InnerTube as the primary backend.
2. Use the YouTube Music web client (`WEB_REMIX`, client name `67`) for catalog search/browse endpoints under `https://music.youtube.com/youtubei/v1/`.
3. Keep regular YouTube InnerTube search as a graceful fallback when YouTube Music returns no tracks or is region-restricted.
4. Reuse Playlet's existing TV `/player` flow (including `TV_DOWNGRADED`, STS and `/v2/decipher`) to obtain audio-only streams for each track `videoId`.
5. Do not include Invidious in the MVP; it may be added later behind `MusicCatalogService` if a fallback provider is needed.

## Consequences

- Catalog parsing must handle YouTube Music renderers (`musicResponsiveListItemRenderer`, `musicTwoRowItemRenderer`, shelves).
- Playback can reuse the most battle-tested Playlet code path and PoToken/decipher infrastructure.
- Region restrictions on YouTube Music are handled by fallback search and empty-home degradation.
