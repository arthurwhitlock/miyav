// Puts the site and the generator side by side in public/. Nothing is bundled or minified.
import { cp, rm } from "node:fs/promises";
const at = (p) => new URL(`../${p}`, import.meta.url);
await rm(at("public"), { recursive: true, force: true });
await cp(at("site"), at("public"), { recursive: true });
await cp(at("src"), at("public/generator"), { recursive: true });
