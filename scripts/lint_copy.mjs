/* Reads the finished pages and checks the words against the house rules. Run after npm run build. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = ".next/server/app";
if (!existsSync(ROOT)) {
  console.error("Run npm run build first.");
  process.exit(1);
}

const BANNED = [
  "strong buy", "target price", "stock tip", "guaranteed", "beat the market", "never miss", "alpha", "hit rate",
  "executes trades", "autonomous trading", "millisecond", "no human in the loop", "revolutionary", "game changing",
  "cutting edge", "world class", "unparalleled", "seamless", "next generation", "disrupt", "bloomberg", "coming soon",
  "under development", "in progress", "planned", "beta", "mvp", "we hope to", "trusted by",
];
/** Not allowed on our own pages. Articles may describe a central bank buying bonds, and the legal pages use them to say no. */
const ADVICE = ["buy", "sell", "avoid", "recommendation"];

const files = readdirSync(ROOT, { recursive: true }).map(String).filter((f) => f.endsWith(".html"));
const decode = (s) =>
  s.replace(/&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
let faults = 0;

for (const file of files) {
  if (file.includes("_global-error")) continue; // Next.js writes this one itself
  const html = readFileSync(path.join(ROOT, file), "utf8");
  const words = [];
  for (const m of html.matchAll(/<meta (?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description)" content="([^"]*)"/g)) words.push(m[1]);
  for (const m of html.matchAll(/ (?:alt|title|placeholder|aria-label)="([^"]*)"/g)) words.push(m[1]);
  const body = html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, " ");
  words.push(...body.replace(/<!--[\s\S]*?-->/g, "").split(/<[^>]+>/));
  // whole sentences, for phrases that run across tags
  words.push(body.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));

  const own = !/research[\\/]|disclaimer|privacy/.test(file);
  const list = own ? [...BANNED, ...ADVICE] : BANNED;
  const found = new Set();
  words.forEach((raw, i) => {
    const text = decode(raw).trim();
    const whole = i === words.length - 1;
    const dash = !whole && text.match(/.{0,25}[-\u2010-\u2015\u2212].{0,25}/);
    if (dash) found.add(`dash: ${dash[0]}`);
    for (const w of list) if (new RegExp(`\\b${w}\\b`, "i").test(text)) found.add(`word: ${w}`);
  });
  if ((html.match(/<h1[ >]/g) ?? []).length !== 1) found.add("needs exactly one h1");
  for (const f of found) console.error(`${file}  ${f}`);
  faults += found.size;
}

console.log(`${files.length} pages read, ${faults} faults.`);
process.exit(faults ? 1 : 0);
