# Accounts and browser (social team)

## Purpose
Give the Publisher signed-in access to each platform through its own built-in browser. No Composio connectors and no developer apps (owner's decision, 2026-12-04).

## Setup
- One OpenMausBot browser profile, **Social** (Built-in), shared by S2 Publisher and S3 Community Manager (bot Browser tab). Owner signs in once: LinkedIn (Mohammad Riaz, admin of the Auratel page; bots act only as the page), Instagram, YouTube Studio (Auratel channel only); X and Reddit when their accounts exist. Bot never types passwords, OTPs or CAPTCHAs.
- Google refuses sign-in in the automated browser; for YouTube Studio the profile uses **My Chrome** (owner's Chrome with remote debugging) if the built-in sign-in fails.
- File uploads: the browser driver takes absolute paths (`server/browser/cdp/files.ts`), so media goes straight from `content-pack/schedule/`. No media host.
- Signed-in sites and Sign out are under Settings → Browser profiles.

## Access per bot
| Bot | Browser | Why |
|---|---|---|
| S2 Publisher | Social profile (signed in) | Only bot that can act as the owner |
| S0, S1, S5 | off | Read files, write files, render posters |
| S3 Community Manager | Social profile (shared with S2) | Replies to comments, DMs, mentions; one browser at a time, so it waits while S2 posts |

## Risks the owner accepted
- LinkedIn's and Instagram's terms forbid automated posting; an account (the founder's profile) can be checkpointed or restricted.
- UI changes break click paths. Skills describe goals and checks (what must be on screen), not fixed selectors, and stop on anything unexpected.
- Mitigation: planner volume only (≤ 2 posts a day per platform), one stable profile and machine, normal pauses between actions, no scraping, follows, likes or DMs, stop at any checkpoint or CAPTCHA and hand the browser to the owner.

## Impact map
- OpenMausBot: browser profile, S2 Browser panel, Automations (slot routines). No OpenMausBot code change.
- Laptop must be awake at slots (same as routines).

## Edge cases
- Signed out / checkpoint / CAPTCHA / "verify it's you" → screenshot, stop, owner told; item stays unposted.
- Upload stuck or processing (video) → wait up to 10 min watching the progress UI, then FAILED with screenshot.
- Unexpected dialog (new feature tour, cookie banner) → dismiss only obvious close/"Not now"; anything else → stop.

## Acceptance criteria
- S2 sees itself signed in on all five sites; S0/S1/S5 have no browser.
- A forced sign-out makes S2 stop with a screenshot and post nothing.
- No password, cookie or token in any repo file, soul or skill.
