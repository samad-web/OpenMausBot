# Project memory

## Context
- Fork work on `milind-soni/OpenMausBot` by `samad-web`. Upstream conventions win: `AGENTS.md`, `DESIGN.md`, `docs/verification/README.md`.

## Decisions
- 2026-12-04: Security fixes go to a public fork + PR (user accepted public disclosure over private reporting).
- 2026-12-04: `build-docs/` is committed with the fixes (user's choice; upstream may ask to drop it).
- 2026-12-04: Unsigned Windows updates (#1) and cross-bot token read (#4) are documented as known risks, not patched. #1 needs the maintainer's signing certificate; #4 can't be closed between processes of the same OS user.

## Security check findings (2026-12-04)
1. High: Windows updates not Authenticode-signed (`electron-builder.yml`).
2. Medium: `GET /api/mcp/servers` returns raw MCP URLs/args to tokenless loopback callers on desktop.
3. Medium: Codex inline `http_headers` / inline provider tables put secrets in argv.
4. Medium: a Full-access bot can read another bot's per-turn token from its temp `mcp.json`.
5. Medium: no script CSP on the app page that holds the desktop bridge.
6. Low: spoofed X-Forwarded-For from loopback skips per-source limits.
7. Low: broker registration limit keyed on IP + User-Agent; connector base image unpinned.
8. Low: "Open in browser" HTML runs scripts; `%VAR%` expands in `.cmd` launches.
- Deps: dompurify (via mermaid) < 3.5.0, katex < 0.18.2, tar 7.x (~20 high). Correction: tar is a runtime dep (dynamic `import("tar")` in backup/restore, engine installs, browser evidence), not test-only.
- 2026-12-04: tar → 8.x with a full call-site migration (user's choice over staying on 7.5.24), as its own commit F4b.

- 2026-12-04: Plan approved. #6 (loopback XFF) goes to SECURITY.md known risks: separating Caddy/cloudflared from a bot shell on loopback needs a proxy secret in every deploy.
- 2026-12-04: #8a (HTML copy CSP) and #8b (`%` in .cmd launch) not fixed: #8a breaks interactive agent pages opened in a browser; #8b grants nothing beyond the terminal grant it requires, and refusing `%` breaks URL-encoded args.

## GST team + learn-from-failures (2026-12-04)
- Spec: `gst_team.md` ("Mossbot" in it = OpenMausBot). Design `features/learn-from-failures.md` APPROVED by user, all four recommendations included:
  lessons always owner-approved (even at Full access); GST dept has self-written skills off; per-bot folders with A0 copying files (C.3 hiding); A8 on another provider + CA spot-check of the first two live months.
- Sirah OS = the spec's "custom software". Read-only, always. Data comes from its database (user provides access) exported to the Section 2 CSVs.
- Sending data to AI providers is accepted, but only what each step needs ("be specific"): minimal columns, one period, per-bot file lists.
- 2026-12-04: GST work lives inside this repo under `gst/`, not a new repo (user). Business data git-ignored.
- Sirah OS source: `Desktop/work/SirahOS` (remote riyazlive04/SirahOS). PostgreSQL 16 in docker-compose on a VPS; host `db` is reachable only inside that docker network.
- Sirah gaps for GST (schema read 2026-12-04): invoices have no invoice date (only createdAt), no SAC, no stored tax split, one gstRate per invoice, no CRN/DBN/ADV or export fields; amounts are Float and tax rounding differs between Sirah modules. Expenses have no vendor name/GSTIN, bill no or GST amounts, and categories don't match Section 2. Multi-tenant: every view must filter on the user's companyId.
- 2026-12-04: user pasted Sirah's production DATABASE_URL and JWT secrets in chat. Not stored anywhere; advised rotation and a read-only role instead.
- 2026-12-04: Path chosen: fix Sirah OS (master prompt `build-docs/sirah-gst-master-prompt.md`), meanwhile run in interim data mode (`gst/INTERIM_DATA_MODE.md`): sales from `gst.sales_v`, ITC from GSTR-2B only.
- 2026-12-04: Bots run on this laptop (OpenMausBot at 127.0.0.1:8799). Team created with `omb team apply gst/gst-team.yaml`; bot folders and period data in `C:\Users\mas20\GST` (outside git).
- Export: the owner runs `ssh` with a forced-command key (`gst/sirah/export.sh`); no bot holds DB or SSH access.
- Bot skill writes are blocked per bot with a tools deny (`mcp:agents:skill_manage`), not the global switch, which would change the user's other bots. Native file tools can still edit a skill file on disk (known limit).
- 2026-12-04: owner has no Grok account, so A8 moved to `claude/claude-opus-5-5`, Accept edits (rest of GST is Sonnet: a different model, same provider). Not OpenCode Go: its models are free previews whose providers may keep prompts, and A8 reads client GST data. Independence now rests on the CA spot-check of the first two live months.
- Sirah also: invoice numbers are counted across all tenants and reset on 1 Jan, not 1 Apr; issued invoices can be edited and hard-deleted. Both are covered in the master prompt.
- Open: secret rotation done?; owner's companies.id; default SAC and contract nature for config; calculator (feature 1) not built yet.

## Social marketing team (2026-12-04, plan drafted, not approved)
- Ask: bots run daily social posting from the owner's content plan ("article by Claude", not shared yet); LinkedIn posts need their first comment posted automatically. Platforms: LinkedIn, Instagram, YouTube now; Reddit and X planned.
- Composio LinkedIn toolkit (read 2026-12-04): has create post + `LINKEDIN_CREATE_COMMENT_ON_POST`, but no tool listing own posts and no triggers. So posts scheduled in LinkedIn's own scheduler can't be detected; proposed: the Publisher bot posts and comments itself. Needs owner's agreement.
- X needs the owner's own X developer app (Composio managed creds removed Feb 2026); OpenMausBot marks X self-host only. Instagram needs Business/Creator + public media URLs.
- Open: the content plan article; planner source; personal profile vs company page on LinkedIn; posting slots; media location/host; Reddit volume and subreddits; repo folder (`social/`) vs elsewhere.
- 2026-12-04 decisions: bot posts LinkedIn posts itself, then comments (owner agreed). Product is Auratel by Sirah Digital ("Oracle" in chat was voice typing). Source: `sellbird/build-docs/content-pack/` (planner data `planner-source/posts.js`, 71 posts 26 Nov–28 Jan, files in `schedule/`; public planner artifact LJVmKpSg7YvD5GVgNfytJE). New posters must follow Auratel's design system → Designer bot S5 with HTML/SVG templates rendered to PNG (AI image models garble text and drift off-brand).
- 2026-12-04 refused: multiple Reddit accounts + bots commenting to fake buzz (sockpuppets: Reddit content policy, FTC fake-review/testimonial rule, ban risk to brand account and domain). Offered: one disclosed brand account, own subreddit, AMA, drafted replies to real users, Reddit ads.
- Design system already exists as code: `content-pack/src/*.html` + `poster.css` tokens + `render.mjs` (headless Chrome → PNG, checks Inter loaded and fit); rules in content-pack `README.md` and `100-POSTER-CONCEPTS.md`. Designer bot reuses this; no AI-image posters.
- Planner rules: LinkedIn = founder profile 9:30 IST, link in first comment; IG 19:00, link in bio; YouTube Thu 18:00. Some notes need the owner (tags/@mentions, pins, collaborators, Story stickers, end screens, "only after deploy").
- 2026-12-04: no connectors (owner). All platforms via S2's signed-in OpenMausBot browser profile; owner signs in once, handles 2FA/checkpoints. Risk told and accepted: platform terms forbid automation, founder's LinkedIn could be restricted. Don't ask the owner about connectors again.
- 2026-12-04: only S0 talks to the owner, on Telegram (owner). Bridge = `social/telegram.mjs`; token/chat id in `C:\Users\mas20\Social\telegram.json`. Logon task must be installed by the owner (`social/install-telegram-listener.ps1`); Claude's attempt was blocked by the permission check.
- Bots: S0 `computer: off`, S2 `computer: browser` (`local` needs the app's own-screen grant and fails every turn). Both at Full access because routines run unattended; the approval gate is SHEET's hash.
- Automations live: S0 07:30 plan + 21:00 digest; S2 LinkedIn 09:30 + 13:00 (all Asia/Kolkata).
- 2026-12-04 (owner): General (MausBot) is the only bot that talks to the owner; Chiefs S0 and A0 report to General; members to their Chief. Telegram bridge targets MausBot. MausBot switched `computer: local → browser` (local fails on CLI/Telegram-started turns). GST bots fixed the same way (`computer: off`/`browser`).
- 2026-12-04 (owner): Social team becomes full social media management: all five platforms posting (S1 writes X/Reddit items, S2 posts) and community management (S3: comments, DMs, mentions, shares). Scope change from "no DMs/auto-replies": S3 auto-replies only within a fact list and policy, escalates the rest; replies to inbound only, caps 10/h 40/day comments, 6/h 20/day DMs per platform.
- Claude bots crash (exit 0xC0000409) when ~4 start at once on this laptop; Chiefs start at most 2 at a time.
- 2026-12-04: Telegram live (@jaeliobot, paired, logon task running). Rules a bot must follow on every message go in its soul, not a skill: a skill is loaded only when the bot thinks it applies.
- Open (owner only): "Social" browser profile shared by S2 and S3 with five sign-ins; r/Auratel must exist for Reddit posts.
- 2026-12-04 (owner): episodes 2–8 are produced from `content-pack/YOUTUBE-AGENT-BRIEF.md`. An episode posts when its files are in `schedule` and its block in `YOUTUBE-EPISODES.md` is marked READY (no message to General needed; "Ep N is ready" after 07:30 makes S0 rebuild). Text comes from the posting sheet, not the planner (planner slugs for eps 2–5 and 8 and its episode descriptions are outdated). Instagram is `sirah_digital`, so the IG skill checks that account, not "Auratel".
- 2026-12-04 (owner): LinkedIn posts go on the **Auratel company page**, not the founder profile (changes the planner rule above). The browser is signed in as Mohammad Riaz (page admin); bots never act as him and never touch the Newsy page. YouTube: the Auratel channel only (the Google account has others). Checked: planner LinkedIn captions read fine from a page (first-person lines are quoted customer speech).
- 2026-12-04: X and Reddit not live (owner has no accounts). Brief marks them off; S0 skips S1's X/Reddit step; S3 skips them. Owner asked bots to create them with the Sirah Digital support email: declined (sign-up needs a password, mailbox codes, CAPTCHA/phone; both platforms ban automated sign-up). Owner creates them; General flips the brief line when told.
- Sign-in check (S2, 2026-12-04): LinkedIn signed in as Mohamed Riyaz; Auratel is a **showcase page** under Sirah Digital (linkedin.com/showcase/auratelsirahdigital/), admin tools visible. Instagram is **sirah_digital** (professional account), not an Auratel account. YouTube Studio on Auratel (@Auratel-w8t). X signed out. Reddit answers the built-in browser with 403 "blocked by network security": Reddit will need the My Chrome route (owner's OK needed).
