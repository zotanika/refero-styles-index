# refero-style-matcher

Map natural-language design briefs (e.g. *"warm editorial AI startup"*, *"neon dark fintech terminal"*) to the closest brand reference from [Refero Styles](https://styles.refero.design), then fetch the live DESIGN.md as a design / code-generation reference.

This is a tiny, dependency-free skill: a JSON index + a 60-line matcher + a SKILL.md describing how an LLM should use it.

## What's inside

| File | Purpose |
| --- | --- |
| `SKILL.md` | Skill description for LLM agents (Anthropic Skills format). |
| `refero-styles-index.json` | Metadata index of 30 brand templates: `name, url, theme, moodKeywords, primaryColors, fonts, similar`. |
| `refero-styles-index.md` | Human-readable companion to the JSON. |
| `match.js` | Dependency-free matcher (Node 18+ or modern browser). |

The index contains only factual metadata (URLs, hex codes, font names, mood tags) and links back to Refero for the full DESIGN.md. Full Refero descriptions are **not** bundled.

## Quick start

```js
import { match } from "./match.js";
import index from "./refero-styles-index.json" with { type: "json" };

const top = match("minimal warm AI product, light off-white, light-weight serif", index, 3);
console.log(top);
// [
//   { name: "ElevenLabs", score: 9, url: "https://styles.refero.design/style/...", theme: "light", ... },
//   { name: "Anthropic",  score: 6, url: "..." },
//   { name: "Cursor",     score: 5, url: "..." }
// ]

// Then fetch the live DESIGN.md from top[0].url and use it as a style reference.
```

## Using as a Claude / LLM skill

Drop the folder into your skills directory. Claude (or any agent that reads SKILL.md) will:

1. Detect a design-style brief in the user's message.
2. Load `refero-styles-index.json` and call the matcher.
3. Fetch the top match's `url` to read the live DESIGN.md tokens.
4. Use those tokens to generate code or design recommendations.

## Updating the index

The index is a snapshot of the Refero "Trending" top 30 at the time of generation. To refresh, re-scrape brand metadata (name, URL, theme, primary colors, fonts, mood tags) from each style page on `styles.refero.design` and rewrite `refero-styles-index.json`. The matcher does not need any code changes.

## License

MIT. The metadata index links back to and credits [Refero Styles](https://refero.design) as the curation source. Full DESIGN.md content is not redistributed.
