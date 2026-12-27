// GET /c/<seed>?ears=round...   The site itself, with this cat in the link preview.
// Discord and others read only the HTML the server sends, and don't show SVG, so the picture is a PNG card.
import { readFile } from "node:fs/promises";
import { LATEST, traits, OPTIONS } from "../src/index.js";

const page = readFile(new URL("../site/index.html", import.meta.url), "utf8");
const decode = (s) => { try { return decodeURIComponent(s); } catch { return ""; } };
const escape = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET(request) {
  const url = new URL(request.url), path = /^\/c\/([^/]+)/.exec(url.pathname)?.[1];
  const seed = (url.searchParams.get("seed") ?? decode(path ?? "")).slice(0, 100).trim() || "lila";
  const q = new URLSearchParams({ seed });
  for (const k of Object.keys(OPTIONS)) if (url.searchParams.has(k)) q.set(k, url.searchParams.get(k));
  try { traits(seed, Object.fromEntries([...q].filter(([k]) => k !== "seed"))); } catch { for (const k of Object.keys(OPTIONS)) q.delete(k); }
  q.set("v", LATEST); q.set("format", "png"); q.set("shape", "card");
  const image = `${url.origin}/api/cat?${q}`, name = escape(seed.replace(/-\d+$/, ""));
  const tags = `<meta property="og:title" content="${name}">
<meta property="og:description" content="Type a name, get a cat. Same name, same cat.">
<meta property="og:type" content="website">
<meta property="og:image" content="${escape(image)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A drawn cat called ${name}">
<meta name="twitter:card" content="summary_large_image">`;
  const html = (await page).replace(/<!-- preview -->[\s\S]*?<!-- \/preview -->/, () => tags);
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=86400" } });
}
