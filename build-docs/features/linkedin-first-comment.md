# LinkedIn post + first comment (browser)

## Purpose
Every planned LinkedIn post gets its planned first comment right after it goes live, with no manual step.

## Why the bot publishes the post itself
- LinkedIn's scheduler gives no signal when a post goes live. S2 posts at the planned time and comments in the same run, on the post it just made.

## Flow (one slot run of S2, Social browser profile)
1. Read `days/<date>/run_sheet.json`; `approved_hash` must equal the sheet's hash. Mismatch → stop, tell S0.
2. For each LinkedIn item due in this slot and not in `published.json`:
   1. Open the Auratel showcase page's posts; if a post with this caption's first line from today is already there, record it and skip to the comment (crash recovery, no duplicate).
   2. Start a post; paste caption; type @mentions from the item (pick the right person/page from the dropdown); attach media by absolute path (image, PDF document with its title, or native video + `.srt` captions); screenshot; Post.
   3. Open recent activity, open the new post, check the first line matches; record its URL in `published.json` at once.
   4. Add `first_comment` as a comment; confirm it shows under the post as Auratel ("comment as" the page, never the admin's personal profile); record; screenshot.
   5. Owner-only items from the note (e.g. pin on company page) → checklist, unless the skill covers them.
3. Log before/after every step; summary line to S0.

## Skill `linkedin-post-first-comment` (S2)
- Goal and screen checks per step, not fixed selectors.
- Limits: 3000 chars; document posts need a title; video as native upload, never a YouTube link.
- Idempotency via `published.json` + recent-activity check. Never post the same caption twice in a day.
- Failure: post failed → no comment, FAILED with screenshot. Comment failed → one retry, then owner gets the post URL and the comment text.

## Impact map
- Depends on: Social browser profile (signed in), orchestration (run sheet, approval hash, slot routines), `content-pack/schedule/` files.
- Could break: duplicate post (guarded twice), comment on the wrong post (URL from the post just checked, first line compared).

## Edge cases
- Item edited after approval → nothing posts.
- Empty `first_comment` → post only, logged.
- Mention dropdown doesn't show the person → post without that mention, owner told (never tag a lookalike).
- Checkpoint/CAPTCHA mid-flow → stop with screenshot; recent-activity check prevents a duplicate on rerun.

## Acceptance criteria
- Test post + comment on the Auratel showcase page within 2 minutes of the slot; both show as Auratel; owner deletes the test.
- Rerunning the slot posts nothing.
- Edited sheet after approval → no post, owner told.
- Killing S2 between Post and record, then rerunning → comment added, no second post.
