// Puts one cat together.
import { ellipse, fill, group, path, stroke } from "../geometry.js";
import { hash, stream } from "../random.js";
import { BACKGROUNDS, COATS, EYES, NOSES } from "./colors.js";
import { PATTERNS } from "./fur.js";
import { LILA_HEAD, lilaFace } from "./lila.js";
import { chest, ear, eye, headShape, mouth, nose, topTuft, whiskers } from "./parts.js";

export const VIEW = [-394, -424, 788, 788];
const CARD = [-750.5, -424, 1501, 788]; // the same cat on a wide card, for link previews

export function draw(seed, t, { size, radius = 0, title, shape = "square" } = {}) {
  const r = (part) => stream(seed, `draw ${part}`), isLila = t.pattern === "lila";
  const id = `c${hash(JSON.stringify([seed, t])).toString(36)}-`; // different cats never share an id
  const fur = isLila ? lilaFace() : PATTERNS[t.pattern](t, r("fur"));
  const head = headShape(t, r("head"), isLila ? LILA_HEAD : undefined);
  const jitter = r("face"), tilt = isLila ? 0 : jitter.range(-5, 6), lean = isLila ? 0 : jitter.range(-2, 2);

  // colours that depend on what lies behind them
  const DARK = "#35292D", light = "#E6D5D3";
  const iris = t.eyeColor === "odd" ? [EYES.blue, r("odd").chance(0.5) ? EYES.gold : EYES.green] : [EYES[t.eyeColor], EYES[t.eyeColor]];
  if (t.eyeColor === "odd" && r("odd side").chance(0.5)) iris.reverse();
  const eyeColors = (i) => ({ ink: fur.dark[i] ? light : DARK, rim: fur.dark[i] ? "#1C1517" : DARK, iris: `url(#${id}iris${i})` });
  const mouthInk = fur.darkMuzzle ? "#D9B0AE" : fur.muzzle === COATS.white || isLila ? "#8A5C61" : "#74474B";
  const grad = (i, [a, b, c]) => `<radialGradient id="${id}iris${i}" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const defs = grad(0, iris[0]) + grad(1, iris[1]) +
    `<linearGradient id="${id}ear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8CFBB"/><stop offset="1" stop-color="#E9A88F"/></linearGradient><clipPath id="${id}head"><path d="${head.d}"/></clipPath>`;

  const body = chest(t, { base: fur.chest.base, deep: fur.chest.deep, line: fur.chest.line, shade: fur.chest === COATS.white ? 1 : 0.5 }, r("chest"));
  const ears = ["left", "right"].map((s, i) => ear(s, t, { ...fur[s], line: fur.line, tip: fur.tip, inner: `url(#${id}ear)` }, tilt + (i ? lean : -lean), r(`ear ${s}`), head.ear));
  const m = fur.muzzle, gap = head.eyes + (isLila ? 0 : jitter.range(-4, 4)), up = isLila ? 2 : 2 + jitter.range(-5, 6);
  const puff = "M0 96C-26 86 -86 92 -98 124C-104 156 -62 170 -30 162C-14 158 -5 150 0 142C5 150 14 158 30 162C62 170 104 156 98 124C86 92 26 86 0 96Z";
  const jowl = "M-98 124C-104 162 -62 178 -30 170C-14 166 -5 160 0 152C5 160 14 166 30 170C62 178 104 162 98 124C100 156 60 166 30 160C14 156 5 150 0 142C-5 150 -14 156 -30 160C-60 166 -100 156 -98 124Z";
  const dots = [-1, 1].flatMap((s) => [[54, 118], [68, 130], [52, 134]].map(([x, y]) => fill(path([ellipse(x * s, y, 2.8, 2.8)]), fur.darkMuzzle ? m.light : m.deep))).join("");

  const cat =
    body.body + `<clipPath id="${id}chest"><path d="${body.d}"/></clipPath>` + group(body.marks, { "clip-path": `url(#${id}chest)` }) +
    ears.map((e) => e.behind).join("") + topTuft(t, { base: fur.top.base, line: fur.line }, r("tuft")) +
    group(fur.face, { "clip-path": `url(#${id}head)` }) + stroke(head.line, fur.line, 4) + ears.map((e) => e.front).join("") +
    eye("left", t, eyeColors(0), -gap, up, id) + eye("right", t, eyeColors(1), gap, up, id) +
    fill(jowl, m.deep, { opacity: fur.darkMuzzle ? 0.8 : 1 }) + (fur.halfMuzzle ? "" : fill(puff, m.base)) + dots + nose(t, NOSES[t.noseColor]) + mouth(t, mouthInk) + whiskers(t, r("whiskers"));

  const view = shape === "card" ? CARD : VIEW, [x, y, w, h] = view, back = BACKGROUNDS[t.background] ?? (/^#/.test(t.background) ? t.background : null);
  const rx = (Math.max(0, Math.min(50, radius)) / 100) * w, corner = rx ? ` rx="${rx}"` : "";
  const frame = rx ? `<clipPath id="${id}frame"><rect x="${x}" y="${y}" width="${w}" height="${h}"${corner}/></clipPath>` : "";
  const box = size ? ` width="${size}" height="${Math.round((size * h) / w)}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}"${box} role="img" aria-label="${title ?? "Cat avatar"}"><defs>${defs}${frame}</defs>` +
    `<g${rx ? ` clip-path="url(#${id}frame)"` : ""}>${back ? `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" fill="${back}"/>` : ""}${cat}</g></svg>`;
}
