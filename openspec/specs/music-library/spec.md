# Music Library Specification

## Purpose

Keep a small local library of recently played tracks and favorites on the Roku device using the registry, independent of profiles and backend accounts.

## Requirements

### Requirement: Registry persistence and caps

The local music library SHALL persist recently played tracks under `musicoku_library_recent` and favorites under `musicoku_library_favorites` in the default Playlet registry section.

#### Scenario: Adding tracks enforces caps and ordering

- **WHEN** a track is added to recently played
- **THEN** entries are unique by `videoId`, newest first, and capped at 50
- **WHEN** a track is added to favorites
- **THEN** entries are unique by `videoId`, newest first, and capped at 200.

#### Scenario: Lists are independent

- **WHEN** recently played is cleared
- **THEN** favorites remain intact
- **AND** clearing favorites leaves recently played intact.

### Requirement: Corrupt and empty registry data

The library service SHALL ignore missing, corrupt, non-array, or malformed registry entries without throwing, and SHALL delete a registry key when its list becomes empty.

#### Scenario: Corrupt registry value is read

- **WHEN** a registry value cannot be parsed as an array of valid entries
- **THEN** the read returns an empty list
- **AND** the next write replaces the corrupt value with a clean array.

#### Scenario: Last entry is removed

- **WHEN** the last recently played or favorite entry is removed
- **THEN** the corresponding registry key is deleted.

### Requirement: History preference

The library SHALL honor the `music.history_enabled` preference (default `true`).

#### Scenario: History disabled

- **WHEN** `music.history_enabled` is `false`
- **THEN** adding to recently played is a no-op
- **AND** reading recently played returns an empty array
- **AND** favorites remain available.

#### Scenario: Preference missing or invalid

- **WHEN** the preferences object does not expose a valid `music.history_enabled` value
- **THEN** history is treated as enabled.

### Requirement: Service API boundary

Screens, jobs, and the companion remote SHALL use `MusicLibraryService` functions instead of reading or writing the registry keys directly.

#### Scenario: Caller records and toggles a track

- **WHEN** a caller records a played track or toggles a favorite
- **THEN** the service copies and sanitizes the input to the canonical `Track` contract
- **AND** recently played entries include `playedAt` while favorites do not
- **AND** returned lists are fresh plain associative arrays safe to cross job/SceneGraph boundaries.

#### Scenario: Toggle favorite

- **WHEN** `ToggleFavorite` is called for a track that is already a favorite
- **THEN** the track is removed and the function returns `false`
- **WHEN** it is called for a non-favorite
- **THEN** the track is added and the function returns `true`.
