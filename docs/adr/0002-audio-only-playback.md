# ADR-002: Audio-only playback through local DASH manifest

- Status: Accepted
- Date: 2026-01-02

## Context

Playlet renders video through the Roku native `Video` node using a locally generated DASH manifest. Musicoku only needs audio. Rewriting the player stack would duplicate queueing, DRM, and transport logic that already works on device.

## Decision

1. Extend `VideoContentJob` with an `audioOnly` mode that sets `contentNode.audioOnly = true` and builds local `/api/dash` URLs with `audioOnly=true`.
2. Extend `DashManifest` and `DashRouter` to support `audioOnly=true`: include only adaptation sets whose formats start with `audio/` in `mimeType`, and omit video adaptation sets.
3. Keep the existing `VideoQueue` and `VideoPlayerDev` components for MVP; audio-only content plays through the native Roku `Video` node without video chrome where possible.
4. DRM tracks continue to use `/api/dash?url=<dashManifestUrl>` and `/api/innertube/get_drm_license`.

## Consequences

- Minimal changes to queue/player code and no new playback engine to validate.
- A dedicated `Audio` node or audio-focused player UI can replace this later without changing catalog contracts.
