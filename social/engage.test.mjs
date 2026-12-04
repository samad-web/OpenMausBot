import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { CAPS, run } from "./engage.mjs";

const T0 = Date.parse("2026-12-07T06:00:00Z"); // 11:30 IST
const MIN = 60_000;

function fresh() {
  const env = { SOCIAL_DATA: mkdtempSync(join(tmpdir(), "engage-")) };
  return (cmd, args, now = T0) => run(cmd, args, { env, now });
}

test("seen: an item is handled once; escalated counts as handled", () => {
  const call = fresh();
  const key = "https://www.linkedin.com/feed/update/urn:li:activity:1?commentUrn=2";
  assert.deepEqual(call("seen", ["linkedin", key]), { seen: false });
  call("record", ["linkedin", key, "escalated", "detail=billing question"]);
  assert.equal(call("seen", ["linkedin", key]).seen, true);
  assert.equal(call("seen", ["linkedin", key]).action, "escalated");
  assert.equal(call("seen", ["instagram", key]).seen, false);
});

test("allow: hourly reply cap per platform", () => {
  const call = fresh();
  for (let i = 0; i < CAPS.reply.hour; i++) call("record", ["linkedin", `c${i}`, "replied"], T0 + i * MIN);
  assert.equal(call("allow", ["linkedin", "reply"], T0 + 30 * MIN).allowed, false);
  assert.equal(call("allow", ["instagram", "reply"], T0 + 30 * MIN).allowed, true);
  assert.equal(call("allow", ["linkedin", "reply"], T0 + 61 * MIN + CAPS.reply.hour * MIN).allowed, true);
});

test("allow: daily cap counts the India day, and DMs have their own cap", () => {
  const call = fresh();
  for (let i = 0; i < CAPS.reply.day; i++) call("record", ["x", `c${i}`, "replied"], T0 - 6 * 60 * MIN + i * 10 * MIN);
  const late = T0 + 7 * 60 * MIN; // 18:30 IST, same India day, hourly window clear
  assert.deepEqual(call("allow", ["x", "reply"], late), { allowed: false, hour: 0, day: CAPS.reply.day, caps: { hour: CAPS.reply.hour, day: CAPS.reply.day } });
  assert.equal(call("allow", ["x", "dm"], late).allowed, true);
  const nextDay = Date.parse("2026-12-07T18:31:00Z"); // 00:01 IST on 8 Dec
  assert.equal(call("allow", ["x", "reply"], nextDay).allowed, true);
});

test("summary: counts per platform for the India date, with follow-ups", () => {
  const call = fresh();
  call("record", ["linkedin", "a", "replied"]);
  call("record", ["linkedin", "b", "lead", "detail=real estate, 12 telecallers"]);
  call("record", ["reddit", "c", "ignored", "detail=spam"]);
  call("record", ["linkedin", "d", "replied"], Date.parse("2026-12-06T18:29:00Z")); // 23:59 IST on 6 Dec
  const s = call("summary", ["2026-12-07"]);
  assert.equal(s.linkedin.replied, 1);
  assert.equal(s.linkedin.lead, 1);
  assert.deepEqual(s.linkedin.follow_up, [{ action: "lead", key: "b", detail: "real estate, 12 telecallers" }]);
  assert.equal(s.reddit.ignored, 1);
  assert.equal(s.youtube.replied, 0);
});

test("rejects unknown platforms, actions, cap kinds, empty or huge keys", () => {
  const call = fresh();
  assert.throws(() => call("seen", ["tiktok", "k"]), /platform must be/);
  assert.throws(() => call("record", ["x", "k", "deleted"]), /action must be/);
  assert.throws(() => call("allow", ["x", "follow"]), /kind must be/);
  assert.throws(() => call("record", ["x", " ", "replied"]), /key must be/);
  assert.throws(() => call("record", ["x", "k".repeat(501), "replied"]), /key must be/);
  assert.throws(() => call("summary", ["7 Dec"]), /YYYY-MM-DD/);
});
