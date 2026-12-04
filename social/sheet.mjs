// Day sheets for the social team: build from the Auratel planner, check, approve, list what is due, record results.
// Usage: node sheet.mjs <build|check|hash|approve|confirm|due|record|status> <YYYY-MM-DD> [args]
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const PLATFORMS = { li: "linkedin", ig: "instagram", yt: "youtube" };
const CAPTION_LIMIT = { linkedin: 3000, instagram: 2200, youtube: 5000, x: 280, reddit: 40000 }; // shortcut: X weighs links as 23 and some characters as 2; counted here as plain characters, upgrade if X refuses a post
const NEEDS_MEDIA = new Set(["instagram", "youtube"]);
const COMMENT_LIMIT = 1250; // LinkedIn's comment limit
const LATE_MINUTES = 180;
const STEPS = ["post", "comment", "failed", "missed"];

export function paths(env = process.env) {
  return {
    pack: env.SOCIAL_CONTENT_PACK ?? join(homedir(), "Desktop/personal_projects/sellbird/build-docs/content-pack"),
    data: env.SOCIAL_DATA ?? join(homedir(), "Social"),
  };
}

export function loadPlanner(pack) {
  const html = readFileSync(join(pack, "planner-source/planner.html"), "utf8");
  const posts = readFileSync(join(pack, "planner-source/posts.js"), "utf8");
  const a = html.indexOf("const LINK"), b = html.indexOf("const POSTS = [");
  if (a < 0 || b < a) throw new Error("planner.html: the constants before POSTS were not found");
  // security: posts.js and planner.html are the owner's own files and run here as code; never point this at downloaded files.
  return new Function(`${html.slice(a, b)}\n${posts}\nreturn POSTS;`)();
}

export function to24(time) {
  const m = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(String(time).trim());
  if (!m || +m[1] < 1 || +m[1] > 12 || +m[2] > 59) return null;
  const h = (+m[1] % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

const captionsFor = (file) => {
  const srt = file.replace(/\.mp4$/i, ".srt");
  return /\.mp4$/i.test(file) && existsSync(srt) ? srt : "";
};

export function buildItems(posts, date, pack) {
  return posts.filter((p) => p.date === date).flatMap((p) => {
    const file = join(pack, ...String(p.file).split("\\"));
    const item = {
      id: p.id,
      platform: PLATFORMS[p.p] ?? p.p,
      time: to24(p.time) ?? p.time,
      title: p.title,
      files: [file],
      captions_file: captionsFor(file),
      caption: p.cap ?? "",
      first_comment: p.comment ?? "",
      note: p.note ?? "",
      make: Boolean(p.make),
      needs_confirm: "",
    };
    const ep = /^yt-ep(\d\d)$/.exec(p.id);
    return ep ? episodeItems(item, date, ep[1], dirname(file)) : [item];
  });
}

// File names follow content-pack/YOUTUBE-AGENT-BRIEF.md §3, whose slugs differ from the planner's; the text comes later from YOUTUBE-EPISODES.md.
export function episodeItems(item, date, nn, dir) {
  const names = existsSync(dir) ? readdirSync(dir) : [];
  const find = (re) => names.find((n) => re.test(n));
  const video = find(new RegExp(`^${date}-yt-ep${nn}-.+(?<!-short)\\.mp4$`, "i"));
  if (!video) return [item];
  const at = (n) => join(dir, n);
  const thumb = find(new RegExp(`^${date}-yt-ep${nn}-thumb\\.jpg$`, "i"));
  const short = find(new RegExp(`^${date}-yt-ep${nn}-.+-short\\.mp4$`, "i"));
  const reel = find(new RegExp(`^${date}-ig-ep${nn}-.+-reel\\.mp4$`, "i"));
  const cover = find(new RegExp(`^${date}-ig-ep${nn}-cover\\.jpg$`, "i"));
  const blank = { title: "", caption: "", first_comment: "", captions_file: "", make: true, needs_confirm: "", note: `Episode ${nn}: text from YOUTUBE-EPISODES.md.` };
  const items = [{ ...item, files: [at(video), ...(thumb ? [at(thumb)] : [])], captions_file: captionsFor(at(video)) }];
  if (short) items.push({ ...blank, id: `${item.id}-short`, platform: "youtube", time: item.time, files: [at(short)] });
  if (reel) items.push({ ...blank, id: `ig-ep${nn}`, platform: "instagram", time: "19:00", files: [at(reel), ...(cover ? [at(cover)] : [])] });
  return items;
}

export const videoTitle = (title) => String(title).replace(/^YouTube( Short)? · /, "");

export function check(items) {
  const problems = [];
  const ids = new Set();
  for (const it of items) {
    const at = `${it.id}:`;
    if (ids.has(it.id)) problems.push(`${at} duplicate id`);
    ids.add(it.id);
    if (!CAPTION_LIMIT[it.platform]) problems.push(`${at} unknown platform "${it.platform}"`);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(it.time)) problems.push(`${at} time "${it.time}" is not HH:MM`);
    if (!it.caption.trim()) problems.push(`${at} empty caption`);
    if (/@\[/.test(it.caption + it.first_comment)) problems.push(`${at} unfilled @[placeholder] in the text`);
    const size = it.platform === "youtube" ? Buffer.byteLength(it.caption) : [...it.caption].length;
    if (size > CAPTION_LIMIT[it.platform]) problems.push(`${at} caption is ${size}, over ${CAPTION_LIMIT[it.platform]}`);
    if ([...it.first_comment].length > COMMENT_LIMIT) problems.push(`${at} first comment over ${COMMENT_LIMIT} characters`);
    if (it.first_comment && it.platform !== "linkedin") problems.push(`${at} first comment is only for LinkedIn`);
    const files = Array.isArray(it.files) ? it.files : [];
    if (NEEDS_MEDIA.has(it.platform) && !files.length) problems.push(`${at} ${it.platform} needs an image or video`);
    for (const f of files) if (!existsSync(f)) problems.push(`${at} file missing: ${f}${it.make ? " (not made yet)" : ""}`);
    if (it.platform === "youtube" && !videoTitle(it.title ?? "").trim()) problems.push(`${at} YouTube title missing`);
    if (it.platform === "youtube" && [...videoTitle(it.title)].length > 100) problems.push(`${at} YouTube title over 100 characters`);
    if (it.platform === "instagram" && (it.caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).length > 30) problems.push(`${at} more than 30 hashtags`);
    if (it.platform === "reddit") {
      if (!it.title?.trim() || [...it.title].length > 300) problems.push(`${at} Reddit title must be 1-300 characters`);
      if (!/^[A-Za-z0-9_]{3,21}$/.test(it.subreddit ?? "")) problems.push(`${at} Reddit subreddit name missing or invalid (no r/)`);
    }
  }
  return problems;
}

export const hashItems = (items) => createHash("sha256").update(JSON.stringify(items)).digest("hex").slice(0, 12);

function dayDir(data, date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error(`date must be YYYY-MM-DD, got "${date}"`);
  return join(data, "days", date);
}

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const readLines = (file) => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const minutes = (hhmm) => +hhmm.slice(0, 2) * 60 + +hhmm.slice(3);

function sheetOf(dir) {
  const file = join(dir, "run_sheet.json");
  if (!existsSync(file)) throw new Error(`no run sheet at ${file}; run build first`);
  return readJson(file);
}

export function stateOf(item, records) {
  const steps = records.filter((r) => r.id === item.id).map((r) => r.step);
  if (steps.includes("missed")) return "missed";
  if (steps.includes("failed")) return "failed";
  if (steps.includes("comment") || (steps.includes("post") && !item.first_comment)) return "done";
  if (steps.includes("post")) return "needs_comment";
  return "open";
}

export function run(cmd, date, args, env = process.env) {
  const { pack, data } = paths(env);
  const dir = dayDir(data, date);
  switch (cmd) {
    case "build": {
      const file = join(dir, "run_sheet.json");
      if (existsSync(file) && !args.includes("--force")) throw new Error(`${file} exists; pass --force to rebuild (any approval then stops matching)`);
      mkdirSync(dir, { recursive: true });
      const items = buildItems(loadPlanner(pack), date, pack);
      writeFileSync(file, JSON.stringify({ date, items }, null, 2) + "\n");
      return { file, items: items.length, hash: hashItems(items), problems: check(items) };
    }
    case "check": {
      const { items } = sheetOf(dir);
      return { hash: hashItems(items), problems: check(items) };
    }
    case "hash":
      return { hash: hashItems(sheetOf(dir).items) };
    case "approve": {
      const { items } = sheetOf(dir);
      const current = hashItems(items), problems = check(items);
      if (args[0] !== current) throw new Error(`APPROVE ${args[0]} does not match the current sheet (${current}); send the owner the current preview`);
      if (problems.length) throw new Error(`the sheet has problems, fix them first:\n${problems.join("\n")}`);
      writeFileSync(join(dir, "approved.json"), JSON.stringify({ hash: current, at: new Date().toISOString() }) + "\n");
      return { approved: current };
    }
    case "confirm": {
      const { items } = sheetOf(dir);
      if (!items.some((it) => it.id === args[0])) throw new Error(`no item "${args[0]}" on ${date}`);
      appendFileSync(join(dir, "confirmed.jsonl"), JSON.stringify({ id: args[0], at: new Date().toISOString() }) + "\n");
      return { confirmed: args[0] };
    }
    case "due": {
      const now = args[0];
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(now ?? "")) throw new Error("due needs the current time as HH:MM (IST)");
      const { items } = sheetOf(dir);
      const approvedFile = join(dir, "approved.json");
      const approved = existsSync(approvedFile) ? readJson(approvedFile).hash : null;
      const platform = args[1];
      if (approved !== hashItems(items)) {
        const waiting = items.filter((it) => (!platform || it.platform === platform) && minutes(it.time) <= minutes(now)).map((it) => it.id);
        return { approved: false, waiting, due: [], held: [], missed: [] };
      }
      const records = readLines(join(dir, "published.jsonl"));
      const confirmed = new Set(readLines(join(dir, "confirmed.jsonl")).map((c) => c.id));
      const out = { approved: true, due: [], held: [], missed: [] };
      for (const it of items) {
        if (platform && it.platform !== platform) continue;
        const state = stateOf(it, records);
        if (state === "done" || state === "missed" || state === "failed") continue;
        if (minutes(it.time) > minutes(now)) continue;
        if (state === "needs_comment") out.due.push({ ...it, resume: "comment", post_url: records.find((r) => r.id === it.id && r.step === "post").url });
        else if (minutes(now) - minutes(it.time) > LATE_MINUTES) out.missed.push(it.id);
        else if (it.needs_confirm && !confirmed.has(it.id)) out.held.push({ id: it.id, needs_confirm: it.needs_confirm });
        else out.due.push(it);
      }
      return out;
    }
    case "record": {
      const [id, step, ...rest] = args;
      const { items } = sheetOf(dir);
      if (!items.some((it) => it.id === id)) throw new Error(`no item "${id}" on ${date}`);
      if (!STEPS.includes(step)) throw new Error(`step must be one of ${STEPS.join(", ")}`);
      const fields = Object.fromEntries(rest.map((kv) => [kv.slice(0, kv.indexOf("=")), kv.slice(kv.indexOf("=") + 1)]).filter(([k]) => k === "url" || k === "detail"));
      if (step === "post" && !(fields.url ?? "").startsWith("https://")) throw new Error("record post needs url=https://…");
      appendFileSync(join(dir, "published.jsonl"), JSON.stringify({ id, step, ...fields, at: new Date().toISOString() }) + "\n");
      return { recorded: { id, step, ...fields } };
    }
    case "status": {
      const { items } = sheetOf(dir);
      const records = readLines(join(dir, "published.jsonl"));
      return items.map((it) => ({ id: it.id, platform: it.platform, time: it.time, state: stateOf(it, records), urls: records.filter((r) => r.id === it.id && r.url).map((r) => r.url), detail: records.filter((r) => r.id === it.id && r.detail).map((r) => r.detail) }));
    }
    default:
      throw new Error("commands: build, check, hash, approve <hash>, confirm <id>, due <HH:MM> [platform], record <id> <step> [url=…] [detail=…], status");
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [cmd, date, ...args] = process.argv.slice(2);
  try {
    console.log(JSON.stringify(run(cmd, date, args), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
