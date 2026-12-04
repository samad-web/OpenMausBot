import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { chunk, fromOwner, nextOffset, send, sendIdFor } from "./telegram.mjs";

const OWNER = 111;
const update = (id, chatId, text) => ({ update_id: id, message: { chat: { id: chatId, type: "private" }, text } });

test("fromOwner: only the paired chat reaches the Orchestrator", () => {
  const updates = [update(1, OWNER, "APPROVE abc"), update(2, 999, "APPROVE evil"), { update_id: 3, edited_message: {} }];
  assert.deepEqual(fromOwner(updates, OWNER), [{ updateId: 1, text: "APPROVE abc" }]);
});

test("nextOffset: moves past every update, ignored ones included, so nothing is read twice", () => {
  assert.equal(nextOffset([update(5, 999, "x"), update(7, OWNER, "y")], 0), 8);
  assert.equal(nextOffset([], 8), 8);
});

test("chunk: long text splits under the limit at line breaks, nothing lost", () => {
  const text = Array.from({ length: 300 }, (_, i) => `line ${i} ${"x".repeat(20)}`).join("\n");
  const parts = chunk(text, 1000);
  assert.ok(parts.length > 1);
  assert.ok(parts.every((p) => [...p].length <= 1000));
  assert.equal(parts.join("\n"), text);
});

test("chunk: short text is one message; empty is none", () => {
  assert.deepEqual(chunk("hi"), ["hi"]);
  assert.deepEqual(chunk("  "), []);
});

function setupData(config) {
  const data = mkdtempSync(join(tmpdir(), "tg-"));
  if (config) writeFileSync(join(data, "telegram.json"), JSON.stringify(config));
  return { SOCIAL_DATA: data };
}

test("send: refuses before setup and before pairing", async () => {
  await assert.rejects(send("hi", [], { env: setupData(null) }), /not set up/);
  await assert.rejects(send("hi", [], { env: setupData({ token: "1:abc" }) }), /not paired/);
});

test("send: photos first, then the text, only to the paired chat", async () => {
  const env = setupData({ token: "1:abc", chat_id: OWNER });
  const photo = join(env.SOCIAL_DATA, "p.png");
  writeFileSync(photo, "png");
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ method: url.split("/").pop(), body: init.body });
    return { json: async () => ({ ok: true, result: {} }) };
  };
  assert.deepEqual(await send("Preview", [photo], { env, fetchImpl }), { sent: 1, photos: 1 });
  assert.deepEqual(calls.map((c) => c.method), ["sendPhoto", "sendMessage"]);
  assert.equal(calls[0].body.get("chat_id"), String(OWNER));
  assert.deepEqual(JSON.parse(calls[1].body), { chat_id: OWNER, text: "Preview" });
});

test("send: a missing photo fails before anything is sent", async () => {
  const env = setupData({ token: "1:abc", chat_id: OWNER });
  let called = false;
  await assert.rejects(send("x", [join(env.SOCIAL_DATA, "nope.png")], { env, fetchImpl: async () => { called = true; } }), /photo not found/);
  assert.equal(called, false);
});

test("send: a Telegram error is reported, not swallowed", async () => {
  const env = setupData({ token: "1:abc", chat_id: OWNER });
  const fetchImpl = async () => ({ status: 403, json: async () => ({ ok: false, description: "Forbidden: bot was blocked by the user" }) });
  await assert.rejects(send("x", [], { env, fetchImpl }), /blocked by the user/);
});

test("sendIdFor: the CLI accepts it (16-80 letters, digits, - or _) for small and large update ids", () => {
  for (const id of [1, 123456789, 9007199254740991]) assert.match(sendIdFor(id), /^[A-Za-z0-9_-]{16,80}$/);
});
