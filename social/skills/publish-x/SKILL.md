---
name: publish-x
description: Publish one approved X post (text with up to 4 images or one video) on x.com in the signed-in browser and record its URL. Use for every x item SHEET due returns.
---

# Publish on X

1. **Account.** Open https://x.com/home. Check the account in the side menu is Auratel's. Login page or "unusual activity" → stop the item.
2. **Not already posted.** Open the profile. A post from today starting with this item's first line → record its URL (step 5) and stop.
3. **Write.** Click **Post** (the composer). Type `caption` exactly. Attach `files` by absolute path (up to 4 images, or one video; wait for the video to finish processing). For each image add alt text: the item's `title`.
4. **Post.** Screenshot, check text, media and account, click **Post**. Check the "Your post was sent" notice.
5. **Record.** Open the new post from the profile; its address is `https://x.com/<handle>/status/<id>`. `SHEET record <id> post url=<address>`.

X refuses posts over its length limit: fail the item with the message, never shorten the text yourself.
