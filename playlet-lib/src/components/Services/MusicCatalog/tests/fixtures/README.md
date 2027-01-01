# Music API fixtures

Captured from YouTube's public InnerTube endpoints on 2026-01-02 for parser tests:

- `music_search_webremix.json`: `POST https://music.youtube.com/youtubei/v1/search` with `WEB_REMIX` context, query `bad bunny` (region where YT Music home is premium-gated, so no songs are returned; good for parser fallback tests).
- `music_album_webremix.json`: `POST https://music.youtube.com/youtubei/v1/browse` with album browse id; tracks carry `playlistItemData.videoId`.
- `music_search_message.json` / `music_browse_message.json`: region-restricted/empty responses with `messageRenderer`.
- `youtube_search_fallback.json`: `POST https://www.youtube.com/youtubei/v1/search` (WEB client) used by the fallback mapper; trimmed to a few `videoRenderer` items.
- `music_player_audio.json`: `POST https://www.youtube.com/youtubei/v1/player` with TV_DOWNGRADED client, visitorData and livingRoomPoTokenId; `adaptiveFormats` trimmed to audio-only entries with `signatureCipher`.

These are test data only; they are excluded from the production package by the `tests` folder rule in `bsconfig.base.jsonc`.
