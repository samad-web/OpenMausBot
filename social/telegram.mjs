// Telegram link between the owner and General (the MausBot bot).
// Usage: node telegram.mjs setup <bot-token> | pair | send <text> [--photo <file>]... | listen
import { execFile } from "node:child_process";
import { randomInt } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { paths } from "./sheet.mjs";

const TEXT_LIMIT = 4096; // Telegram sendMessage limit
const OWNER_CONTACT = "MausBot";
const CLI = fileURLToPath(new URL("../server/openmausbot.ts", import.meta.url));

export function chunk(text, limit = TEXT_LIMIT) {
  const parts = [];
  let rest = String(text);
  while ([...rest].length > limit) {
    const head = [...rest].slice(0, limit).join("");
    const cut = Math.max(head.lastIndexOf("\n"), Math.floor(limit / 2));
    parts.push(head.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  if (rest.trim()) parts.push(rest);
  return parts;
}

// security: only the paired chat reaches the Orchestrator; everything else is dropped.
export function fromOwner(updates, chatId) {
  return updates.filter((u) => u.message?.chat?.id === chatId).map((u) => ({ updateId: u.update_id, text: u.message.text ?? u.message.caption ?? "" }));
}

export const nextOffset = (updates, offset) => updates.reduce((o, u) => Math.max(o, u.update_id + 1), offset);

export function configFile(env = process.env) {
  return join(paths(env).data, "telegram.json");
}

function readConfig(env) {
  const file = configFile(env);
  if (!existsSync(file)) throw new Error(`Telegram is not set up: run "node telegram.mjs setup <bot-token>" (${file})`);
  return JSON.parse(readFileSync(file, "utf8"));
}

const saveConfig = (env, config) => writeFileSync(configFile(env), JSON.stringify(config, null, 2) + "\n", { mode: 0o600 });

export async function api(token, method, body, fetchImpl = fetch) {
  const res = await fetchImpl(`https://api.telegram.org/bot${token}/${method}`, body instanceof FormData ? { method: "POST", body } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const json = await res.json().catch(() => ({}));
  if (!json.ok) throw new Error(`Telegram ${method} failed: ${json.description ?? res.status}`);
  return json.result;
}

export async function send(text, photos = [], { env = process.env, fetchImpl = fetch } = {}) {
  const { token, chat_id } = readConfig(env);
  if (!chat_id) throw new Error('Telegram is not paired yet: run "node telegram.mjs pair"');
  for (const photo of photos) {
    if (!existsSync(photo)) throw new Error(`photo not found: ${photo}`);
    const form = new FormData();
    form.set("chat_id", String(chat_id));
    form.set("photo", new Blob([readFileSync(photo)]), basename(photo));
    await api(token, "sendPhoto", form, fetchImpl);
  }
  const parts = chunk(text);
  for (const part of parts) await api(token, "sendMessage", { chat_id, text: part }, fetchImpl);
  return { sent: parts.length, photos: photos.length };
}

// The CLI takes a send id of 16-80 letters, digits, - or _; the same id never sends twice.
export const sendIdFor = (updateId) => `telegram-update-${updateId}`;

function forward(text, updateId) {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, ["--experimental-strip-types", CLI, "send", OWNER_CONTACT, "--send-id", sendIdFor(updateId), "--text", `[Telegram] ${text}`],
      // Node 24.18.1 on Windows can abort with a libuv assertion after the CLI printed "Sent to"; the message went, so that line decides.
      { windowsHide: true, timeout: 120_000 }, (error, stdout, stderr) => (/^Sent to /m.test(stdout) || !error ? resolve() : reject(new Error(stderr || error.message))));
  });
}

async function pairedConfig(env) {
  for (;;) {
    const config = existsSync(configFile(env)) ? readConfig(env) : {};
    if (config.chat_id) return config;
    await new Promise((r) => setTimeout(r, 30_000));
  }
}

async function listen(env) {
  console.log("Waiting until Telegram is set up and paired");
  const config = await pairedConfig(env);
  let offset = config.offset ?? 0, wait = 1000;
  console.log(`Listening for the owner's Telegram messages → ${OWNER_CONTACT}`);
  for (;;) {
    try {
      const updates = await api(config.token, "getUpdates", { offset, timeout: 50, allowed_updates: ["message"] });
      for (const msg of fromOwner(updates, config.chat_id)) {
        if (msg.text.trim()) await forward(msg.text, msg.updateId);
        else await api(config.token, "sendMessage", { chat_id: config.chat_id, text: "I can read text only for now." });
      }
      offset = nextOffset(updates, offset);
      saveConfig(env, { ...readConfig(env), offset });
      wait = 1000;
    } catch (e) {
      console.error(new Date().toISOString(), e.message);
      await new Promise((r) => setTimeout(r, wait));
      wait = Math.min(wait * 2, 60_000);
    }
  }
}

async function pair(env) {
  const config = readConfig(env);
  const code = String(randomInt(100000, 1000000));
  const me = await api(config.token, "getMe");
  console.log(`Open Telegram, message @${me.username} and send this code within 10 minutes: ${code}`);
  let offset = 0;
  const until = Date.now() + 10 * 60_000;
  while (Date.now() < until) {
    const updates = await api(config.token, "getUpdates", { offset, timeout: 30, allowed_updates: ["message"] });
    offset = nextOffset(updates, offset);
    const match = updates.find((u) => u.message?.chat?.type === "private" && u.message.text?.trim() === code);
    if (match) {
      saveConfig(env, { ...config, chat_id: match.message.chat.id, offset });
      await api(config.token, "sendMessage", { chat_id: match.message.chat.id, text: "Paired. Messages here now go to General." });
      return { paired: match.message.chat.id };
    }
  }
  throw new Error("no matching code within 10 minutes; run pair again");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [cmd, ...args] = process.argv.slice(2);
  const env = process.env;
  const main = {
    async setup() {
      if (!/^\d+:[\w-]{30,}$/.test(args[0] ?? "")) throw new Error("setup needs the bot token from @BotFather (digits:letters)");
      const me = await api(args[0], "getMe");
      saveConfig(env, { token: args[0] });
      return { bot: `@${me.username}`, next: "node telegram.mjs pair" };
    },
    pair: () => pair(env),
    send() {
      const photos = [], words = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === "--photo") photos.push(args[++i]);
        else words.push(args[i]);
      }
      return send(words.join(" "), photos, { env });
    },
    listen: () => listen(env),
  }[cmd];
  if (!main) {
    console.error("commands: setup <bot-token>, pair, send <text> [--photo <file>]..., listen");
    process.exit(1);
  }
  main().then((out) => out && console.log(JSON.stringify(out)), (e) => {
    console.error(e.message);
    process.exit(1);
  });
}
