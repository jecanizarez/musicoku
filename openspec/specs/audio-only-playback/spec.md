# Audio-Only Playback Specification

## Purpose

Play music tracks without video by reusing Musicoku's existing Roku queue and player pipeline with an audio-only flag and a locally generated audio-only DASH manifest.

## Requirements

### Requirement: Audio-only content requests

`VideoContentJob` SHALL treat a request as audio-only when `input.audioOnly` or `contentNode.audioOnly` is true.

#### Scenario: Music track is prepared for playback

- **WHEN** a content node with `audioOnly = true` is prepared by `VideoContentJob`
- **THEN** the generated content node fields include `audioOnly: true`
- **AND** local `/api/dash` URLs include the query parameter `audioOnly=true`
- **AND** no playable video format is required to start playback.

### Requirement: Audio-only stream selection

When `audioOnly` is true, stream source selection SHALL prefer adaptive audio formats, or a DRM `dashUrl` when DRM is required, rather than requiring a playable video format.

#### Scenario: Metadata exposes adaptive audio formats

- **WHEN** a track's player metadata exposes at least one format whose `mimeType` starts with `audio/`
- **THEN** the job selects the adaptive/DASH stream source for playback.

#### Scenario: Track requires DRM

- **WHEN** a track requires DRM and exposes a `dashUrl`
- **THEN** the job uses the DRM DASH URL path with the existing license handling
- **AND** the audio-only flag is preserved.

### Requirement: Audio-only DASH manifest

`/api/dash` SHALL return an MPD containing only audio AdaptationSets when `audioOnly=true`.

#### Scenario: Manifest generation filters out video

- **WHEN** a client requests `/api/dash?videoLoadId=...&audioOnly=true`
- **THEN** the returned MPD includes AdaptationSets built from `metadata.adaptiveFormats` whose `mimeType` starts with `audio/`
- **AND** the returned MPD contains no video AdaptationSets.

#### Scenario: Regular video request is unchanged

- **WHEN** a client requests `/api/dash` without `audioOnly=true`
- **THEN** the existing video manifest behavior is preserved.

### Requirement: Queue and flag propagation

The `audioOnly` flag SHALL be preserved when music content nodes are queued, passed to the player, and exposed through queue state.

#### Scenario: Remote or UI queues a music track

- **WHEN** a music track is played or enqueued from the Roku UI or Musicoku Remote
- **THEN** the resulting content node keeps `audioOnly = true` through the queue and into `VideoPlayerDev`.

#### Scenario: Existing transport controls remain available

- **WHEN** an audio-only track is playing through the Roku native `Video` node
- **THEN** `play`, `pause`, `next`, `previous`, and `seek` controls continue to operate on the queue.

### Requirement: Device playback validation

Audio-only playback SHALL be verifiable on a Roku device with the dev build.

#### Scenario: Dev build plays a music track

- **WHEN** a music track is played on the Roku dev app
- **THEN** the player reaches the playing state using an `/api/dash` URL with `audioOnly=true`.
