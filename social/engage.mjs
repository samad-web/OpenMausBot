// Community log for S3: what was already handled, reply limits per platform, and a day's summary.
// Usage: node engage.mjs seen <platform> <key> | allow <platform> <reply|dm> | record <platform> <key> <action> [detail=…] | summary <YYYY-MM-DD>
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { paths } from "./sheet.mjs";

export const PLATFORMS = ["linkedin", "instagram", "youtube", "x", "reddit"];
export const ACTIONS = ["replied", "dm_replied", "reacted", "escalated", "lead", "ignored"];
// Caps keep automated activity at a pace one person could keep, so the accounts don't look like bots.
export const CAPS = { reply: { action: "replied", hour: 10, day: 40 }, dm: { action: "dm_replied", hour: 6, day: 20 } };

const istDate = (ms) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

function logFile(env, platform) {
  if (!PLATFORMS.includes(platform)) throw new Error(`platform must be one of ${PLATFORMS.join(", ")}`);
  const dir = join(paths(env).data, "engage");
  mkdirSync(dir, { recursive: true });
  return join(dir, `${platform}.jsonl`);
}

const readLog = (file) => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);

function checkKey(key) {
  if (!key?.trim() || key.length > 500) throw new Error("key must be 1-500 characters: the comment or message permalink, else platform-author-time-first words");
  return key.trim();
}

export function run(cmd, args, { env = process.env, now = Date.now() } = {}) {
  switch (cmd) {
    case "seen": {
      const [platform, key] = args;
      const last = readLog(logFile(env, platform)).findLast((r) => r.key === checkKey(key));
      return { seen: Boolean(last), ...(last ? { action: last.action, at: last.at } : {}) };
    }
    case "allow": {
      const [platform, kind] = args;
      const cap = CAPS[kind];
      if (!cap) throw new Error("kind must be reply or dm");
      const mine = readLog(logFile(env, platform)).filter((r) => r.action === cap.action);
      const hour = mine.filter((r) => now - Date.parse(r.at) < 3_600_000).length;
      const day = mine.filter((r) => istDate(Date.parse(r.at)) === istDate(now)).length;
      return { allowed: hour < cap.hour && day < cap.day, hour, day, caps: { hour: cap.hour, day: cap.day } };
    }
    case "record": {
      const [platform, key, action, ...rest] = args;
      if (!ACTIONS.includes(action)) throw new Error(`action must be one of ${ACTIONS.join(", ")}`);
      const detail = rest.find((kv) => kv.startsWith("detail="))?.slice(7) ?? "";
      const entry = { key: checkKey(key), action, ...(detail ? { detail } : {}), at: new Date(now).toISOString() };
      appendFileSync(logFile(env, platform), JSON.stringify(entry) + "\n");
      return { recorded: { platform, ...entry } };
    }
    case "summary": {
      const [date] = args;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error("summary needs a date as YYYY-MM-DD");
      return Object.fromEntries(PLATFORMS.map((platform) => {
        const day = readLog(logFile(env, platform)).filter((r) => istDate(Date.parse(r.at)) === date);
        const counts = Object.fromEntries(ACTIONS.map((a) => [a, day.filter((r) => r.action === a).length]));
        return [platform, { ...counts, follow_up: day.filter((r) => r.action === "escalated" || r.action === "lead").map((r) => ({ action: r.action, key: r.key, detail: r.detail ?? "" })) }];
      }));
    }
    default:
      throw new Error("commands: seen <platform> <key>, allow <platform> <reply|dm>, record <platform> <key> <action> [detail=…], summary <YYYY-MM-DD>");
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    console.log(JSON.stringify(run(cmd, args), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
