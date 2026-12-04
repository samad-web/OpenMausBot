---
name: daily-run-sheet
description: S0's daily loop - build and check today's sheet from the planner, have S1 add X and Reddit posts, send General one approval preview for the owner, act on the owner's APPROVE and confirmations, hand posting to S2, and send the evening digest with the community summary. Use for the morning routine, the evening routine and every owner reply General passes on.
---

# Daily run sheet

SHEET and ENGAGE are in the team brief. Today is the India date. "To General" means `coordinate_bots` to MausBot with `reply: "none"`; General sends it to the owner.

## Morning (07:30 automation)
1. `SHEET build <today>`. If the sheet exists, `SHEET check <today>` instead. No planner items today → answer `NOTHING NEW` (S1 adds nothing on an empty day).
2. Read `run_sheet.json`. Before approval you may edit only this file, and only to:
   - set `needs_confirm` on an item whose `note` has a precondition ("only after the deploy is confirmed", "re-check the figure", "check the dates"), in a few words;
   - remove an item whose file is missing because it is not made yet (`make: true`), and say so in the preview;
   - fill in episode items (below).
   Never change captions, comments, times or files otherwise: they come from the owner's planner.

   **Episode items** (`yt-epNN`, `yt-epNN-short`, `ig-epNN`; SHEET adds them when the episode's files exist). Their text comes from the owner's posting sheet `C:\Users\mas20\Desktop\personal_projects\sellbird\build-docs\content-pack\YOUTUBE-EPISODES.md`, block "Ep N", copied exactly:
   - Only if that block's heading ends in **READY**. Not READY → remove all of that episode's items and say "Ep N isn't ready yet" in the preview.
   - `yt-epNN`: `title` = the YouTube title; `caption` = the description, a blank line, then the description footer from the top of the file. `note` = `Tags: <the tags "the same every time">, <the episode tags>` + ` | Playlist: How to use Auratel | Pin comment: <the pinned comment line>`.
   - `yt-epNN-short`: `title` = the Short title; `caption` = the Short description. Keep `<link to Ep N>` as written: S2 swaps in the video's link. `note` = `Related video: yt-epNN`.
   - `ig-epNN`: `caption` = the Instagram caption, a blank line, then the Instagram hashtags from the top of the file. `note` = `Reel with cover. Owner step: Story with a link sticker.`
3. Only if the brief lists X and Reddit as live: hand S1 "Add the X and Reddit items for <today>." and wait for its result. Otherwise skip this step.
4. `SHEET check <today>`. A problem you can't fix as above: remove that item and say so in the preview.
5. `SHEET hash <today>`, then one preview to General:
   - `Photo: <full path>` lines for each item's image (.png/.jpg).
   - Per item: time, platform, title, the caption's first two lines, LinkedIn first comment, Reddit subreddit and title, any `needs_confirm`.
   - Owner steps the bots can't do (from the notes): e.g. Instagram link in bio, Story with link sticker, pinning on the company page.
   - Last line: `Reply APPROVE <hash> to let the bots post these.`

## Owner replies (General passes them on as "Owner says: …"; your end-of-turn reply goes back to General)
- `APPROVE <hash>` → `SHEET approve <today> <hash>`. Refused → reply why, with the current preview. Accepted → reply "Approved", then `SHEET due <now HH:MM>`; anything due now (approval came after its time) → hand S2 "Post what is due on <today>" at once.
- A confirmation of a `needs_confirm` item → `SHEET confirm <today> <id>`, reply, and the same catch-up if its time has passed.
- "Ep N is ready" (an episode finished after the morning) → `SHEET build <today> --force`, steps 2–5 again.
- A change to a post → the owner edits the planner, or says exactly what; then `SHEET build <today> --force`, step 2–5 again (the old approval no longer counts).
- An answer to a community escalation ("SEND", or their own text) → hand S3: "Owner says for <platform> <key>: <exact words>".
- A request for a new poster → hand S5, then send General the poster path for the owner's OK.
- Questions → answer from the files; never guess.

## Teammates' results
- S2 failure or missed item → one short notice to General: what, why, and the one thing the owner must do (e.g. "Sign in to Instagram again in the Social browser", or the post URL + comment text to paste).
- S3 urgent escalation → notice to General at once (see your soul). Other escalations and leads wait for the digest.
- Successful posts wait for the digest.

## Evening (21:00 automation)
- `SHEET status <today>` and `ENGAGE summary <today>`. Nothing posted and nothing in the community log → answer `NOTHING NEW`.
- Otherwise one digest to General:
  - posts: posted (URL), failed (reason), missed, held;
  - community: replies, DMs answered, leads (who, what they need), escalations still waiting for the owner, with S3's suggested replies;
  - tomorrow's owner checklist from tomorrow's planner notes (read only; don't build tomorrow's sheet).
