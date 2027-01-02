# Contributing to Musicoku

Musicoku is a music-only fork of [Playlet](https://github.com/iBicha/playlet) for Roku.
We follow a lightweight Gitflow workflow and Conventional Commits for commits and pull request titles.

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | Production releases. Protected. Only receives PRs from `release/*` and `hotfix/*`. |
| `staging` | Integration branch. Protected. Target of `feature/*`, `fix/*`, `chore/*`, `refactor/*`, `test/*`, and `docs/*`. |
| `feature/<scope>-<slug>` | New functionality. Branch from `staging`, PR back to `staging`. |
| `fix/<scope>-<slug>` | Bug fixes. Branch from `staging`, PR back to `staging`. |
| `chore/<scope>-<slug>` | Tooling, configuration, cleanup. PR to `staging`. |
| `refactor/<scope>-<slug>` | Behavior-preserving refactors. PR to `staging`. |
| `test/<scope>-<slug>` | Test-only changes and fixtures. PR to `staging`. |
| `docs/<scope>-<slug>` | Documentation and ADRs. PR to `staging`. |
| `release/<version>` | Release preparation. `staging` → `main`. Tag `vX.Y.Z` after merge. |
| `hotfix/<version>` | Urgent production fix. Branch from `main`, PR to `main`, then back-merge to `staging`. |

## Commit and PR titles

Use Conventional Commits:

```
<type>(<scope>): <short imperative summary>
```

Allowed types: `feat`, `fix`, `chore`, `refactor`, `test`, `docs`, `perf`, `build`, `ci`, `revert`.

Preferred scopes: `catalog`, `innertube`, `audio`, `player`, `ui`, `library`, `web`, `server`, `config`, `repo`, `ci`, `specs`, `docs`.

Examples:

```
feat(catalog): add YouTube Music WEB_REMIX search
feat(audio): generate audio-only DASH manifest
feat(ui): add music search results screen
chore(repo): configure gitflow and PR checks
```

The pull request title is validated in CI and becomes the squash commit message when merged into `staging`.

## Merge strategy

- `feature/*`, `fix/*`, `chore/*`, `refactor/*`, `test/*`, `docs/*` → `staging`: **squash merge**.
- `release/*` and `hotfix/*` → `main`: **merge commit** (do not squash release history).
- After every release or hotfix, merge `main` back into `staging`.

## Spec-driven development with OpenSpec

Behavior is specified with [OpenSpec](https://openspec.dev/) and lives in the repo:

- `openspec/specs/<capability>/spec.md` — how the system behaves today (the source of truth for observable behavior).
- `openspec/changes/<change-name>/` — in-flight plans with `proposal.md`, spec deltas, `design.md` when needed, and `tasks.md`.
- `openspec/config.yaml` — project constraints and artifact rules used by the OpenSpec workflows.

Baseline capabilities: `music-catalog`, `audio-only-playback`, `music-library`, `musicoku-remote`, and `music-ui`.

For any change that alters observable behavior (including bug fixes that change outcomes):

1. Branch from `staging` using the matching Gitflow branch, e.g. `feature/catalog-playlist-import`.
2. Plan before coding with `/openspec-propose "<idea>"` in OpenCode. Review `proposal.md`, spec deltas, design, and tasks before implementing.
3. Implement with `/openspec-apply-change`, adding tests and fixtures as required.
4. Before merging, run `/openspec-archive-change` so the change moves to `openspec/changes/archive/` and `openspec/specs/` is updated.
5. Run `npm run specs:validate`; CI runs the same check on every PR.

Pure docs, CI, formatting, or refactor changes with no observable behavior change may skip the OpenSpec workflow. Keep the project-scope skills in `.agents/skills/` committed so OpenCode picks up the workflows; OpenSpec CLI 2.5+ requires Node.js 22.20 or newer (`brew install openspec` or `npm install -g @fission-ai/openspec@latest`).

## Definition of done

- Lint and format checks pass: `npm run lint` and `npm run format`.
- Build and test build pass: `npm run build:lib:dev` and `npm run test:build`.
- `npm run specs:validate` passes; behavior changes include an archived OpenSpec change and updated specs.
- New parsers, mappers, and services have tests or fixture-backed checks.
- UI components never call HTTP directly; API access belongs in a service in `Services/`.
- Architecture decisions that change a boundary or provider are recorded in `docs/adr/`.
- Shared files (`MainScene.xml`, `AppController`, `preferences.json5`, manifests) have one owner per change set to avoid merge conflicts.

## Local setup

Requirements: Node.js 22.

```bash
npm install
npm run build:dev          # web + lib + app
npm run lint
npm run format
npm run test:build
```

For device work, configure a local `.env` (never committed):

```makefile
ROKU_DEV_TARGET=<roku-ip>
ROKU_DEVPASSWORD=<dev-password>
```
