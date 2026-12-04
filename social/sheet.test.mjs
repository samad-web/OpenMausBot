import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { check, episodeItems, run, to24 } from "./sheet.mjs";

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "social-"));
  const pack = join(root, "pack"), data = join(root, "data");
  mkdirSync(join(pack, "planner-source"), { recursive: true });
  mkdirSync(join(pack, "schedule"));
  writeFileSync(join(pack, "planner-source/planner.html"),
    `<script>\nconst LINK = "https://example.test/start";\nconst LI_COMMENT = "Book: " + LINK;\nconst POSTS = [];\nconst KEY = "x";\n</script>`);
  writeFileSync(join(pack, "planner-source/posts.js"), `const POSTS = [
  { id: "a-li", date: "2026-12-07", time: "9:30 am", p: "li", title: "A", file: "schedule\\\\a.png", cap: "Post A", comment: LI_COMMENT },
  { id: "a-ig", date: "2026-12-07", time: "7:00 pm", p: "ig", title: "A", file: "schedule\\\\a.png", cap: "Post A ig" },
  { id: "v-yt", date: "2026-12-07", time: "6:00 pm", p: "yt", make: true, title: "V", file: "schedule\\\\v.mp4", cap: "Video" },
  { id: "b-li", date: "2026-12-08", time: "9:30 am", p: "li", title: "B", file: "schedule\\\\b.png", cap: "Post B", comment: LI_COMMENT },
];`);
  writeFileSync(join(pack, "schedule/a.png"), "png");
  const env = { SOCIAL_CONTENT_PACK: pack, SOCIAL_DATA: data };
  const sheetFile = join(data, "days/2026-12-07/run_sheet.json");
  return { env, pack, sheetFile, call: (cmd, args = [], date = "2026-12-07") => run(cmd, date, args, env) };
}

function buildWithoutUnmadeVideo(f) {
  f.call("build");
  const sheet = JSON.parse(readFileSync(f.sheetFile, "utf8"));
  sheet.items = sheet.items.filter((it) => !it.make);
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  return sheet;
}

test("to24 converts planner times and rejects the rest", () => {
  assert.equal(to24("9:30 am"), "09:30");
  assert.equal(to24("12:00 pm"), "12:00");
  assert.equal(to24("12:15 am"), "00:15");
  assert.equal(to24("7:00 pm"), "19:00");
  assert.equal(to24("Today"), null);
  assert.equal(to24("13:00 pm"), null);
});

test("build: takes only the day's posts, with the LinkedIn first comment and absolute files", () => {
  const f = fixture();
  const out = f.call("build");
  assert.equal(out.items, 3);
  const { items } = JSON.parse(readFileSync(f.sheetFile, "utf8"));
  const li = items.find((it) => it.id === "a-li");
  assert.equal(li.platform, "linkedin");
  assert.equal(li.time, "09:30");
  assert.equal(li.first_comment, "Book: https://example.test/start");
  assert.equal(li.files[0], join(f.pack, "schedule", "a.png"));
});

test("build: refuses to overwrite a sheet without --force", () => {
  const f = fixture();
  f.call("build");
  assert.throws(() => f.call("build"), /exists/);
  assert.doesNotThrow(() => f.call("build", ["--force"]));
});

test("check: an unmade video is a missing file", () => {
  const f = fixture();
  const { problems } = f.call("build");
  assert.deepEqual(problems, [`v-yt: file missing: ${join(f.pack, "schedule", "v.mp4")} (not made yet)`]);
});

test("check: over-limit caption, over-limit comment, bad time, comment off LinkedIn", () => {
  const f = fixture();
  const sheet = buildWithoutUnmadeVideo(f);
  sheet.items[0].caption = "x".repeat(3001);
  sheet.items[0].first_comment = "y".repeat(1251);
  sheet.items[1].time = "Today";
  sheet.items[1].first_comment = "hi";
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  const { problems } = f.call("check");
  assert.equal(problems.length, 4);
  assert.match(problems.join("\n"), /over 3000/);
  assert.match(problems.join("\n"), /over 1250/);
  assert.match(problems.join("\n"), /not HH:MM/);
  assert.match(problems.join("\n"), /only for LinkedIn/);
});

test("check: an unfilled @[Teammate] placeholder is a problem", () => {
  const f = fixture();
  const sheet = buildWithoutUnmadeVideo(f);
  sheet.items[0].caption = "Thanks @[Teammate 1]";
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  assert.match(f.call("check").problems.join("\n"), /placeholder/);
});

test("approve: wrong hash is refused; a sheet with problems is refused", () => {
  const f = fixture();
  const { hash } = f.call("build");
  assert.throws(() => f.call("approve", ["000000000000"]), /does not match/);
  assert.throws(() => f.call("approve", [hash]), /has problems/);
});

test("due: nothing is due before approval", () => {
  const f = fixture();
  buildWithoutUnmadeVideo(f);
  assert.deepEqual(f.call("due", ["10:00"]), { approved: false, waiting: ["a-li"], due: [], held: [], missed: [] });
  assert.deepEqual(f.call("due", ["08:00"]).waiting, []);
});

test("due: an edit after approval stops everything", () => {
  const f = fixture();
  const sheet = buildWithoutUnmadeVideo(f);
  f.call("approve", [f.call("hash").hash]);
  sheet.items[0].caption = "changed after approval";
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  assert.equal(f.call("due", ["10:00"]).approved, false);
});

test("due: only items whose time has come, filtered by platform", () => {
  const f = fixture();
  buildWithoutUnmadeVideo(f);
  f.call("approve", [f.call("hash").hash]);
  assert.deepEqual(f.call("due", ["09:00"]).due, []);
  assert.deepEqual(f.call("due", ["09:30"]).due.map((it) => it.id), ["a-li"]);
  assert.deepEqual(f.call("due", ["19:30", "instagram"]).due.map((it) => it.id), ["a-ig"]);
});

test("due: more than 3 hours late is missed, not posted", () => {
  const f = fixture();
  buildWithoutUnmadeVideo(f);
  f.call("approve", [f.call("hash").hash]);
  const out = f.call("due", ["12:31", "linkedin"]);
  assert.deepEqual(out.due, []);
  assert.deepEqual(out.missed, ["a-li"]);
});

test("due: a post with a precondition waits for confirm", () => {
  const f = fixture();
  const sheet = buildWithoutUnmadeVideo(f);
  sheet.items[0].needs_confirm = "deploy confirmed";
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  f.call("approve", [f.call("hash").hash]);
  assert.deepEqual(f.call("due", ["09:30"]).held, [{ id: "a-li", needs_confirm: "deploy confirmed" }]);
  f.call("confirm", ["a-li"]);
  assert.deepEqual(f.call("due", ["09:30"]).due.map((it) => it.id), ["a-li"]);
});

test("record + due: posted without comment resumes the comment only; then nothing is due again", () => {
  const f = fixture();
  buildWithoutUnmadeVideo(f);
  f.call("approve", [f.call("hash").hash]);
  f.call("record", ["a-li", "post", "url=https://www.linkedin.com/feed/update/urn:li:share:1/"]);
  const [resume] = f.call("due", ["09:35"]).due;
  assert.equal(resume.resume, "comment");
  assert.equal(resume.post_url, "https://www.linkedin.com/feed/update/urn:li:share:1/");
  f.call("record", ["a-li", "comment"]);
  assert.deepEqual(f.call("due", ["09:40"]).due, []);
  assert.equal(f.call("status").find((s) => s.id === "a-li").state, "done");
});

test("record: a failed item is never offered again", () => {
  const f = fixture();
  buildWithoutUnmadeVideo(f);
  f.call("approve", [f.call("hash").hash]);
  f.call("record", ["a-li", "failed", "detail=checkpoint"]);
  assert.deepEqual(f.call("due", ["09:30"]).due, []);
  assert.equal(f.call("status").find((s) => s.id === "a-li").state, "failed");
});

test("record: rejects unknown ids, unknown steps and a post without an https url", () => {
  const f = fixture();
  buildWithoutUnmadeVideo(f);
  assert.throws(() => f.call("record", ["nope", "post", "url=https://x"]), /no item/);
  assert.throws(() => f.call("record", ["a-li", "deleted"]), /step must be/);
  assert.throws(() => f.call("record", ["a-li", "post", "url=javascript:alert(1)"]), /needs url/);
});

test("dates must be YYYY-MM-DD, so no path can escape the data folder", () => {
  const f = fixture();
  assert.throws(() => f.call("build", [], "../../etc"), /YYYY-MM-DD/);
});

test("check: Reddit items need a 1-300 character title and a bare subreddit name", () => {
  const f = fixture();
  const sheet = buildWithoutUnmadeVideo(f);
  sheet.items.push({ ...sheet.items[0], id: "a-rd", platform: "reddit", first_comment: "", files: [], title: "", subreddit: "r/sales" });
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  const problems = f.call("check").problems.join("\n");
  assert.match(problems, /a-rd: Reddit title/);
  assert.match(problems, /a-rd: Reddit subreddit/);
  sheet.items.at(-1).title = "How to answer 'it's a bit expensive'";
  sheet.items.at(-1).subreddit = "Auratel";
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  assert.deepEqual(f.call("check").problems, []);
});

test("check: X posts are capped at 280 characters", () => {
  const f = fixture();
  const sheet = buildWithoutUnmadeVideo(f);
  sheet.items.push({ ...sheet.items[0], id: "a-x", platform: "x", first_comment: "", caption: "x".repeat(281) });
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  assert.match(f.call("check").problems.join("\n"), /a-x: caption is 281, over 280/);
});

test("check: Instagram and YouTube need media; Instagram allows at most 30 hashtags", () => {
  const f = fixture();
  const sheet = buildWithoutUnmadeVideo(f);
  sheet.items[1].files = [];
  sheet.items[1].caption = Array.from({ length: 31 }, (_, i) => `#tag${i}`).join(" ");
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  const problems = f.call("check").problems.join("\n");
  assert.match(problems, /a-ig: instagram needs an image or video/);
  assert.match(problems, /a-ig: more than 30 hashtags/);
});

test("check: the YouTube title is the planner title without its 'YouTube ·' label, at most 100 characters", () => {
  const f = fixture();
  const sheet = buildWithoutUnmadeVideo(f);
  sheet.items.push({ ...sheet.items[1], id: "a-yt", platform: "youtube", title: `YouTube · ${"t".repeat(100)}` });
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  assert.deepEqual(f.call("check").problems, []);
  sheet.items.at(-1).title = `YouTube Short · ${"t".repeat(101)}`;
  writeFileSync(f.sheetFile, JSON.stringify(sheet));
  assert.match(f.call("check").problems.join("\n"), /a-yt: YouTube title over 100/);
});

function episodeDir(names) {
  const dir = mkdtempSync(join(tmpdir(), "ep-"));
  for (const n of names) writeFileSync(join(dir, n), "x");
  return dir;
}
const planned = (dir) => ({ id: "yt-ep02", platform: "youtube", time: "18:00", title: "How to use Auratel #2 · From call to transcript", files: [join(dir, "2026-12-17-yt-ep02-call-to-transcript.mp4")], captions_file: "", caption: "Old text", first_comment: "", note: "", make: true, needs_confirm: "" });

test("episode: files are found by the production names even when the planner's slug differs; Short and Reel become their own items", () => {
  const dir = episodeDir(["2026-12-17-yt-ep02-transcripts.mp4", "2026-12-17-yt-ep02-transcripts.srt", "2026-12-17-yt-ep02-transcripts-short.mp4", "2026-12-17-yt-ep02-thumb.jpg", "2026-12-17-ig-ep02-transcripts-reel.mp4", "2026-12-17-ig-ep02-cover.jpg"]);
  const [video, short, reel, ...rest] = episodeItems(planned(dir), "2026-12-17", "02", dir);
  assert.deepEqual(rest, []);
  assert.deepEqual([video.id, video.platform, video.time], ["yt-ep02", "youtube", "18:00"]);
  assert.deepEqual(video.files, [join(dir, "2026-12-17-yt-ep02-transcripts.mp4"), join(dir, "2026-12-17-yt-ep02-thumb.jpg")]);
  assert.equal(video.captions_file, join(dir, "2026-12-17-yt-ep02-transcripts.srt"));
  assert.deepEqual([short.id, short.platform, short.time, short.files], ["yt-ep02-short", "youtube", "18:00", [join(dir, "2026-12-17-yt-ep02-transcripts-short.mp4")]]);
  assert.deepEqual([reel.id, reel.platform, reel.time, reel.files], ["ig-ep02", "instagram", "19:00", [join(dir, "2026-12-17-ig-ep02-transcripts-reel.mp4"), join(dir, "2026-12-17-ig-ep02-cover.jpg")]]);
});

test("episode: not made yet keeps the planner item, so check reports it as not made", () => {
  const dir = episodeDir(["2026-12-17-yt-ep02-thumb.jpg", "2026-12-10-yt-ep01-setup.mp4"]);
  const items = episodeItems(planned(dir), "2026-12-17", "02", dir);
  assert.equal(items.length, 1);
  assert.match(check(items).join("\n"), /yt-ep02: file missing: .*call-to-transcript\.mp4 \(not made yet\)/);
});

test("episode: a Short alone is never taken for the main video", () => {
  const dir = episodeDir(["2026-12-17-yt-ep02-transcripts-short.mp4"]);
  assert.deepEqual(episodeItems(planned(dir), "2026-12-17", "02", dir).map((i) => i.id), ["yt-ep02"]);
});

test("episode: the added Short and Reel fail check until their text is filled in", () => {
  const dir = episodeDir(["2026-12-17-yt-ep02-transcripts.mp4", "2026-12-17-yt-ep02-transcripts-short.mp4", "2026-12-17-ig-ep02-transcripts-reel.mp4"]);
  const problems = check(episodeItems(planned(dir), "2026-12-17", "02", dir)).join("\n");
  assert.match(problems, /yt-ep02-short: empty caption/);
  assert.match(problems, /yt-ep02-short: YouTube title missing/);
  assert.match(problems, /ig-ep02: empty caption/);
  assert.doesNotMatch(problems, /yt-ep02: /);
});
