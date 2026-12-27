import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { Resvg } from "@resvg/resvg-js";
import { cat, OPTIONS, traits } from "../src/index.js";

const seeds = Array.from({ length: 1500 }, (_, i) => `test ${i}`);

test("the same seed always gives the same cat", () => {
  for (const s of seeds.slice(0, 200)) assert.equal(cat(s), cat(s));
  assert.equal(new Set(seeds.map((s) => cat(s))).size, seeds.length, "and different seeds different ones");
});

test("version 1 is frozen: these pictures must never change", () => {
  const all = seeds.slice(0, 300).map((s) => cat(s, { version: 1 })).join("") + cat("lila", { version: 1 });
  assert.equal(createHash("sha256").update(all).digest("hex"), "4122452f6ffff4160bf95dad6f606aa4bb08ef0beece124408a60f231d251337");
});

test("no broken numbers or colours in the drawing", () => {
  for (const s of seeds) assert.doesNotMatch(cat(s), /NaN|undefined|null|Infinity|\[object/);
});

test("every option of every part can be drawn", () => {
  for (const [part, options] of Object.entries(OPTIONS)) for (const o of options) for (const s of ["a", "b", "lila"]) {
    const svg = cat(s, { [part]: o });
    assert.equal(traits(s, { [part]: o })[part], o);
    assert.doesNotMatch(svg, /NaN|undefined/);
    new Resvg(svg); // throws when the SVG can't be read
  }
});

test("choosing one part leaves the others alone", () => {
  for (const s of seeds.slice(0, 100)) assert.deepEqual({ ...traits(s, { ears: "folded" }), ears: "" }, { ...traits(s), ears: "" });
});

test("ids are unique inside a cat, point to something, and don't clash between cats", () => {
  const seen = new Set();
  for (const s of seeds.slice(0, 400)) {
    const svg = cat(s, { radius: 50 }), ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), ref);
    for (const id of ids) { assert.ok(!seen.has(id), id); seen.add(id); }
  }
  const same = cat("x").match(/ id="([^"]+)"/)[1];
  assert.notEqual(same, cat("x", { mouth: "tongue", ears: "folded" }).match(/ id="([^"]+)"/)[1], "one cat with other parts");
});

test("nothing from outside gets into the SVG", () => {
  assert.throws(() => cat("a", { ears: '"/><script>' }), RangeError);
  assert.throws(() => cat("a", { background: "url(x)" }), RangeError);
  assert.throws(() => cat("a", { version: "toString" }), RangeError);
  assert.doesNotMatch(cat("<script>alert(1)</script>", { title: '"><script>' }), /<script/);
});

test("lila is Lila, however it is written", () => assert.equal(traits(" LILA ").pattern, "lila"));
