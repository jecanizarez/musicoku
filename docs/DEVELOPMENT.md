# Musicoku development guide

## Architecture overview

Musicoku keeps Playlet's layered architecture and shrinks the domain to music:

```
UI (Roku SceneGraph)
  → orchestration / jobs (@job Tasks)
    → MusicCatalogService (InnerTube Music WEB_REMIX + fallback)
    → audio playback pipeline (InnertubeService /player + audio-only DASH)
      → infrastructure (HttpClient, Registry, cachefs, files)
```

The companion web app (`playlet-web`, branded **Musicoku Remote**) is served by the Roku-side `PlayletWebServer` on port 8888 and is a minimal SPA for search, queue, playback control, settings, and PoToken minting.

Internal BrighterScript names (`PlayletLib`, `PlayletWebServer`, `playlet-web`, package directory names) are kept for compatibility with the upstream component library; user-visible branding is **Musicoku**. See `docs/adr/0004-keep-internal-playlet-names.md`.

## Layers and ownership

| Layer | Location | Rule |
| --- | --- | --- |
| Catalog API | `playlet-lib/src/components/Services/MusicCatalog/` | Returns music domain values; no SceneGraph UI code. |
| Innertube transport | `playlet-lib/src/components/Services/Innertube/` | HTTP requests and response parsing only. |
| Audio pipeline | `playlet-lib/src/components/VideoPlayer/`, `Services/Dash/`, `VideoPlayerDev/` | Audio-only source selection, manifest, queue/player. |
| UI | `playlet-lib/src/components/Screens/`, `components/Music/` | SceneGraph components; reads services via fields/bindings. |
| Companion web | `playlet-web/src/`, `components/Web/PlayletWebServer/` | Minimal Musicoku Remote. |
| Infrastructure | `playlet-lib/src/source/` | Shared utilities, HTTP client, persistence. |

## Music domain contract

See `docs/architecture/music-contracts.md`. The canonical shapes are flat associative arrays that can be stored on `ContentNode` fields:

- `Track`: `type:"track"`, `videoId`, `title`, `artist`, `album`, `durationText`, `durationSeconds`, `thumbnail`
- `Album`: `type:"album"`, `browseId`, `title`, `artist`, `year`, `thumbnail`, `itemCount`
- `Artist`: `type:"artist"`, `browseId`, `title`, `subtitle`, `thumbnail`
- `Playlist`: `type:"playlist"`, `browseId`, `title`, `author`, `thumbnail`, `itemCount`
- `Shelf`: `title`, `items:[…]`

Services return these shapes and never SceneGraph nodes; the job/UI boundary converts them to `ContentNode`s.

## Spec-driven development (OpenSpec)

OpenSpec tracks the expected behavior of each capability in `openspec/specs/` and the plans for upcoming behavior changes in `openspec/changes/`. Read the relevant spec before changing catalog, playback, library, remote, or UI behavior, and update specs through an OpenSpec change rather than editing `openspec/specs/` directly (except for correcting documentation drift).

Typical flow for a behavior change on branch `feature/<scope>-<slug>`:

```text
/openspec-propose "<idea>"     # plan: proposal, spec deltas, design, tasks
/openspec-apply-change         # implement tasks and tests
/openspec-archive-change       # sync specs and archive the change
npm run specs:validate
```

`openspec/config.yaml` holds the project constraints every artifact must follow (music-only MVP, WEB_REMIX backend, audio-only pipeline, Playlet* internal names, services boundary, ADR requirement). The OpenCode workflow skills live in `.agents/skills/` and are committed to the repository. See `CONTRIBUTING.md` for the Gitflow integration and CI expectations.

OpenSpec CLI 2.5+ requires Node.js 22.20 or newer. Install it with Homebrew (`brew install openspec`) or `npm install -g @fission-ai/openspec@latest`, and keep the CLI on `PATH` ahead of older global installs.

## Testing

- Parser tests use fixtures captured from `music.youtube.com/youtubei/v1/*` and `/youtubei/v1/player`.
- Keep fixtures small and redact volatile fields if needed.
- Roku integration checks run on a developer-mode device; CI runs lint, format, test build, and library build.
