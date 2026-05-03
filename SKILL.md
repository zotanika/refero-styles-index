---
name: refero-style-matcher
description: Map a natural-language design brief (e.g. "warm editorial AI startup", "neon dark fintech terminal") to the closest brand reference from Refero Styles, then load the matching DESIGN.md from the live source for use as a design / code-generation reference.
version: 0.1.0
---

# Refero Style Matcher

A lightweight skill that turns a fuzzy design brief into a concrete, well-specified style reference by matching against 30 curated brand templates indexed from [Refero Styles](https://styles.refero.design).

## When to use this skill

Invoke this skill whenever the user describes a desired UI/visual style in natural language and would benefit from a real-world brand reference (color tokens, typography, spacing, component recipes). Typical triggers:

- "Make this landing page feel like a quiet luxury brand."
- "I want a dark command-center vibe for our analytics dashboard."
- "Build a playful, illustrated marketing page for kids."
- "Give me a clean SaaS aesthetic with a serif display font."

Do **not** invoke for purely functional questions (no visual styling), brand-cloning at the asset level (logos, product screenshots), or when the user has already named a specific brand they want to copy verbatim.

## Inputs

- `query` *(string, required)* — natural-language style description.
- `topN` *(number, optional, default 3)* — how many candidate brands to return.

## Outputs

An ordered list of matches:

```json
[
  {
    "name": "ElevenLabs",
    "score": 9,
    "url": "https://styles.refero.design/style/031056ff-7af1-46db-8daa-115f731c5d26",
    "theme": "light",
    "moodKeywords": ["warm","light","serif","ai","blueprint","eggshell"],
    "primaryColors": ["#fdfcfc","#f5f3f1","#e5e5e5"],
    "fonts": ["Waldenburg","Inter","Geist Mono"]
  }
]
```

After picking the top match, fetch its `url` to load the full DESIGN.md (color tokens, typography, components, do/don'ts, CSS / Tailwind starter) and pass that markdown into the downstream design or code-generation step.

## Files

- `SKILL.md` — this file. Entry point.
- `refero-styles-index.json` — machine-readable metadata for 30 brands.
- `refero-styles-index.md` — human-readable companion.
- `match.js` — dependency-free matcher (Node 18+ or modern browser).

## Matching algorithm

1. **Tokenize** the query: lowercase, split on non-alphanumerics, drop stop words.
2. **Expand synonyms** (small built-in map): `premium ⇄ luxury`, `fintech ⇄ financial`, `ml ⇄ ai`, `night ⇄ dark`, `day ⇄ light`, etc.
3. **Detect explicit signals**:
   - Theme cue (*dark / light / night / day*) → matches `brand.theme`.
   - Color cues (*warm, cool, neon, amber, cyan, magenta, muted, monochrome…*) → matched against `brand.moodKeywords` and color hex hue families.
   - Type cues (*serif, sans, mono, editorial, display*) → matched against `brand.fonts` and `brand.moodKeywords`.
   - Mood cues (*playful, minimal, technical, luxury, organic, industrial, cinematic…*) → `brand.moodKeywords`.
4. **Score** each brand:
   - +3 for exact `theme` match.
   - +2 per overlapping `moodKeywords` token.
   - +1 per overlapping color/type cue.
   - +1 per query word found (substring) in the brand name or tagline.
5. **Rank** by score; break ties by counting overlap with each candidate's `similar[]` list (so coherent neighborhoods bubble up).
6. **Return** the top `topN` matches.

## Reference loading

After picking the top match:

1. `fetch(brand.url)` and surface the rendered DESIGN.md tab content, **or**
2. instruct the user to open `brand.url` and copy the DESIGN.md into the conversation.

The Refero site is the source of truth; this skill never bundles full DESIGN.md text.

## Example invocations

```js
import { match } from "./match.js";
import index from "./refero-styles-index.json" with { type: "json" };

match("minimal warm AI product, light off-white, light-weight serif", index, 3);
// → [{ name: "ElevenLabs", score: 9, url: "https://…" }, …]
```

```js
match("dark command-center fintech dashboard with restrained color", index, 3);
// → [{ name: "Linear" }, { name: "Mercury" }, { name: "Raycast" }]
```

```js
match("playful colorful illustrated consumer app", index, 3);
// → [{ name: "Duolingo" }, { name: "Family" }, …]
```

## Notes for the agent

- Always link the user to the matched brand's `url` so they can verify the live DESIGN.md.
- If the top score is low (`< 3`), say so and ask the user to refine the brief instead of forcing a match.
- The index is metadata-only by design (URLs, hex codes, font names, mood tags). Full design specifications live on Refero.
