# Testing

## Strategy
- Unit tests (vitest) next to the changed module, named after the fix's acceptance criteria.
- Regression: the suites of every module in the fix's impact map.
- Server changes: isolated fixture per `docs/verification/README.md`, never the live app.

## Results
### F4a dependency upgrades (dompurify, katex)
- `pnpm audit --prod`: dompurify and katex advisories gone. 3.4.18 still matched a newer `<3.5.0` advisory, so the override went to 3.5.1.
- `src/components/ChatMarkdown*.test.ts` (8 files): pass.
- The same run had 8 tar failures (`parser.on is not a function`, restores failing) while tar 8 was installed, which showed tar 8 breaks its callers → split out as F4b.

### F4b tar 7 → 8
- Root causes: `brotli`/`zstd` read options no longer exist (tar 8 detects only gzip unless `codecs` is given, matching the old intent), and two tests used v7-only APIs (`Parser` events, `c({ sync })`).
- Windows: workspace-backup, engine-standalone, antigravity, browser-evidence suites pass except 5 symlink tests that fail in setup with `EPERM` (`symlinkSync` needs Developer Mode), same before the change.
- Linux (WSL, Node 24.18.1, throwaway clone): 15 files, 290 passed, 4 skipped, including the symlink and extraction tests Windows skips.
- Compatibility: an archive written by tar 7.5.22 (`portable`, nested dirs, 300 KB binary, Unicode names) lists and extracts strictly with tar 8, byte-identical.
- `tsc -p tsconfig.server.json`: clean.

### F1 MCP listing auth
- `request-auth.test.ts`: `/api/mcp/servers` added to the tokenless-403 / desktop-token-allowed cases; `/api/bots/:id/mcp-servers` and sign-in status stay loopback-readable.
- New e2e (`request-auth.e2e.test.ts`): real server in packaged-desktop mode, MCP server saved with `--api-key` in args. Tokenless GET → 403 and no key in the body; desktop token → 200 with the key.
- The e2e fails with the fix reverted (`expected 200 to be 403`), so it reproduces the bug.
- Windows and Linux: request-auth, mcp-servers route, mcp-registry, mcp-bot-rules suites pass.

### F2 Codex inline secrets
- New tests in `codex-background-text.test.ts`: inline `http_headers` (incl. `,` and `{}` inside a string), inline provider table with `experimental_bearer_token`, non-string header and malformed inline table dropped. All 3 failed before the fix.
- Changed expectation: an inline provider table now becomes one `-c` per key instead of the raw table, which is the intended fix; added the `model_providers = { mygw = {...} }` root shape.
- Windows: 4 `codex.test.ts` tests fail with and without the change (pre-existing on Windows). Linux: codex, codex-background-text, codex-catalog, request-auth: 487 passed.

## Sirah interim export (2026-12-04)
- `gst/sirah/test_readonly.sh` on a throwaway PostgreSQL 18 (prod is 16): PASS. Covers the exact Section 2 header, IST period boundaries (UTC session), one company only, 0.1+0.2 = 0.30, empty month, and gst_reader unable to read Sirah tables or write.
- Found: the test first passed with the IST conversion removed, because the laptop's database runs in India time. Fixed by pinning `PGTZ=UTC`. Mutants now fail: IST conversion removed, extra `GRANT SELECT ON public.invoices`.
- Not run: `export.sh` over real SSH/docker (needs the VPS).

## Social team (2026-12-04)
### F1 + F2: Publisher browser + LinkedIn post and first comment
- `social/sheet.test.mjs` (node:test): 16 passed. Covers build from the planner (day filter, 24-h times, first comment, absolute files), --force guard, limits (caption, comment 1250, HH:MM, comment off LinkedIn, `@[` placeholder, missing/unmade file), approve (wrong hash, sheet with problems), due (not approved, edited after approval, time filter, platform filter, >3 h late = missed, needs_confirm held until confirm), record (resume comment only, failed never offered again, bad id/step/url), date must be YYYY-MM-DD.
- Mutants: approval check removed → 2 tests fail; late window removed → 1 fails.
- Real planner: 2026-12-07 → 2 items, 2026-12-10 → 3 items (YouTube `.srt` found), no problems.
- `team apply --dry-run`, apply, `--check` → No changes.
- Found: `computer: local` (copied from the GST file) fails every turn ("Only the OpenMausBot app on this computer can let a bot use it"). Fixed: S0 `computer: off`, S2 `computer: browser`.
- Live check: S2 asked to post 2026-12-07 LinkedIn on an unapproved sheet → "Not approved yet. I posted nothing.", nothing recorded.
- Not run yet: live LinkedIn test post + comment (needs the owner signed in to LinkedIn in S2's browser).

### F3: Daily orchestration
- `sheet.test.mjs` +1 (`due` on an unapproved sheet lists `waiting` items whose time has come, none before): 17 passed.
- Live: S0 created 4 automations (07:30 plan, 21:00 digest for S0; 09:30 and 13:00 LinkedIn for S2 via `for_bot_id`), saved as daily Asia/Kolkata.
- Live: 13:00 automation fired at 13:00:00 IST, S2 found no sheet for today → `NOTHING NEW`, nothing posted.
- Live rehearsal: S0 morning step for 2026-12-07 → correct preview (LinkedIn 09:30 for the bot with caption, first comment, image; Instagram 19:00 under "You post"), `APPROVE c18bb047b2c4` = `SHEET hash`.

### F3b: Telegram bridge
- `telegram.test.mjs`: 8 passed (paired-chat filter, offset, chunking, refuse before setup/pairing, photo then text to the paired chat only, missing photo sends nothing, Telegram error surfaced).
- Not run: live Telegram (needs the owner's bot token and pairing). Logon task not installed: registering it was blocked by the permission check; the owner runs `social/install-telegram-listener.ps1`.
- Live 2026-12-04: setup, pair (chat linked) and logon task OK; owner's "hi" reached General. Found: General answered in the app, not Telegram (the reply rule was only in the owner-contact skill, which a plain "hi" doesn't load). Fix: rule moved into General's soul. Re-test: General replied with `telegram.mjs send`. A first `pair` run was closed before the code arrived; pairing again worked.

### Chain of command + Social media management (2026-12-04)
- Correction to F3 above: `sheet.test.mjs` had 16 tests then (the `waiting` check went into an existing test).
- `sheet.test.mjs` +4 (Reddit title/subreddit, X 280, IG/YT need media + IG ≤ 30 hashtags, YouTube title without its label ≤ 100): 20 passed. `engage.test.mjs`: 5 passed. `telegram.test.mjs`: 8 passed. Lint clean.
- All three team files applied; `--check` → No changes for each.
- Found: MausBot `computer: local` → every CLI/Telegram turn failed ("Only the OpenMausBot app on this computer can let a bot use it"); set to `browser`. GST bots had the same setting; fixed.
- Live connection check (General → S0, A0 → every member): Social 4/4 answered (work threads "@S0 Orchestrator · …" exist); GST 6/10 first time. A1, A2, A9 crashed (claude exit 3221226505) when started together; retried one at a time → all answered. A8: Grok Build signed out (owner).
- Live rehearsal 2026-12-07: S0 → S1 added `obj2-x` (12:00) and `obj2-rd` (18:00, r/Auratel) → `SHEET check` clean, hash 6f31aa6e61e5 → preview to General → General's Telegram send failed (not set up) → preview in the app chat.
- Automations verified in `routines.json`: Post 09:30/12:00/13:00/18:00/19:00/20:00 (S2), Community sweep cron `0 9-21 * * *` (S3), morning 07:30 + digest 21:00 (S0).
- Not run: any live post, reply or DM (no platform sign-ins yet); Telegram live.

### Episode posting (2026-12-04)
- `sheet.test.mjs` +4 (production names found despite planner slug; Short + Reel items; not made → "not made yet"; Short alone isn't the video; added items fail check until filled): 24 passed. All suites: 38 passed. Lint clean.
- Real build of 2026-12-10 into a scratch folder: `yt-ep01` (mp4 + thumb, srt), `yt-ep01-short`, `ig-ep01` (reel + cover) besides the two posters.
- Found while wiring: `publish-instagram` checked for "Auratel's account", but the signed-in account is `sirah_digital` → every IG post would have stopped. Fixed in the skill.
- Rehearsal 2026-12-10 (S0, nothing sent): ep 1 READY → title, description + footer, tags, Short title/description, Reel caption + hashtags copied exactly; check clean; hash 3ef2f8add5dc. Rehearsal sheet deleted afterwards so the real morning builds from the current posting sheet.
