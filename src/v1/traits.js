// What a cat can look like, and how often. Change nothing here once version 1 is public: people keep their cats.
import { stream } from "../random.js";
import { BACKGROUNDS, COATS, EYES, NOSES, isDark } from "./colors.js";

export const OPTIONS = {
  head: ["fluffy", "round", "wide", "wedge", "square"],
  ears: ["tall", "round", "wide", "small", "folded", "lynx"],
  fluff: ["short", "medium", "long"],
  tuft: ["none", "small", "wild"],
  pattern: ["solid", "tabby", "calico", "tortie", "tuxedo", "points", "patches", "split"],
  coat: Object.keys(COATS),
  white: ["none", "chin", "muzzle", "blaze"],
  eyes: ["round", "big", "almond", "sleepy", "grumpy", "soft", "happy", "closed", "wink"],
  eyeColor: [...Object.keys(EYES), "odd"],
  look: ["center", "left", "right", "up", "down"],
  pupils: ["wide", "medium", "slim"],
  nose: ["triangle", "heart", "button", "broad"],
  noseColor: Object.keys(NOSES),
  mouth: ["smile", "pout", "open", "chat", "tongue", "fangs", "smirk"],
  whiskers: ["long", "short", "curly", "droopy"],
  background: [...Object.keys(BACKGROUNDS), "none"],
};

/** Lila, the real cat behind all the others. Her markings are drawn by hand in lila.js. */
export const LILA = {
  head: "fluffy", ears: "tall", fluff: "long", tuft: "none", pattern: "lila", coat: "orange", white: "blaze", eyes: "round", eyeColor: "green",
  look: "center", pupils: "wide", nose: "triangle", noseColor: "pink", mouth: "smile", whiskers: "long", background: "lavender",
};

const COATS_FOR = {
  solid: { black: 5, gray: 4, white: 4, cream: 3, orange: 3, chocolate: 2, lilac: 2, cinnamon: 2 },
  tabby: { orange: 6, brown: 6, silver: 5, gray: 4, cream: 3, cinnamon: 2 },
  calico: { orange: 6, cream: 2, cinnamon: 1 },
  tortie: { black: 4, chocolate: 1, gray: 1 },
  tuxedo: { black: 6, gray: 3, chocolate: 2 },
  points: { cream: 5, white: 2 },
  patches: { black: 4, orange: 4, gray: 3, brown: 2, chocolate: 1, cream: 1 },
  split: { black: 3, gray: 1, chocolate: 1 },
};
const EYES_FOR = {
  black: { gold: 5, green: 4, amber: 3, copper: 3, mint: 2 },
  chocolate: { gold: 3, green: 3, amber: 2, mint: 2 },
  white: { blue: 5, aqua: 2, gold: 2, green: 2, odd: 3 },
  gray: { copper: 3, gold: 4, green: 3, amber: 3, mint: 1 },
  silver: { green: 4, mint: 3, aqua: 2, blue: 1, gold: 1 },
};
const ANY_EYES = { green: 4, gold: 3, amber: 2, hazel: 3, mint: 2, aqua: 1, blue: 1, odd: 0.4 };
const NOSES_FOR = {
  black: { black: 6, mauve: 1 }, chocolate: { brown: 3, black: 1 }, gray: { mauve: 4, black: 1 }, silver: { coral: 3, pink: 1 },
  brown: { coral: 4, brown: 1 }, cinnamon: { coral: 2, brown: 1, pink: 1 }, lilac: { mauve: 2, pink: 2 },
};
const OPEN_EYES = { round: 6, big: 4, almond: 4, sleepy: 2, grumpy: 2, soft: 3 };
const SHUT_EYES = { happy: 3, closed: 1.2, wink: 2 };
const LIGHT_BACK = ["lavender", "sky", "lagoon", "sage", "butter", "peach", "rose", "sand"];
const BACK_FOR = { // backgrounds that swallow the fur are left out
  white: ["lavender", "sky", "lagoon", "sage", "rose", "peach", "plum", "navy", "pine", "clay"],
  cream: ["lavender", "sky", "lagoon", "sage", "rose", "plum", "navy", "pine", "clay"],
  silver: ["butter", "peach", "rose", "lagoon", "plum", "navy", "pine", "clay"],
  lilac: ["butter", "sage", "lagoon", "sky", "plum", "navy", "pine"],
  orange: ["lavender", "sky", "lagoon", "sage", "butter", "plum", "navy", "pine"],
  cinnamon: ["lavender", "sky", "lagoon", "sage", "butter", "navy", "pine"],
  brown: ["lavender", "sky", "lagoon", "sage", "butter", "peach", "rose"],
  gray: ["butter", "peach", "rose", "sand", "sage", "lavender"],
};

/** Picks every part of the cat. `given` holds the parts that were chosen by hand. */
export function pickTraits(seed, given = {}) {
  if (seed.trim().toLowerCase() === "lila") return { ...LILA, ...given };
  const t = {};
  const choose = (name, weights) => (t[name] = given[name] ?? stream(seed, name).pick(weights));
  choose("pattern", { tabby: 26, solid: 17, calico: 14, tuxedo: 12, patches: 12, points: 9, tortie: 7, split: 3 });
  choose("coat", COATS_FOR[t.pattern] ?? COATS_FOR.solid);
  choose("white", t.pattern === "tuxedo" ? { muzzle: 2, blaze: 3 } : ["calico", "patches"].includes(t.pattern) ? { blaze: 1 } : ["solid", "tabby"].includes(t.pattern) && t.coat !== "white" ? { none: 6, chin: 2, muzzle: 2, blaze: 2 } : { none: 1 });
  choose("head", { fluffy: 3, round: 3, wide: 2, wedge: 2, square: 2 });
  choose("ears", { tall: 5, round: 3, wide: 2, small: 2, folded: 1.2, lynx: 1.5 });
  choose("fluff", t.head === "wedge" ? { short: 4, medium: 2 } : { short: 2, medium: 4, long: 4 });
  choose("tuft", { none: 5, small: 3, wild: 1.5 });
  choose("eyes", stream(seed, "awake").chance(0.86) ? OPEN_EYES : SHUT_EYES);
  choose("eyeColor", t.pattern === "points" ? { blue: 8, aqua: 2 } : EYES_FOR[t.coat] ?? ANY_EYES);
  choose("look", { center: 7, left: 2, right: 2, up: 1.5, down: 1 });
  choose("pupils", { wide: 5, medium: 3, slim: 1 });
  choose("nose", { triangle: 4, heart: 3, button: 2, broad: 2 });
  const pinkNose = ["calico", "patches"].includes(t.pattern) || t.white === "muzzle" || t.white === "blaze";
  choose("noseColor", t.pattern === "points" ? { brown: 2, black: 1 } : pinkNose ? { pink: 5, coral: 2, black: isDark(t.coat) ? 2 : 0 } : NOSES_FOR[t.coat] ?? { pink: 4, coral: 2 });
  choose("mouth", t.eyes in SHUT_EYES ? { smile: 3, open: 4, tongue: 2, fangs: 1 } : t.eyes === "grumpy" ? { pout: 4, smile: 1, fangs: 2, smirk: 2 } : { smile: 6, pout: 1.5, open: 2, chat: 1, tongue: 2, fangs: 1.2, smirk: 1.5 });
  choose("whiskers", { long: 5, short: 2, curly: 2, droopy: 2 });
  const names = BACK_FOR[["calico", "patches"].includes(t.pattern) ? "white" : t.coat] ?? LIGHT_BACK;
  choose("background", Object.fromEntries(names.map((n) => [n, LIGHT_BACK.includes(n) ? 2 : 1])));
  return t;
}
