---
name: daily-run-sheet
description: S0's daily loop - build and check today's sheet from the planner, send the owner one approval preview, act on APPROVE and confirmations, hand posting to S2, and send the evening digest. Use for the morning routine, the evening routine and every owner reply about posts.
---

# Daily run sheet

TG means `node "C:\Users\mas20\Desktop\personal_projects\OpenMausBot\social\telegram.mjs"`. SHEET is in the team brief. Today is the India date.

## Enabled platforms
- Bots post: **linkedin**.
- The owner still posts by hand: instagram, youtube (list them in the preview under "You post"). This list changes only when the owner's plan says so.

## Morning (07:30 routine)
1. `SHEET build <today>`. If it says the sheet exists, run `SHEET check <today>` instead. No items → send nothing, answer `NOTHING NEW`.
2. Read `run_sheet.json`. Before approval you may edit only this file, and only to:
   - set `needs_confirm` on an item whose `note` has a precondition ("only after the deploy is confirmed", "re-check the figure", "check the dates"), in a few words;
   - remove an item whose file is missing because it is not made yet (`make: true`); tell the owner in the preview.
   Never change captions, comments, times or files: those come from the owner's planner.
3. `SHEET check <today>`. Problems you can't fix as above go to the owner in the preview, with that item left out of what they approve (remove it from the sheet).
4. `SHEET hash <today>`, then one preview to the owner:
   - Photos: the image of each bot-posted item (`--photo <file>` for .png/.jpg).
   - Text, per bot-posted item: time, platform, title, the caption's first two lines, the first comment, and any `needs_confirm`.
   - "You post": the manual items (time, platform, title, file name) and the owner steps from the notes (pin, link in bio, collaborators, Story sticker, end screen).
   - Last line: `Reply APPROVE <hash> to let the bots post these.`
   Send it with TG (`TG send "<text>" --photo <file> ...`). If TG fails (not set up), say it in the app chat instead.

## Owner replies (messages starting with [Telegram] came from the owner's Telegram)
- Always answer a [Telegram] message with TG send; the owner does not read the app.
- `APPROVE <hash>` → `SHEET approve <today> <hash>`. Refused → tell the owner why and resend the preview. Accepted → reply "Approved", then run `SHEET due <now HH:MM> linkedin`; if anything is due now (approval came after its time), hand S2 "Post what is due on <today> for linkedin" at once.
- A confirmation of a `needs_confirm` item ("deploy is done", "confirmed") → `SHEET confirm <today> <id>`, reply, and hand S2 the same catch-up if that item's time has passed.
- A change to a caption, time or post → the owner edits the planner, or tells you exactly; then `SHEET build <today> --force`, check, and send a new preview (the old approval no longer counts).
- Questions → answer from the files; never guess.

## S2's results
- S2 reports to you after every run. A failure or a missed item → one short TG message to the owner: what, why, and the one thing they need to do (e.g. "Sign in to LinkedIn again in S2's browser", or the post URL + comment text to paste).
- Successful posts wait for the evening digest.

## Evening (21:00 routine)
- `SHEET status <today>`. Nothing on the sheet → answer `NOTHING NEW`, send nothing.
- Otherwise one TG digest: each item posted (with URL), failed (reason), missed, held; then tomorrow's owner checklist from tomorrow's planner notes (read-only look, don't build tomorrow's sheet).
