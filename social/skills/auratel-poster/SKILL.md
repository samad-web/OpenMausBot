---
name: auratel-poster
description: Make one new Auratel poster as an HTML page from the content pack's templates and design tokens, render it to PNG with render.mjs, and check it. Use whenever S0 asks for a poster.
---

# Auratel poster

Content pack: `C:\Users\mas20\Desktop\personal_projects\sellbird\build-docs\content-pack\` (work in this folder).

## Read first, every time
- `README.md` (design system, brand rule, poster rules, CTA) and `100-POSTER-CONCEPTS.md` (the five-zone anatomy, the restraint rule, templates and series).
- `src/poster.css` (tokens) and the existing poster closest to the ask (same series or template).

## Make it
1. Name: the next free `p<number>-<slug>-<1x1|4x5>` (look at `src/`). Never overwrite an existing file.
2. Copy the closest template's HTML to `src/<name>.html`; change only the content: hook, proof visual, turn line, offer card. Keep the shared `poster.css` / `poster.js` links and the size (`--w`/`--h` on `<html>`): 1080×1080 (1x1) or 1080×1350 (4x5).
3. Brand rules (from README): the gradient `#00B4F0 → #3B6BEE → #7B2FF7` is the only loud move, on one phrase, the data mark and the CTA; state colours only for meaning; Inter + JetBrains Mono only; at most 3 things for the eye (hook, one visual, the offer); hook in the top 40%, readable at thumbnail size; CTA "Book my call now →" + `auratel.sirahdigital.in/start`.
4. Truth: only claims the README and planner already make. Illustrative numbers are labelled "Illustrative"; sample data "Sample"; transcripts "Dramatised". No real customer names or logos.

## Render and check
1. In the content pack folder run `node render.mjs <name>` (writes `png/<name>.png`) and `node render.mjs <name> 2` (writes `png/<name>@2x.png`). Each prints `[interLoaded,fits]=…`: it must be `true,fits`. `false` or `OVERFLOW …px` → fix and render again.
2. Open the PNG and look at it: text readable, nothing cut off, one focal point.
3. Reply to S0 with the PNG paths (1x and @2x), the hook, and anything the owner should check (e.g. Tanglish lines need a native speaker). The owner approves it before it goes into the planner.
