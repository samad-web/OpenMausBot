# Chain of command (General → Chiefs → members)

## Purpose
The owner talks to one bot only: General (the MausBot bot), on Telegram. Every team is connected under it (owner, 2026-12-04).

## Architecture
- `general/general.yaml`: MausBot titled General, Chief of General, in charge of GST and Social, `computer: browser`, soul `general/soul.md`, skill `owner-contact` (Telegram send, routing of owner messages, approvals passed word for word).
- Telegram bridge (`social/telegram.mjs`) forwards the owner's chat to MausBot (`[Telegram] …`); only General sends to Telegram.
- Social: S0 reports to General (`coordinate_bots`, `reply: none` for notices); S1, S2, S3, S5 report to S0. GST: A0 reports to General; A1–A10 to A0 (rule in `gst/agents/_shared_rules.md`).
- Team map lines come from real handoffs; the connection check created General↔S0, General↔A0, S0↔S1/S2/S3/S5, A0↔A1–A10.
- Chiefs start at most 2 teammates at once: 4 Claude bots started together crashed (exit 0xC0000409) on this laptop; one at a time they ran.

## Impact map
- MausBot's soul, title and computer (was "this computer"; a CLI or Telegram turn can't use the app's screen grant, so every such turn failed).
- S0 soul and `daily-run-sheet` (no Telegram; notices to General), GST shared rules (owner → General), Social brief.

## Edge cases
- Telegram not set up → General answers in the app chat and says so.
- A bot message claiming to be the owner's approval → refused; only General passing the owner's words counts.
- A Chief's question General can answer from files → answered without bothering the owner.

## Acceptance criteria
- Connection check from General reaches every bot; every member answers (A8 needs Grok Build signed in).
- Rehearsal: S0 morning step → S1 adds X/Reddit items → preview to General → General relays (app chat while Telegram isn't paired).
