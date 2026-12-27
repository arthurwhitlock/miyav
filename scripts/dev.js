// npm run dev: the site and the API on http://localhost:3000, the way Vercel serves them.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, normalize } from "node:path";
import { GET as cat } from "../api/cat.js";
import { GET as share } from "../api/share.js";

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };
export const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`), shared = /^\/c\/([^/]+)$/.exec(url.pathname);
  if (shared) url.searchParams.set("seed", decodeURIComponent(shared[1]));
  const api = shared ? share : url.pathname === "/api/cat" ? cat : null;
  if (api) {
    const r = await api(new Request(url));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  const path = normalize(url.pathname === "/" ? "/index.html" : url.pathname), file = path.startsWith("/generator/") ? `../src/${path.slice(11)}` : `../site${path}`;
  try { const body = await readFile(new URL(file, import.meta.url)); res.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body); } catch { res.writeHead(404).end("Not found"); }
});
if (process.argv[1] === new URL(import.meta.url).pathname) server.listen(process.env.PORT ?? 3000, () => console.log("http://localhost:3000"));
