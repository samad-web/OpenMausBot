# Changelog

## security/fixes
- F4a `fix(dependency-upgrades)` 9fa96ab93: dompurify 3.5.1 and katex 0.18.11 through `pnpm-workspace.yaml` overrides; build-docs added.
- F1 `fix(mcp-listing-auth)`: `GET /api/mcp/servers` needs the desktop capability or a session on a packaged desktop.
- F2 `fix(codex-inline-secrets)`: inline-table headers and bearer tokens go to env; unreadable headers are dropped.
- F4b `fix(dependency-upgrades)` 2b93025b7: tar 8.1.2; dropped removed `brotli`/`zstd` read options in workspace backup; tests moved to the tar 8 API.

## feat/social-team
- F1+F2 `feat(linkedin-first-comment)`: `social/` day-sheet tool (`sheet.mjs`) with tests; Social team (S0 Orchestrator, S2 Publisher) via `social/social-team.yaml`; team brief; LinkedIn post + first comment skill.
