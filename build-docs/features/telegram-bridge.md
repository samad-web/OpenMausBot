# Telegram link to S0

## Purpose
The owner talks only to S0 Orchestrator, from Telegram: previews, approvals, questions and digests. Other bots never contact the owner (owner, 2026-12-04).

## Architecture
- `social/telegram.mjs`, no dependencies, Telegram Bot API over `fetch`.
  - `setup <token>`: checks the token with `getMe`, saves `C:\Users\mas20\Social\telegram.json` (outside git).
  - `pair`: prints a 6-digit code; the first private chat that sends it becomes the owner's chat (`chat_id`).
  - `send <text> [--photo f]...`: photos first, then text split under 4096 characters at line breaks. Only to the paired chat.
  - `listen`: long-polls `getUpdates`; text from the paired chat goes to S0 via the CLI `send "S0 Orchestrator" --send-id tg-<update_id> --text "[Telegram] …"`; other chats are dropped. Offset saved after each batch; errors back off 1 s → 60 s.
- S0's soul and `daily-run-sheet` skill: every owner message goes out with `telegram.mjs send`; `[Telegram]` messages are answered there.
- `listen` runs at logon from a Windows scheduled task (hidden window).

## Impact map
- S0 soul + skill (how it talks), the CLI `send` (inbound path), `Social/telegram.json` (token, chat id, offset).
- Could break: owner messages lost (offset moves only after the batch was forwarded; `--send-id` makes a re-forward safe), a stranger reaching S0 (chat id filter + pairing code).

## Edge cases and security
- Token is a secret: never in git, a soul, a skill or chat. File is the owner's only.
- Anyone who finds the bot can message it: dropped unless their chat id is the paired one.
- Owner's Telegram account is trusted like the app: an `APPROVE` from it approves posts.
- Photos/voice from the owner: answered "text only for now".
- App closed or laptop asleep: messages wait in Telegram (24 h) and are forwarded on the next poll.
- Bot blocked by the owner / bad token: `send` fails with Telegram's reason; S0 falls back to the app chat.

## Acceptance criteria
- Tests (`social/telegram.test.mjs`): paired-chat filter, offset past ignored updates, chunking without loss, refuse before setup/pairing, photos before text to the paired chat only, missing photo sends nothing, Telegram errors surfaced.
- Live: owner sends "hi" → S0 answers in Telegram; `APPROVE <hash>` from Telegram approves the sheet; a second Telegram account's message is ignored.
