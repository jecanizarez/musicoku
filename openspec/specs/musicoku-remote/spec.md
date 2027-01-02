# Musicoku Remote Specification

## Purpose

Provide a minimal companion web SPA, served by the Roku-side web server on port 8888, for searching music and controlling playback and queue state from a phone or computer on the same network.

## Requirements

### Requirement: Music search endpoint

The Roku web server SHALL expose `GET /api/music/search?q=<query>` returning catalog results as JSON.

#### Scenario: Search query is provided

- **WHEN** a client requests `/api/music/search` with a non-empty `q`
- **THEN** the response contains `tracks`, `albums`, `artists`, `playlists`, and `shelves` arrays from `MusicCatalogService.Search`
- **AND** `source` is included when the catalog reports it
- **AND** `error` is included only when the catalog reports a non-empty error
- **AND** the response is sent with `Cache-Control: no-cache`.

#### Scenario: Search query is empty

- **WHEN** a client requests `/api/music/search` with a missing or whitespace-only `q`
- **THEN** the response contains empty result arrays and no catalog lookup is performed.

### Requirement: Remote search UI and playback actions

The Musicoku Remote SPA SHALL let a user search tracks, albums, artists, and playlists, play a track, or enqueue a track.

#### Scenario: User searches from the remote

- **WHEN** the user submits a non-empty search query
- **THEN** the SPA calls `/api/music/search` and renders tracks, albums, artists, and playlists grouped by entity type
- **AND** network failures show a readable error message to the user.

#### Scenario: Remote JSON key casing

- **WHEN** the Roku server returns JSON with lowercase keys (for example `videoid` or `browseid`)
- **THEN** the remote normalizes both lowercase and camelCase keys before rendering.

#### Scenario: User plays or enqueues a track

- **WHEN** the user selects play or enqueue for a track with a `videoId`
- **THEN** the SPA posts the track payload to `POST /api/queue/play` with `audioOnly: true`
- **AND** the track metadata fields (`title`, `artist`, `album`, `durationText`, `durationSeconds`, `thumbnail`) are preserved for display and queue state.

### Requirement: Existing remote control contract

Musicoku Remote SHALL keep using the existing `PlayletApi` HTTP routes for queue/transport controls, preferences, profiles, and PoToken status/minting, and SHALL NOT include video-specific browsing screens in the MVP.

#### Scenario: Queue and transport controls

- **WHEN** playback is active
- **THEN** the remote exposes play/pause, next/previous, seek, and queue controls through the existing queue routes.

#### Scenario: PoToken minting

- **WHEN** the user starts PoToken minting from the remote
- **THEN** the existing browser BotGuard flow and `/api/innertube/potoken` route remain available.

#### Scenario: Now playing state

- **WHEN** the remote receives playback state for an audio-only track
- **THEN** the now-playing UI reflects the track metadata and does not require video thumbnails or video-specific controls.
