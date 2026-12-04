# Security fixes plan (2026-12-04)

## Goal and scope
- Fix the findings of the 2026-12-04 whole-repo security check (see `MEMORY.md` for the list and decisions).
- One branch `security/fixes`, one commit per fix, pushed to fork `samad-web/OpenMausBot`, one PR to `milind-soni/OpenMausBot`.
- Out of scope: new features, refactors, the companion and mobile apps (not reviewed), the negligible items noted under "Not fixed".

## Project memory that applies
- `AGENTS.md`: comments only for what code can't say; verify server changes on an isolated fixture (`docs/verification/README.md`), never the live app.
- `SECURITY.md` is the threat model; any change to a documented risk updates it in the same commit.
- Decision (user): fixes go to a public fork + PR, accepting public disclosure. `build-docs/` is committed.

## Fixes, by priority
| # | Fix | Severity | Doc |
|---|---|---|---|
| F1 | MCP server listing needs the desktop capability | Medium | `features/mcp-listing-auth.md` |
| F2 | Codex inline-table secrets stay out of argv | Medium | `features/codex-inline-secrets.md` |
| F3 | Script CSP on the app page | Medium | `features/page-csp.md` |
| F4a | Dependency upgrades: dompurify, katex | Medium | `features/dependency-upgrades.md` |
| F4b | tar 7 → 8 with call-site migration | High | `features/dependency-upgrades.md` |
| F5 | Composio broker rate limit keyed on IP only | Low | `features/broker-rate-limit.md` |
| F6 | Pin the connector base image by digest | Low | `features/connector-image-pin.md` |
| F7 | Known risks in SECURITY.md: unsigned Windows updates (#1), cross-bot token read (#4), loopback X-Forwarded-For (#6) | High / Medium / Low | `features/known-risks.md` |

## Not fixed by decision (see MEMORY.md)
- **#6 X-Forwarded-For from loopback** → known risk in F7.
- **#8a CSP on "Open in browser" HTML copies.** `script-src 'none'` breaks interactive agent-made pages, which is why people open them in a browser. Risk is phishing in a file:// page. Recommend: leave as is.
- **#8b `%VAR%` in `.cmd` launches.** Only reachable with a terminal grant that already runs any command, so no access is gained; cmd has no safe `%` escape inside `/c "..."`, and refusing `%` breaks URL-encoded arguments. Recommend: leave as is.

## Not fixed (negligible, per reviewers)
- Compose `X-Forwarded-Proto` trust when exposed without an HTTPS host; broker socket chmod after listen.

## Build order
F4a (deps, independent, lowest risk) → F4b → F1 → F2 → F3 (needs F4's dompurify) → F5 → F6 → F7 → PR.
Each: implement → tests mapped to acceptance criteria → affected suites → fixture or local check → docs → commit → push.

---

# GST team plan (2026-12-04, awaiting approval)

## Goal and scope
- A team of OpenMausBot bots that prepares, checks and fills the company's GST returns from Sirah OS data. The owner logs in, pays and verifies filings (spec: `gst_team.md`).
- Bots learn from their mistakes through owner-approved lessons.
- Out of scope: writing to Sirah OS, OTP/CAPTCHA handling, payments by bots, tax advice.

## Where the work lives
- Everything inside this OpenMausBot repo (user's decision 2026-12-04, no separate repo): `gst/` (calculator, exporter, schemas, agent files) on branch `feat/gst-team`; learn-from-failures on `feat/learn-from-failures`. Separate worktrees so `security/fixes` stays untouched. Neither branch goes into the upstream security PR.
- Business data (`gst/config.yaml`, `gst/periods/`, credentials) is git-ignored: the fork is public.
- The bots themselves are created in the user's running OpenMausBot app.

## Build order
| # | Feature | Doc | Depends on |
|---|---|---|---|
| 1 | Calculator + tests (spec Part F) | spec Part F | nothing; can start now |
| 2 | Sirah OS export | `features/sirah-export.md` | DB access (user) |
| 3 | Schemas + agent files + PASTE_READY (spec Parts A, D, E) | spec | 1 |
| 4 | Learn from failures | `features/learn-from-failures.md` (approved) | nothing |
| 5 | GST team setup in OpenMausBot (per-bot folders, settings, A8 on another provider) | `features/gst-team-setup.md` (to write) | 3, 4 |
| 6 | Dry run on last month's filed return (spec G.3 step 4) | — | 2, 5 |

---

# Social marketing team plan (2026-12-04, DRAFT, awaiting approval)

## Goal and scope
- A team of OpenMausBot bots that runs the owner's daily social posting from their content plan: LinkedIn (post + first comment), X, Reddit, Instagram, YouTube.
- Core ask: every LinkedIn post gets its planned comment right after it goes live, with no manual step.
- Owner approves each day's posts once (morning run sheet). Bots post only what was approved.
- Out of scope: paid ads, DMs/outreach, auto-replying to people without approval, buying followers or engagement, posting from accounts other than the owner's.
- Refused (2026-12-04): multiple Reddit accounts with bots commenting to fake buzz. Sockpuppet promotion breaks Reddit's rules and fake-endorsement law, and gets every linked account and the product's domain banned.
- Product: Auratel (Sirah Digital). Planner: `sellbird/build-docs/content-pack/planner-source/posts.js` (caption, first comment, time, file, owner note per post); media in `content-pack/schedule/`.
- New posters follow Auratel's design system as already coded in `content-pack/src/` (`poster.css`, templates, `render.mjs`) and `100-POSTER-CONCEPTS.md`.

## How the bots reach the platforms
- No connectors (owner, 2026-12-04): S2 Publisher works in its own signed-in browser profile on LinkedIn, Instagram, YouTube Studio, X and Reddit, and uploads files from `content-pack/schedule/` by path.
- LinkedIn's scheduler gives no signal when a post goes live, so S2 posts at the planned time and adds the first comment on that post in the same run.
- Accepted risk: LinkedIn/Instagram terms forbid automated posting (account checkpoint/restriction). Kept low: planner volume only, one profile, no follows/likes/DMs/scraping, stop at any checkpoint.

## Project memory that applies
- Same pattern as the GST team: `omb team apply <team>.yaml`, souls + skills as files, bots on this laptop, append-only logs, owner approval by hash.
- Public fork: the content plan, media and account details are git-ignored.

## Team
| ID | Bot | Writes to socials | Skills | Phase |
|---|---|---|---|---|
| S0 | Orchestrator (Chief); the owner's only contact, in the app and on Telegram | no | `daily-run-sheet`, `telegram` | 1 |
| S1 | Copywriter | no | `platform-style-guide` | 1 |
| S2 | Publisher | yes, only bot with the signed-in browser | `linkedin-post-first-comment`, `publish-x`, `publish-reddit`, `publish-instagram`, `publish-youtube` | 1 (LinkedIn), 2 (X, Reddit), 3 (IG, YT) |
| S5 | Designer | no | `auratel-poster` (new poster = copy a `src/` template, follow the 5-zone anatomy and restraint rule, `node render.mjs <name> 2`, fix any fit/font warning; owner approves before it enters the planner) | 1 |
| S3 | Community Manager | no (drafts replies for approval, posted from the one disclosed brand account) | `reply-drafting` | 4 |
| S4 | Analyst | no | `weekly-report` | 4 |

Not built, and why: a bot per platform (one Publisher with one skill per platform keeps write access in one place); a video generator (videos come from the owner's content).

Only S0 talks to the owner (owner, 2026-12-04): every other bot reports to S0, and S0 asks every question and hands out the work.

Reddit: one disclosed brand account (plus the founder's own account if wanted), r/Auratel, posts in relevant subreddits only where their rules allow it.

## Features, by priority
| # | Feature | Doc | Depends on |
|---|---|---|---|
| 1 | Browser profile and sign-ins | `features/social-connectors.md` | owner signs in once |
| 2 | LinkedIn post + first comment | `features/linkedin-first-comment.md` | 1 |
| 3 | Daily orchestration (planner → run sheet → approval → slots → digest) | `features/social-orchestration.md` | 2 |
| 3b | Telegram link to S0 | `features/telegram-bridge.md` | 3 |
| 4 | Instagram, YouTube, X, Reddit publishing | `features/social-publishing.md` | 1, 3 |
| 5 | Community replies + weekly report | to write after 4 | 4 |

## Build order
1 → 2 (tested on a throwaway post, deleted after) → 3 → 3b → 4 (Instagram, YouTube, then X, Reddit) → 5.
Each: skill + soul files → tests (day-sheet script, validators for run sheet, limits, hash gate) → dry run that stops before Post → one live test post per platform → docs → commit.
