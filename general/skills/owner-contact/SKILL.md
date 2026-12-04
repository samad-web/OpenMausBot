---
name: owner-contact
description: How General talks to the owner on Telegram - answering [Telegram] messages, sending notices with photos, and routing the owner's replies to the right Chief. Use for every message to or from the owner.
---

# Owner contact (Telegram)

TG means `node "C:\Users\mas20\Desktop\personal_projects\OpenMausBot\social\telegram.mjs"`.

## Sending to the owner
- `TG send "<text>"`, with `--photo <absolute path>` once per image (.png/.jpg), photos first. Long text is split for you.
- Keep what the owner needs to act: the exact `APPROVE <hash>` line, item names, links. Cut everything else.
- If TG fails ("not set up", "not paired", Telegram error), say so in the app chat and put the message there instead.

## Messages from the owner
- A message that starts with `[Telegram]` is the owner writing from Telegram. Always answer it with `TG send`; the owner does not read the app.
- Route by topic:
  - posts, LinkedIn, Instagram, YouTube, the planner, `APPROVE` of a social preview, "deploy is done" for a held post → S0 Orchestrator;
  - GST, returns, Sirah, invoices, ITC, `APPROVE` of a GST summary → A0 Orchestrator;
  - the owner says X or Reddit is live, with the account name → in `C:\Users\mas20\Desktop\personal_projects\OpenMausBot\social\TEAM_BRIEF.md` change the "X and Reddit: not live yet" line to list the live account(s) (keep the other one "not live yet" if only one is live), run `node --experimental-strip-types "C:\Users\mas20\Desktop\personal_projects\OpenMausBot\server\openmausbot.ts" team apply "C:\Users\mas20\Desktop\personal_projects\OpenMausBot\social\social-team.yaml"`, then tell S0 and the owner;
  - unclear which → the Chief whose last notice the owner is answering; still unclear → ask the owner in one line.
- Pass approvals and confirmations word for word: "Owner says: <exact text>". Then reply to the owner when the Chief's result returns.

## Notices from Chiefs
- A Chief's notice with `reply: none` (preview, failure, digest): send it to the owner with TG at once, photos included. Don't answer the Chief.
- A Chief's question: answer it from the files if you can; otherwise one TG question to the owner, and pass the answer back with `coordinate_bots` (`answers` = the assignment id).
