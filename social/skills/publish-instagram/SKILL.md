---
name: publish-instagram
description: Publish one approved Instagram item (photo, carousel or Reel) from the day sheet on instagram.com in the signed-in browser and record its URL. Use for every instagram item SHEET due returns.
---

# Publish on Instagram (web)

Instagram changes its screens often: follow each step's goal and check, not a fixed button position.

1. **Account.** Open https://www.instagram.com/. Check the profile in the menu is the Instagram account the team brief names (`sirah_digital`); any other account → stop the item. Login page or "suspicious activity" screen → stop the item.
2. **Not already posted.** Open the profile grid. A post from today whose caption starts like this item's → record its URL (step 6) and stop.
3. **Create.** Click **Create** (+) → **Post**. Upload the item's `files` by absolute path through the file input, in order (a carousel keeps the order; a `.mp4` becomes a Reel).
   - Reel with cover (files are one `.mp4` and one `…-cover.jpg`, note "Reel with cover"): upload only the `.mp4` as the Reel, then in its cover option upload the `.jpg` from the computer. No cover upload offered → keep the default frame and tell S0. Never post the cover as a second slide.
   - Crop: **Original** (or 4:5 for 1080×1350 posters, 1:1 for square). Never crop away text.
   - Reel: if the note names a cover frame time, set the cover to that frame if offered; otherwise keep the default and tell S0.
4. **Caption.** Paste `caption` exactly (line breaks, emoji and hashtags kept). If the note asks for collaborators and the web offers "Add collaborators", add exactly those accounts; otherwise list it as an owner step. Leave other advanced settings alone.
5. **Share.** Screenshot, check, click **Share**. Check: "Your post has been shared" / "Your reel has been shared".
6. **Record.** Open the new post from the profile; its address is `https://www.instagram.com/p/…/` or `/reel/…/`. Check the caption's first line. `SHEET record <id> post url=<address>`.
7. **Owner steps** from the note (Story with a link sticker, link in bio): don't do them; list them for S0.

Limits: caption 2200 characters, 30 hashtags, carousel up to 10 items. Anything Instagram refuses → fail the item with a screenshot.
