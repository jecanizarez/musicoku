# Music domain contracts

All catalog and playback code in Musicoku agrees on the following shapes. They are plain associative arrays so they can cross job/SceneGraph boundaries safely.

## Track

```brighterscript
{
    type: "track"
    videoId: "Cr8K88UcO0s"
    title: "Tití Me Preguntó"
    artist: "Bad Bunny"
    album: "Un Verano Sin Ti"
    durationText: "4:04"
    durationSeconds: 244
    thumbnail: "https://…"
}
```

`videoId` is the only field required for playback. A track is usually the audio-only version of a YouTube video; the player fetches audio-only streams with `/youtubei/v1/player`.

## Album

```brighterscript
{
    type: "album"
    browseId: "MPREb_tZC7e1H5mfm"
    title: "Un Verano Sin Ti"
    artist: "Bad Bunny"
    year: "2022"
    thumbnail: "https://…"
    itemCount: 17
}
```

`MusicCatalogService.GetAlbum(browseId)` returns:

```brighterscript
{
    album: Album
    tracks: Track[]
    error?: string
}
```

## Artist

```brighterscript
{
    type: "artist"
    browseId: "UCiY3z8HAGD6BlSNKVn2kSvQ"
    title: "Bad Bunny"
    subtitle: "Artist"
    thumbnail: "https://…"
}
```

## Playlist

```brighterscript
{
    type: "playlist"
    browseId: "VLPL…"   ' the browseId used with WEB_REMIX browse
    playlistId: "PL…"   ' optional raw playlist id
    title: "…"
    author: "…"
    thumbnail: "https://…"
    itemCount: 80
}
```

## Search results

```brighterscript
{
    tracks: Track[]
    albums: Album[]
    artists: Artist[]
    playlists: Playlist[]
    shelves: Shelf[]
    continuation?: string
    source?: "web_remix" | "youtube_fallback"
    error?: string
}
```

Search order in `MusicCatalogService.Search`:

1. `InnertubeMusic.Search(query, options)` using `WEB_REMIX` at `https://music.youtube.com/youtubei/v1/search`.
2. If no playable tracks are returned (for example when YouTube Music is region-restricted), fall back to regular YouTube InnerTube search (`InnertubeService.Search`) and map `videoRenderer` results to `Track` entries.

## Browse / home

`InnertubeMusic.Browse(browseId, options)` supports:

- Album: `MPREb_…`
- Artist: `UC…`
- Playlist: `VL…`
- Home / charts / explore if available in the region: `FEmusic_home`, `FEmusic_explore`, `FEmusic_charts`

`MusicCatalogService.GetHome` returns `{ shelves: Shelf[], error?: string }` and must degrade gracefully when YouTube Music returns a `messageRenderer` (for example “only available to Premium members in your area”).

## Audio playback

- `VideoContentJob` accepts `audioOnly: true` for music tracks.
- `/api/dash?videoLoadId=…&audioOnly=true` returns an MPD with **only audio AdaptationSets** built from `metadata.adaptiveFormats` where `mimeType` starts with `audio/`.
- When `audioOnly` is set, `SelectStreamSource` prefers `AdaptiveFormats` (or DRM `dashUrl` when DRM is required) and does not require any playable video format.
- `metadata` and `contentNode.url` continue to flow through `VideoQueue` and `VideoPlayerDev`, so existing `play/pause/next/previous/seek` controls and queue behavior apply unchanged.
- `contentNode.audioOnly = true` lets the player/UI hide video-specific chrome when needed.

## Companion remote API

The Roku-side `PlayletWebServer` (`:8888`) serves the `playlet-web` SPA and exposes the existing queue/preferences/profile/PoToken routes. For Musicoku, the remote's primary flow is:

- `GET /api/state`
- `POST /api/queue/play` with `{ videoId, title, artist, audioOnly: true, … }`
- Queue/transport controls already exposed by `VideoQueueRouter`
- `POST /api/innertube/potoken` and `/api/innertube/proxy` unchanged
