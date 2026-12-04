---
name: publish-reddit
description: Publish one approved Reddit text or media post in its subreddit on reddit.com in the signed-in browser, after re-checking the subreddit's rules, and record its URL. Use for every reddit item SHEET due returns.
---

# Publish on Reddit

We post only from Auratel's own, openly named account, only in the item's `subreddit`, and only what the rules there allow.

1. **Account.** Open https://www.reddit.com/. Check the username in the menu is Auratel's account. Login page → stop the item.
2. **Rules.** Open `https://www.reddit.com/r/<subreddit>/about/rules` (or the sidebar). If the rules forbid this kind of post (self-promotion, brand accounts, links), or the subreddit doesn't exist or is private: `SHEET record <id> failed detail=rules: <the rule>` and stop.
3. **Not already posted.** Open the account's profile → Posts. A post from today with this title → record its URL (step 6) and stop.
4. **Write.** Open `https://www.reddit.com/r/<subreddit>/submit`. Choose **Text** (or **Images & Video** when `files` has media, uploaded by absolute path). Title: `title` exactly. Body: `caption` exactly.
   - Flair: if required, pick the most neutral fitting one ("Discussion", "Tips", "Question"). None fits → fail the item with the flair list.
5. **Post.** Screenshot, check subreddit, title, body and account, click **Post**.
6. **Record.** The new post's address is `https://www.reddit.com/r/<subreddit>/comments/<id>/…`. `SHEET record <id> post url=<address>`.

Never cross-post, never post the same item in a second subreddit, never comment elsewhere to promote it.
