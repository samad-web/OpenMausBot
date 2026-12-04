---
name: publish-youtube
description: Upload and publish one approved YouTube item (video or Short) in YouTube Studio in the signed-in browser - title, description, thumbnail, captions, playlist - and record its link. Use for every youtube item SHEET due returns.
---

# Publish on YouTube (Studio)

Content pack: `C:\Users\mas20\Desktop\personal_projects\sellbird\build-docs\content-pack\`. Read `YOUTUBE-KIT.md` there when the note points to it (description, tags, thumbnail, pinned comment).

1. **Channel.** Open https://studio.youtube.com/. Check the channel name is **Auratel**. Another channel → account menu → Switch account → Auratel, then check again. Never act on another channel. Sign-in page → stop the item.
2. **Not already posted.** Content → Videos: a video from today with this title → record its link (step 7) and stop.
3. **Upload.** Create → Upload videos → the item's `.mp4` by absolute path.
   - A Short item (`…-short`) goes after its episode's video: in its caption, replace `<link to Ep N>` with the link recorded today for that video (`SHEET status`). No link recorded → post the video first; still none → fail the Short.
4. **Details.**
   - Title: the item's `title` without a leading "YouTube · " or "YouTube Short · " (at most 100 characters).
   - Description: `caption` exactly.
   - Thumbnail: a `.jpg` in the item's `files`; else one the note or kit names (e.g. `thumb-A-400-calls.jpg`, from `content-pack\youtube\`); else keep the auto one.
   - Playlist: the one the note names (create it only if the note says "Add to the playlist …" and it doesn't exist).
   - Audience: "No, it's not made for kids".
   - Show more → tags from the note (`Tags: …`), else from the kit if listed.
5. **Video elements and captions.** If `captions_file` is set: Subtitles → Add language English → Upload file → With timing → that `.srt`. End screen: add a subscribe element and the "Book my call" link only if Studio offers it without account changes; otherwise an owner step.
6. **Publish.** Checks → wait until done. Visibility: **Public** → **Publish**. Screenshot.
7. **Record.** Copy the video link from the dialog (`https://youtu.be/…`), check it opens the new video, `SHEET record <id> post url=<link>`.
8. **After.** A vertical file of 3 minutes or less becomes a Short automatically; set its Related video if the note asks (`Related video: <id>` = the video recorded for that id today) and Studio offers it. Pinned comment from the note (`Pin comment: …`) or the kit: post it as the channel under the video and Pin it.
