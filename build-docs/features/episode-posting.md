# Episode posting ("How to use Auratel" #1–8)

## Purpose
Each Thursday episode goes out as three posts: the YouTube video (18:00), its Short (18:00) and the Instagram Reel (19:00), with the final text from the owner's posting sheet. Source: `content-pack/YOUTUBE-AGENT-BRIEF.md` (owner, 2026-12-04).

## Architecture
- `SHEET build` (`episodeItems` in `social/sheet.mjs`): for a planner item `yt-epNN`, finds the episode's files in `schedule\` by the brief's names (`<date>-yt-epNN-<slug>.mp4` + `.srt` + `-thumb.jpg`, `-short.mp4`, `<date>-ig-epNN-<slug>-reel.mp4` + `-cover.jpg`). Adds `yt-epNN-short` and `ig-epNN`. No video → the planner item stays and `check` says "not made yet".
- S0 (`daily-run-sheet`): copies title, description + footer, tags, Short title/description, Instagram caption + hashtags from `YOUTUBE-EPISODES.md`, only when the block's heading ends in READY; otherwise removes the episode's items. The owner approves that text in the morning preview (hash gate unchanged).
- S2: `.jpg` in a YouTube item's files = thumbnail; Short's `<link to Ep N>` = the link recorded for the video that day; Reel with cover = `.mp4` as the Reel, `.jpg` as its cover, never a second slide.

## Impact map
- `sheet.mjs` build (all days: only `yt-epNN` ids change), `check` (new: YouTube title required).
- Skills: `daily-run-sheet`, `publish-youtube`, `publish-instagram`. Planner untouched (its episode file names and texts are outdated; the brief and posting sheet win).

## Edge cases
- Planner slug ≠ produced slug (eps 2–5, 8): files found by date + episode number.
- A `-short.mp4` alone is never taken for the main video.
- Files there but block not READY (producer still verifying) → nothing posts.
- Episode finished after 07:30 → owner says "Ep N is ready" → rebuild, re-approve.
- Instagram web offers no cover upload → default frame, S0 told.
- Two Instagram posts at 19:00 on some Thursdays (poster + Reel): posted one after another.

## Acceptance criteria
- Tests: production names found despite planner slug; Short and Reel items with right ids, times, files; not made → planner item + "not made yet"; Short not mistaken for the video; added items fail check until filled.
- Rehearsal: S0 fills ep 1 (READY) for 10 Dec; `SHEET check` clean.
