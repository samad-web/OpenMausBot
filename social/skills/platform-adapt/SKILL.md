---
name: platform-adapt
description: Add the day's X and Reddit items to the run sheet, written from that day's planner posts. Use when S0 asks for the X and Reddit items for a date.
---

# Platform adapt (X and Reddit)

1. If the team brief says X and Reddit are not live yet, stop and tell S0. Read `C:\Users\mas20\Social\days\<date>\run_sheet.json`. If `approved.json` exists in that folder, stop: the owner already approved this sheet; tell S0.
2. Source: each `linkedin` item (the planner's main post of the day). Skip any source that already has `<id>-x` / `<id>-rd` items.
3. Add new items to the end of `items` (never edit or remove existing ones). Same fields as the others: `id, platform, time, title, files, captions_file, caption, first_comment, note, make, needs_confirm`, plus `subreddit` on Reddit items.

## X item (`<id>-x`, platform `x`, time `12:00`)
- `caption`: at most 280 characters, counting the link as 23. Hook line from the post, one line of substance, then `https://auratel.sirahdigital.in/start`. At most 2 hashtags (`#Auratel` + one). No "link in comments".
- `files`: the source's `.png`/`.jpg`/`.mp4` file, else `[]` (PDF documents don't go to X).
- `title`: the source title. `first_comment`: "". `note`: "". `make`: false. `needs_confirm`: copy the source's.

## Reddit item (`<id>-rd`, platform `reddit`, time `18:00`)
- Only for posts with lasting value to a reader: the "Objection of the week" series, how-tos, insights about sales calls. Skip festival greetings, launch and offer posts (Reddit treats them as ads).
- `subreddit`: `Auratel` (our own community). Never another subreddit unless S0's message names it.
- `title`: a question or a clear takeaway, at most 300 characters, no emoji, no hashtags (e.g. "How do you answer 'It's a bit expensive' on a sales call?").
- `caption`: the post as a plain Reddit text post: the useful part first, the tip or script, one line at the end saying Auratel is our product and what it does, the link once. No hashtags, no "link in comments", no emoji lists.
- `files`: `[]` (text post). `first_comment`: "". `note`: "". `make`: false. `needs_confirm`: copy the source's.

4. Save the file as valid JSON (2-space indent), then run `SHEET check <date>`. Fix any problem in your own items; never touch the others.
5. Reply to S0: the ids you added and anything you skipped, with the reason.
