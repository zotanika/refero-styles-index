// match.js — dependency-free brand matcher for refero-style-matcher.
// Usage:
//   import { match, tokenize } from "./match.js";
//   import index from "./refero-styles-index.json" with { type: "json" };
//   match("warm editorial AI startup", index, 3);

const STOP = new Set([
  "a","an","the","and","or","but","for","of","with","without","in","on","at",
  "to","from","by","is","are","be","like","feel","feels","look","looking","want",
  "need","make","build","create","design","style","vibe","aesthetic","page","app","ui"
]);

const SYNONYMS = {
  premium: "luxury",
  rich: "luxury",
  upscale: "luxury",
  fintech: "financial",
  finance: "financial",
  bank: "financial",
  banking: "financial",
  ml: "ai",
  llm: "ai",
  startup: "saas",
  enterprise: "corporate",
  night: "dark",
  midnight: "dark",
  day: "light",
  daylight: "light",
  bright: "light",
  pastel: "muted",
  soft: "muted",
  bold: "vibrant",
  clean: "minimal",
  spare: "minimal",
  busy: "dense",
  cozy: "warm",
  icy: "cool",
  cold: "cool",
  classy: "editorial",
  newspaper: "editorial",
  magazine: "editorial",
  ledger: "financial",
  console: "terminal",
  command: "terminal"
};

const COLOR_CUES = new Set([
  "warm","cool","muted","saturated","monochrome","grayscale","colorful",
  "neon","pastel","vivid","amber","cyan","magenta","violet","indigo",
  "emerald","crimson","ivory","eggshell","cream","obsidian","stone","gravel"
]);
const TYPE_CUES  = new Set(["serif","sans","mono","editorial","display","grotesque","grotesk"]);
const THEME_CUES = new Set(["dark","light"]);

export function tokenize(query) {
  const raw = (query || "").toLowerCase().split(/[^a-z0-9-]+/).filter(Boolean);
  const out = [];
  for (const w of raw) {
    if (STOP.has(w)) continue;
    out.push(SYNONYMS[w] || w);
  }
  return [...new Set(out)];
}

function detectTheme(tokens) {
  for (const t of tokens) if (THEME_CUES.has(t)) return t;
  return null;
}

export function score(brand, tokens, queryTheme) {
  let s = 0;

  if (queryTheme && brand.theme === queryTheme) s += 3;

  const moods = new Set((brand.moodKeywords || []).map(m => m.toLowerCase()));
  for (const t of tokens) {
    if (moods.has(t)) s += 2;
  }

  for (const t of tokens) {
    if (COLOR_CUES.has(t) && moods.has(t)) s += 1;
    if (TYPE_CUES.has(t)) {
      const fonts = (brand.fonts || []).join(" ").toLowerCase();
      if (fonts.includes(t)) s += 1;
      if (moods.has(t)) s += 1;
    }
  }

  const hay = ((brand.name || "") + " " + (brand.tagline || brand.description || "")).toLowerCase();
  for (const t of tokens) {
    if (t.length >= 3 && hay.includes(t)) s += 1;
  }

  return s;
}

export function match(query, index, topN = 3) {
  const brands = Array.isArray(index) ? index : (index && index.brands) || [];
  const tokens = tokenize(query);
  const queryTheme = detectTheme(tokens);

  const scored = brands.map(b => ({
    ...b,
    score: score(b, tokens, queryTheme)
  }));

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    // tie-break: more "similar" overlap with other top candidates
    const topNames = new Set(scored.slice(0, 5).map(x => x.name));
    const aOverlap = (a.similar || []).filter(s => topNames.has(s)).length;
    const bOverlap = (b.similar || []).filter(s => topNames.has(s)).length;
    return bOverlap - aOverlap;
  });

  return scored.slice(0, topN);
}

// CLI: `node match.js "your query here"`
if (typeof process !== "undefined" && process.argv && process.argv[1] && process.argv[1].endsWith("match.js")) {
  const query = process.argv.slice(2).join(" ");
  if (!query) {
    console.error("usage: node match.js \"your style brief\"");
    process.exit(1);
  }
  import("node:fs/promises").then(async (fs) => {
    const json = JSON.parse(await fs.readFile(new URL("./refero-styles-index.json", import.meta.url), "utf8"));
    const top = match(query, json, 5);
    for (const b of top) {
      console.log(`${String(b.score).padStart(2)}  ${b.name.padEnd(28)}  ${b.url}`);
    }
  });
}
