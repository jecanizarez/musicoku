# Music Catalog Specification

## Purpose

Discover music catalog entities (tracks, albums, artists, playlists, home shelves) from YouTube Music through InnerTube and expose them as the domain contracts in `docs/architecture/music-contracts.md`.

## Requirements

### Requirement: Playable track identity

Every catalog track SHALL expose a non-empty `videoId` for playback and SHALL conform to the `Track` contract in `docs/architecture/music-contracts.md`.

#### Scenario: Track is mapped from a catalog response

- **WHEN** the catalog parses a playable track item
- **THEN** the item is a flat associative array with `type: "track"` and a non-empty `videoId`
- **AND** duplicate `videoId` values are removed before results are returned.

### Requirement: YouTube Music WEB_REMIX primary search

The catalog service SHALL search YouTube Music using the InnerTube `WEB_REMIX` client (`clientName` `WEB_REMIX`, client name header `67`) before attempting any fallback source.

#### Scenario: Search returns music entities

- **WHEN** a caller searches with a non-empty query
- **THEN** the result contains arrays `tracks`, `albums`, `artists`, `playlists`, and `shelves`
- **AND** each parsed entity conforms to the corresponding contract in `docs/architecture/music-contracts.md`
- **AND** `source` is `web_remix` when the WEB_REMIX search supplies playable tracks.

#### Scenario: Empty or whitespace query

- **WHEN** a caller searches with an empty or whitespace-only query
- **THEN** the catalog returns empty result arrays without issuing a catalog lookup.

### Requirement: YouTube fallback search

When the WEB_REMIX search returns an error or no playable tracks, the catalog service SHALL fall back to regular YouTube InnerTube search and map `videoRenderer` results to `Track` entries.

#### Scenario: WEB_REMIX returns no tracks

- **WHEN** a WEB_REMIX search completes with no playable tracks or with an error
- **AND** the YouTube fallback returns at least one playable track
- **THEN** the result includes the fallback tracks
- **AND** `source` is `youtube_fallback`
- **AND** the primary search error is cleared.

#### Scenario: Both sources fail

- **WHEN** both WEB_REMIX and the YouTube fallback return no playable tracks
- **THEN** the result still returns valid empty arrays for every entity collection
- **AND** an `error` string is returned only when the fallback reports one.

### Requirement: Browsing albums, artists, playlists, and home

The catalog service SHALL browse albums (`MPREb_` browse IDs), artists (`UC` browse IDs), playlists (`VL` browse IDs), and the music home feed (`FEmusic_home`) through the WEB_REMIX browse endpoint.

#### Scenario: Album lookup

- **WHEN** a caller requests an album with a non-empty browse ID
- **THEN** the result contains an `album` object conforming to the `Album` contract and a `tracks` array
- **AND** a missing browse ID returns an `error` without issuing a network lookup.

#### Scenario: Playlist lookup normalizes the browse ID

- **WHEN** a caller requests a playlist using either a `VL...` browse ID or a raw playlist ID
- **THEN** the catalog uses a single `VL`-prefixed browse ID for the lookup.

#### Scenario: Artist lookup

- **WHEN** a caller requests an artist with a non-empty browse ID
- **THEN** the result contains `tracks`, `albums`, `playlists`, and `shelves` arrays plus the parsed `artist` when available.

#### Scenario: Home feed is region-restricted

- **WHEN** the WEB_REMIX browse response contains a `messageRenderer` or no shelves
- **THEN** the catalog returns an empty `shelves` array and an `error` string instead of throwing.

### Requirement: Response parsing resilience

The parser SHALL ignore malformed or unplayable catalog items and parse localized numeric text without throwing.

#### Scenario: Malformed item in a renderer list

- **WHEN** a response item lacks the required fields for its entity type
- **THEN** that item is skipped and the remaining entities are still parsed.

#### Scenario: Localized numeric metadata

- **WHEN** a renderer contains localized metadata such as a duration or item count
- **THEN** `durationSeconds` and `itemCount` are returned as positive integers when parseable and `0` otherwise.
