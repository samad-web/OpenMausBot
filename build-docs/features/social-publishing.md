# Instagram, YouTube, X, Reddit publishing (browser)

## Purpose
Post the approved run-sheet items with media on each platform through S2's signed-in browser, one skill per platform.

## Skills (S2)
| Skill | Does | Checks / limits |
|---|---|---|
| `publish-instagram` | Feed post, carousel (slides in order), Reel with cover frame and captions; invite collaborators; share to Story with link sticker when the note asks | Caption ≤ 2200, ≤ 30 hashtags; Reel vs feed video; link in bio is the owner's setting |
| `publish-youtube` | YouTube Studio upload: title, description, thumbnail, `.srt` captions, playlist, Short from the vertical file, related video, pinned first comment | Title ≤ 100, description ≤ 5000; end screen if Studio offers it, else checklist |
| `publish-x` | Post or thread with up to 4 images or 1 video, alt text | 280 per post; LinkedIn captions are rewritten by S1, never truncated |
| `publish-reddit` | Text or media post from the Auratel account; read subreddit rules + flair on the submit page first | Title ≤ 300; no link posts where self-promotion is banned; max 1–2 a day; never the same post to several subreddits |

Every skill: check `published.json` and the account's own recent posts first (no duplicates), log before/after, screenshot before submit and after, record the URL, FAILED with screenshot after one retry.

## Reddit (decided)
- One disclosed Auratel account (+ founder's own if wanted). No extra accounts, no bot comments posing as users (refused 2026-12-04).
- Content: Objection-of-the-week tips as standalone text posts, launch film and how-to episodes in r/Auratel.

## Impact map
- Social browser profile, orchestration (run sheet, slots, hash), `published.json`, `content-pack/schedule/`.

## Edge cases
- Video still processing → wait up to 10 min watching progress, then FAILED, no half post (draft left for owner).
- Subreddit rules forbid the post → skip, owner told.
- Instagram Reel cover frame picker differs → default cover, owner told.
- File missing or wrong format → caught by S0's validator before approval.

## Acceptance criteria
- One approved test item per platform posts with media at its slot; URL in `published.json` and the digest.
- Rerunning a slot posts nothing.
- Over-limit text rejected by the validator before approval.
- A subreddit forbidding self-promotion is never posted to.
