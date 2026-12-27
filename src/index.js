// Cat avatars from a line of text. No dependencies, no state, nothing is stored or sent.
import { draw as drawV1 } from "./v1/draw.js";
import { OPTIONS as OPTIONS_V1, pickTraits as pickV1 } from "./v1/traits.js";

/** Published drawings never change. A new look becomes a new version beside the old one. */
const VERSIONS = { 1: { options: OPTIONS_V1, pick: pickV1, draw: drawV1 } };
export const LATEST = 1;
export const OPTIONS = OPTIONS_V1;

const HEX = /^#?([0-9a-f]{6})$/i;
function clean(options, given) {
  const out = {};
  for (const [name, allowed] of Object.entries(options)) {
    const v = given[name];
    if (v === undefined || v === null || v === "") continue;
    if (allowed.includes(v)) out[name] = v;
    else if (name === "background" && HEX.test(v)) out[name] = `#${HEX.exec(v)[1].toLowerCase()}`;
    else throw new RangeError(`Unknown ${name}: use one of ${allowed.join(", ")}`);
  }
  return out;
}
function version(v = LATEST) {
  if (!Object.hasOwn(VERSIONS, v)) throw new RangeError(`Unknown version: use one of ${Object.keys(VERSIONS).join(", ")}`);
  return VERSIONS[v];
}

/** The parts of a cat, by name: { head: "round", ears: "tall", ... } */
export function traits(seed, { version: v, ...given } = {}) {
  const V = version(v);
  return V.pick(String(seed), clean(V.options, given));
}

/** The cat as SVG text. The same seed, parts and version always give the same text. */
export function cat(seed, { version: v, size, radius, title, shape, ...given } = {}) {
  const V = version(v), s = String(seed);
  return V.draw(s, V.pick(s, clean(V.options, given)), { size, radius, shape, title: title && String(title).replace(/[<>&"]/g, "") });
}
