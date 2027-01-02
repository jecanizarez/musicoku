# Music UI Specification

## Purpose

Expose music discovery, collection browsing, and audio-only queue playback on the Roku TV screens while keeping user-visible branding as Musicoku.

## Requirements

### Requirement: Music home

`HomeScreen` SHALL load music content through `MusicHomeJob` using `MusicCatalogService.GetHome` and fall back to the local music library when catalog shelves are unavailable.

#### Scenario: Catalog shelves are available

- **WHEN** the home screen becomes visible
- **THEN** it requests the music home feed and renders the returned shelves as content rows.

#### Scenario: Catalog home is empty or fails

- **WHEN** the catalog returns no shelves or an error
- **THEN** the home screen falls back to shelves for non-empty recently played and favorites lists from `MusicLibraryService`.

#### Scenario: No home content exists

- **WHEN** neither catalog nor local library content is available
- **THEN** the home screen hides the row list and displays the localized hint "Search for music to start listening".

### Requirement: Music search screen

`SearchScreen` SHALL run music searches through `MusicSearchJob` and `MusicCatalogService.Search`, and display results in Songs, Albums, Artists, and Playlists shelves.

#### Scenario: Search returns results

- **WHEN** a user submits a music search query
- **THEN** the screen renders each non-empty result category as a row of music items
- **AND** selecting a track plays it as audio-only
- **AND** selecting an album, artist, or playlist opens the music collection view.

#### Scenario: Search returns no results

- **WHEN** the search returns no playable entities
- **THEN** the screen clears the result list and reports the empty result state without crashing.

### Requirement: Music collection screen

`MusicCollectionScreen` SHALL load album, artist, or playlist details through `MusicCollectionJob` and render the collection header and its tracks or shelves.

#### Scenario: Album or playlist is opened

- **WHEN** an album or playlist is opened with a browse ID
- **THEN** the job calls `GetAlbum` or `GetPlaylist` respectively, renders the header (title, subtitle, thumbnail), and lists the collection tracks.

#### Scenario: Artist is opened

- **WHEN** an artist is opened with a browse ID
- **THEN** the job calls `GetArtist` and renders the available tracks, albums, playlists, and shelves.

#### Scenario: Collection has no renderable rows

- **WHEN** a collection returns no tracks and no shelves
- **THEN** the screen clears its content and reports `hasContent: false` without crashing.

### Requirement: Music content nodes

`MusicContentUtils` SHALL convert catalog entities into SceneGraph content nodes without leaking HTTP or service code into UI components.

#### Scenario: Track becomes a playable node

- **WHEN** a `Track` is converted to a content node
- **THEN** the node has `type = "video"`, `musicType = "track"`, `videoId`, `title`, `artist`, `album`, duration fields, thumbnail, and `audioOnly = true`.

#### Scenario: Collection entity becomes a navigable node

- **WHEN** an album, playlist, or artist is converted to a content node
- **THEN** the node keeps `browseId` and `musicType` set to `album`, `playlist`, or `artist` so the UI can open the matching collection screen.

### Requirement: User-visible Musicoku branding

All user-visible strings, app names, dialog titles, and remote branding SHALL say Musicoku, while internal `Playlet*` identifiers and package/directory names remain unchanged.

#### Scenario: User opens the app or remote

- **WHEN** the user views the Roku app, its dialogs, or Musicoku Remote
- **THEN** user-visible branding is Musicoku
- **AND** internal identifiers such as `PlayletLib`, `PlayletWebServer`, `PlayletApi`, and `playlet-web` are not renamed.
