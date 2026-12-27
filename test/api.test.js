import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { cat } from "../src/index.js";
import { server } from "../scripts/dev.js";

let at;
before(() => new Promise((ok) => server.listen(0, () => { at = `http://localhost:${server.address().port}`; ok(); })));
after(() => server.close());
const get = (path) => fetch(at + path);
const pngSize = async (r) => { const b = Buffer.from(await r.arrayBuffer()); assert.equal(b.toString("latin1", 1, 4), "PNG"); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test("svg", async () => {
  const r = await get("/api/cat?seed=mochi&size=128&v=1");
  assert.equal(r.headers.get("content-type"), "image/svg+xml; charset=utf-8");
  assert.match(r.headers.get("cache-control"), /immutable/);
  assert.equal(r.headers.get("access-control-allow-origin"), "*");
  assert.equal(await r.text(), cat("mochi", { size: 128, radius: 0 }));
});
test("png, square and card", async () => {
  assert.deepEqual(await pngSize(await get("/api/cat?seed=mochi&format=png&size=512")), [512, 512]);
  assert.deepEqual(await pngSize(await get("/api/cat?seed=mochi&format=png&shape=card")), [1200, 630]);
});
test("without a version it is cached for a short time, without a seed not at all", async () => {
  assert.doesNotMatch((await get("/api/cat?seed=mochi")).headers.get("cache-control"), /immutable/);
  assert.equal((await get("/api/cat")).headers.get("cache-control"), "no-store");
});
test("wrong requests get a clear answer", async () => {
  for (const q of ["seed=", `seed=${"a".repeat(101)}`, "seed=a&size=9999", "seed=a&size=1e2", "seed=a&format=gif", "seed=a&ears=huge", "seed=a&v=9", "seed=a&radius=51"]) {
    const r = await get(`/api/cat?${q}`);
    assert.equal(r.status, 400, q);
    assert.ok((await r.json()).error);
  }
});
test("a shared link carries its own cat in the preview", async () => {
  const r = await get("/c/Captain%20Mochi?ears=folded&evil=%22%3E%3Cscript%3E"), html = await r.text();
  assert.match(html, /property="og:title" content="Captain Mochi"/);
  const image = html.match(/property="og:image" content="([^"]+)"/)[1].replace(/&#38;/g, "&");
  assert.match(image, /ears=folded/);
  assert.deepEqual(await pngSize(await fetch(image)), [1200, 630]);
  assert.match(html, /app\.js/);
  assert.match(image, /seed=Captain\+Mochi/);
  assert.doesNotMatch(await (await get("/c/%22%3E%3Cscript%3Ealert(1)")).text(), /<script>alert/);
});
