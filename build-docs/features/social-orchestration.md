# Daily orchestration (social team)

## Purpose
Each morning, turn the content plan into today's exact actions, get one owner approval, post at the planned times, and report what happened.

## Flow
1. 07:30 IST routine on S0: `day-sheet` script loads `planner-source/posts.js` the way `splice.cjs` does (with the LINK/TAGS constants) and emits today's posts as JSON. None → "nothing planned" digest, stop.
   - Each post's `note` is split into: done by the bot (e.g. add .srt, playlist), done by the owner (@mentions/tags, pins, collaborators, Story link stickers, end screens, cover frame), and preconditions ("only after the deploy is confirmed", "re-check the ₹799 figure"). A post with an unmet precondition is held until the owner confirms it.
   - `make: true` posts (YouTube episodes still to film) are skipped unless their file exists; the owner is told the day before.
2. S0 writes `days/<date>/run_sheet.json` (one item per platform post) and hands it to S1.
3. S1 fills each item per platform (`platform-style-guide`): length limits, hashtags, X thread split, Reddit title (S1 adds X and Reddit items; subreddit rules + flair are checked by S2 on the submit page), YouTube title ≤100 / description ≤5000 bytes, LinkedIn first comment. Flags anything it cannot meet.
4. S0 validates the sheet (script: schema, limits, every media file exists, slots in the future), computes its hash and sends the owner a preview: each post as it will appear + `APPROVE <hash>`.
5. Owner replies `APPROVE <hash>` (or edits). No approval by the first slot → that slot posts nothing; S0 reminds once.
6. S2's slot routines at the planner's own times (09:30, 12:00, 13:00, 18:00, 19:00, 20:00 IST) publish the due items (see `linkedin-first-comment.md`, `social-publishing.md`). Nothing due → NOTHING NEW, no posts.
7. 21:00 S0 digest: posted (with links), failed (with reason), skipped, what needs the owner tomorrow.

## Skill `daily-run-sheet` (S0)
- How to read the planner, the run sheet schema, the validator command, the approval message format, the digest format, and the rule that S0 never posts.

## Why fixed slots
- `check_back` is refused in routine turns, so exact per-post timers can't be set by S0. One cron routine per slot is simple and visible in Automations. Shortcut: posts snap to the nearest slot; add slots in config if the plan needs more times.

## Impact map
- Planner source (read-only), `social/days/` files, OpenMausBot routines on S0 and S2, the owner's chat with S0.
- Could break: approval hash checked by S2 (shared validator so both compute it the same way); timezone (all times in Asia/Kolkata, stored with offset).

## Edge cases
- Planner unreachable or malformed → no run sheet, owner told with the error; no guessing.
- Owner approves an old hash → S0 refuses, re-sends current.
- Laptop asleep at a slot → routine runs late on wake; S2 posts only items whose slot is < 3 h past, otherwise marks them `missed` for the owner (a 9 am post at 4 pm may be wrong).
- Two items on one platform in one slot → posted in sheet order, ≥ 2 min apart.
- Untrusted text: the planner is the owner's; comments/replies (phase 4) are fenced as untrusted and never reach S2.

## Acceptance criteria
- With a sample plan, S0 produces a valid run sheet and preview by 07:45.
- No `APPROVE` → zero posts that day.
- Wrong hash → refused.
- Digest lists every item with posted/failed/skipped/missed.
- Validator tests: over-limit text, missing media, past slot, edited-after-approval each rejected.
