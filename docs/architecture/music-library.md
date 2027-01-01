# Local music library (recently played & favorites)

Musicoku keeps a small local library on the Roku device using the registry. It is intentionally independent of profiles and backend accounts for the MVP, and it only stores the canonical `Track` fields described in [music-contracts.md](music-contracts.md) plus `playedAt` for recently played entries.

## Registry keys

All keys live in the default `Playlet` registry section (`RegistryUtils.DEFAULT_SECTION`) and are written as compact JSON arrays through `RegistryUtils.Read` / `RegistryUtils.Write` and `StringUtils.ParseJsonSafe` / `FormatJson`.

| Key | Value | Cap |
| --- | --- | --- |
| `musicoku_library_recent` | JSON array of recently played tracks, newest first. Each entry is a `Track` plus `playedAt` (epoch seconds from `TimeUtils.Now().AsSeconds()`). | 50 |
| `musicoku_library_favorites` | JSON array of favorite tracks, newest first. | 200 |

Notes:

- Entries are unique by `videoId`; adding an existing recently played track moves it to the front, and toggling a favorite removes it.
- Missing, corrupt, non-array or malformed entries are ignored; `Read` never throws and the next write replaces corrupt data with a clean array.
- An empty list deletes its registry key.
- Roku limits application registry storage (about 16 KB compressed on older firmware, 32 KB on newer firmware). The caps above are upper bounds; keep registry usage in mind if more library data is added later.
- The two keys are independent: clearing recently played leaves favorites intact and vice versa.

## Service API

`playlet-lib/src/components/Services/MusicLibrary/MusicLibraryService.bs` is a plain BrighterScript namespace (no SceneGraph node required for the MVP). Functions take the Preferences node or any associative array exposing `music.history_enabled` (missing/invalid defaults to enabled).

```brighterscript
namespace MusicLibraryService
    function AddToRecentlyPlayed(track as object, preferences as object) as void
    function GetRecentlyPlayed(preferences as object) as object   ' Track[] with playedAt, newest first
    function ToggleFavorite(track as object, preferences as object) as boolean  ' true if now favorite
    function IsFavorite(videoId as string, preferences as object) as boolean
    function GetFavorites(preferences as object) as object        ' Track[], newest first
    function ClearRecentlyPlayed(preferences as object) as void
    function ClearFavorites(preferences as object) as void
end namespace
```

`AddToRecentlyPlayed` is a no-op when `music.history_enabled` is `false`; `GetRecentlyPlayed` returns an empty array in that case. Favorites are always available while the `music.history_enabled` preference is off.

## Preferences

`playlet-lib/src/config/preferences.json5` defines:

- `music.history_enabled` (boolean, default `true`) under the `Music library` section, controlling the recently played list.
- `sponsorblock.enabled` now defaults to `false` (keys and UI entries remain in place).

## Integration notes

- UI screens and the web companion should call the `MusicLibraryService` functions rather than reading or writing the registry keys directly.
- Tracks passed to `AddToRecentlyPlayed` / `ToggleFavorite` are copied and sanitized to the `Track` contract; callers do not need to include `type` or `playedAt`.
- Recently played entries returned by `GetRecentlyPlayed` include `playedAt`; favorites do not.
- Both lists return fresh plain associative arrays, safe to pass across job/SceneGraph boundaries.
