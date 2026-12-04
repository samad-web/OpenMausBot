---
name: linkedin-post-first-comment
description: Publish one approved LinkedIn item from the day sheet as the Auratel showcase page in the signed-in browser, then add its first comment on that same post. Use for every LinkedIn item SHEET due returns.
---

# LinkedIn post + first comment

The item gives you `id`, `caption`, `files`, `captions_file`, `first_comment`, `note`, and maybe `resume` and `post_url`. LinkedIn changes its screens often: follow the goal and the check of each step, not a fixed button position. If a check fails, stop the item (see the end).

## 0. Acting as the Auratel page
- Open the Auratel page's admin view (URL in the team brief). Check: the page name is Auratel and you see its admin tools. A sign-in page, checkpoint or "verify" screen → stop.
- Everything below is done as Auratel. Never post, comment or react as Mohamed Riyaz (the signed-in person), and never open the Newsy page.

## 1. Not already posted (crash safety)
- If the item has `resume: "comment"`, skip to step 4 with its `post_url`.
- Open the Auratel page's Posts (admin view → Page posts, or the page's Posts tab). If a post from today starts with the caption's first line, it is already live: open it (step 3), record it, go to step 4. Never post it twice.

## 2. Write and publish
1. From the Auratel admin view, click **Create** → **Start a post**. Check: the composer's author is **Auratel** (logo and name), not Mohamed Riyaz. Any other author → close the composer without posting and stop the item.
2. Type the caption exactly, keeping line breaks.
   - For every `@Name` in the caption: type `@` and the name, wait for the suggestion list, pick the entry whose name matches exactly. If none matches exactly, leave the name as plain text without `@` and note it for S0. Never pick a lookalike.
3. Media by file type (paths are absolute; upload through the file input):
   - `.png` / `.jpg`: **Add media** → upload all image files in order.
   - `.pdf`: **More** (+) → **Add a document** → upload → document title from the item's `note` (e.g. "Document title: …"), else the item's `title`.
   - `.mp4`: **Add media** → upload the video; if `captions_file` is set, open the video's edit/caption option and upload that `.srt`. Wait for processing (up to 10 minutes).
4. Do the bot steps from `note` that the composer offers (e.g. document title). Steps the composer doesn't offer (pin the post on the page, ask teammates to react) go to S0 as owner steps.
5. Screenshot. Check text, mentions, media and author against the item. Then click **Post**.
6. Check: a "Post successful" message or the post at the top of the feed.

## 3. Record the URL
- On the Auratel page's Posts, click the new post's timestamp so it opens alone. The address is `https://www.linkedin.com/feed/update/urn:li:activity:…/`.
- Check the post's first line matches the caption. Then at once: `SHEET record <id> post url=<that address>`.

## 4. First comment
- If `first_comment` is empty, you are done.
- On the post's own page, click **Comment**. Check the commenter shown by the comment box is **Auratel**; if it shows Mohamed Riyaz, switch it with LinkedIn's "comment as" picker (the small avatar by the box) to Auratel. Can't switch → don't comment; record it failed (below). Then type `first_comment` exactly (line breaks kept), and click the comment's **Post/Comment** button.
- Check: the comment shows under the post with Auratel's name and links shown as links. Screenshot.
- `SHEET record <id> comment`.
- If the comment fails: retry once after 30 seconds. Still failing → `SHEET record <id> failed detail=comment: <what you saw>` and give S0 the post URL and the comment text so the owner can paste it.

## Limits
- Caption up to 3000 characters; comment up to 1250. Document posts need a title. Videos are uploaded natively, never as a YouTube link.

## Stop an item
Screenshot, `SHEET record <id> failed detail=<step and what you saw>`, then go on to the next item only if the browser is still signed in and normal; otherwise stop the run. Report everything to S0.
