# Changelog

## security/fixes
- F4a `fix(dependency-upgrades)` 9fa96ab93: dompurify 3.5.1 and katex 0.18.11 through `pnpm-workspace.yaml` overrides; build-docs added.
- F1 `fix(mcp-listing-auth)`: `GET /api/mcp/servers` needs the desktop capability or a session on a packaged desktop.
- F2 `fix(codex-inline-secrets)`: inline-table headers and bearer tokens go to env; unreadable headers are dropped.
- F4b `fix(dependency-upgrades)` 2b93025b7: tar 8.1.2; dropped removed `brotli`/`zstd` read options in workspace backup; tests moved to the tar 8 API.

## feat/social-team
- F1+F2 `feat(linkedin-first-comment)`: `social/` day-sheet tool (`sheet.mjs`) with tests; Social team (S0 Orchestrator, S2 Publisher) via `social/social-team.yaml`; team brief; LinkedIn post + first comment skill.
- F3 `feat(social-orchestration)`: S0 `daily-run-sheet` skill (morning preview, APPROVE, confirmations, catch-up, evening digest); `due` reports items waiting for approval; S2 posts only enabled platforms (LinkedIn); automations 07:30/21:00 (S0), 09:30/13:00 (S2).
- F3b `feat(telegram-bridge)`: `social/telegram.mjs` (setup, pair, send, listen) + tests; S0 talks to the owner on Telegram; logon-task installer.
- `feat(chain-of-command)`: General (MausBot) as the owner's only contact, in charge of GST and Social; Telegram bridge → General; S0 and GST report through General; computer settings fixed.
- `feat(social-media-management)`: X/Reddit/IG/YouTube checks in SHEET; S1 Copywriter, S3 Community Manager (`engage.mjs` + tests), S5 Designer; publish skills for Instagram, YouTube, X, Reddit; posting at every planner time; hourly community sweep.
- `feat(episode-posting)`: episode video, Short and Reel from the production brief's files and the READY posting-sheet text; IG account check fixed.
