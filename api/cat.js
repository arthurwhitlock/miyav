// GET /api/cat?seed=mochi&size=256&format=png&v=1   Stores nothing, logs nothing.
import { cat, LATEST, OPTIONS } from "../src/index.js";

const YEAR = 31536000;
const HEADERS = { "Access-Control-Allow-Origin": "*", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" };
const problem = (error) => Response.json({ error }, { status: 400, headers: { ...HEADERS, "Cache-Control": "no-store" } });

function whole(q, name, lo, hi, fallback) {
  const text = q.get(name);
  if (text === null) return fallback;
  if (!/^\d{1,4}$/.test(text) || +text < lo || +text > hi) throw new RangeError(`${name} must be a whole number from ${lo} to ${hi}`);
  return +text;
}

export async function GET(request) {
  const q = new URL(request.url).searchParams, format = q.get("format") ?? "svg", seed = q.get("seed");
  if (format !== "svg" && format !== "png") return problem("format must be svg or png");
  if (seed !== null && (!seed.trim() || seed.length > 100)) return problem("seed must be 1 to 100 characters");

  let svg;
  try {
    const shape = q.get("shape") ?? "square";
    if (shape !== "square" && shape !== "card") throw new RangeError("shape must be square or card");
    const parts = Object.fromEntries(Object.keys(OPTIONS).filter((k) => q.has(k)).map((k) => [k, q.get(k)]));
    svg = cat(seed ?? crypto.randomUUID(), { ...parts, shape, version: q.get("v") ?? LATEST, size: whole(q, "size", 16, 1200, shape === "card" ? 1200 : 256), radius: whole(q, "radius", 0, 50, 0) });
  } catch (e) {
    if (e instanceof RangeError) return problem(e.message);
    throw e;
  }

  // A pinned version can never change, so it may be kept for a year. Without a seed every call is a new cat.
  const cache = seed === null ? "no-store" : q.has("v") ? `public, max-age=${YEAR}, s-maxage=${YEAR}, immutable` : "public, max-age=3600, s-maxage=86400";
  const headers = { ...HEADERS, "Cache-Control": cache };
  if (format === "svg") return new Response(svg, { headers: { ...headers, "Content-Type": "image/svg+xml; charset=utf-8" } });
  const { Resvg } = await import("@resvg/resvg-js");
  return new Response(new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng(), { headers: { ...headers, "Content-Type": "image/png" } });
}
