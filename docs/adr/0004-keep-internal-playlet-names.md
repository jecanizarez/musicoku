# ADR-004: Keep internal Playlet names for compatibility

- Status: Accepted
- Date: 2026-01-02

## Context

Renaming the ComponentLibrary (`PlayletLib`), service nodes (`PlayletWebServer`), or package directories (`playlet-app`, `playlet-lib`, `playlet-web`) would touch manifests, bootstrap loaders, build scripts, and third-party library URLs without user-visible benefit.

## Decision

- User-visible product name is **Musicoku** (manifest title, README, UI strings, remote branding).
- Internal component/library identifiers, package directory names, and BrighterScript namespaces remain `Playlet*` for the MVP.
- A future mechanical rename can be done as a separate refactor with device validation.

## Consequences

- Less merge risk with upstream Playlet infrastructure and simpler build scripts.
- Contributors must remember that internal `Playlet*` symbols are Musicoku code.
