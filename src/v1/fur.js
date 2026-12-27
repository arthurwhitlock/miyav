// Fur patterns. A pattern paints the face (inside the head outline) and says which colour ears, chin, chest and eyes sit on.
import { cubics, curve, fill, group, lerp, lerpPoints, line, lock, mirror, path, ruler, sliver, soft } from "../geometry.js";
import { COATS } from "./colors.js";

/** which way hair lies at a point: down the forehead, outwards over the cheeks */
const flow = (x, y) => { const down = Math.max(0, Math.min(1, (y + 60) / 110)), dx = lerp(-0.12, 0.55, down) * Math.max(-1, Math.min(1, x / 60)), L = Math.hypot(dx, 1); return [dx / L, 1 / L]; };

/** Locks hanging from an edge, so that no patch ends in a hard line. */
export function fringe(S, n, reach, width, color, r, from = 0, to = 1) {
  const R = ruler(S);
  let o = "";
  for (let i = 0; i < n; i++) {
    const { p } = R.at(lerp(from, to, (i + 0.5 + r.range(-0.18, 0.18)) / n)), [fx, fy] = flow(...p), k = reach * r.range(0.72, 1.15);
    o += soft(lock([p[0] - fx * 26, p[1] - fy * 26], [p[0] + fx * k, p[1] + fy * k], width * r.range(0.85, 1.15), r.range(-4, 7) * Math.sign(p[0] || 1)), color, 3);
  }
  return o;
}
const side = (s, P) => (s < 0 ? P : P.map(([x, y]) => [-x, y]));

// The edge between a coloured face and white, for the left side; from the forehead down past the eye to the cheek.
const UNDER = [[4, -106], [-10, -78], [-30, -52], [-44, -16], [-50, 24], [-64, 56], [-110, 80], [-180, 86], [-240, 72], [-330, 56]]; // wraps under the eye
const ABOVE = [[4, -106], [-14, -78], [-34, -46], [-52, -14], [-92, 14], [-140, 24], [-190, 26], [-236, 24], [-280, 26], [-330, 30]]; // stops at the eye
const MUZZLE = [[0, 46], [-8, 47], [-18, 49], [-30, 53], [-44, 60], [-62, 72], [-108, 94], [-176, 104], [-236, 92], [-330, 72]];
const CHIN = [[0, 116], [-8, 116], [-18, 117], [-28, 120], [-38, 126], [-50, 136], [-80, 160], [-120, 186], [-170, 214], [-330, 240]];

/** colours one half of the face down to an edge */
function mask(s, edge, coat, r, { shift = 0, hang = true } = {}) {
  const P = side(s, edge).map(([x, y], i) => [x + shift * (1 - Math.min(1, i / 5)), y]), S = curve(P), out = 340 * s;
  const d = path([S, line(P[P.length - 1], [out, -270]), line([out, -270], [P[0][0], -270])]);
  return soft(d, coat.base, 4) + (hang ? fringe(S, 4, 52, 48, coat.base, r, 0.5, 0.98) : "");
}
/** hood over the crown on one side, with a softer second colour under it */
function crown(s, coat, r, { gap = 8, low = -140, out = -110, blend = coat.blend, reach = 48 } = {}) {
  const P = [[gap, -170], [gap + 30, low], [90, low + 2], [140, lerp(low, out, 0.45)], [190, out], [262, out + 50]].map(([x, y]) => [x * s, y]), S = curve(P);
  const d = path([S, line(P[5], [340 * s, -270]), line([340 * s, -270], [gap * s, -270])]);
  return fringe(S, 5, reach * 1.55, 30, blend, r, 0.12, 0.98) + soft(d, coat.base, 4) + fringe(S, 6, reach, 42, coat.base, r, 0.1, 1);
}
/** a stripe of colour that runs from the ear down the outer cheek */
function sideburn(s, coat, r, bottom = 70) {
  const P = [[150, -140], [186, -80], [206, -20], [226, 30], [262, bottom]].map(([x, y]) => [x * s, y]), S = curve(P);
  const d = path([S, line(P[4], [340 * s, bottom]), line([340 * s, bottom], [340 * s, -270]), line([340 * s, -270], [150 * s, -270])]);
  return fringe(S, 4, 66, 28, coat.blend, r, 0, 0.7) + soft(d, coat.base, 4) + fringe(S, 5, 46, 42, coat.base, r);
}
/** loose bundle of locks, used for the brindle of a tortoiseshell */
function splash(x, y, w, h, coat, r, n = 7) {
  let o = "";
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, px = x + u * w, py = y - h * 0.5 + Math.abs(u) * h * 0.5, [fx, fy] = flow(px, py + h * 0.4), k = h * r.range(0.75, 1.1) * (1 - Math.abs(u) * 0.6); o += soft(lock([px, py], [px + fx * k, py + fy * k], (w / n) * 2, r.range(-5, 5)), i % 3 === 1 ? coat.light : coat.base, 2); }
  return o;
}
const brows = (coat, r, sides = [-1, 1]) => sides.map((s) => [[62, -112, 38, -44, 34], [104, -116, 92, -58, 34], [146, -106, 142, -56, 28]].map(([a, b, c, d, w]) => fill(lock([a * s, b], [c * s, d + r.range(-6, 6)], w, 4 * s), coat.light)).join("")).join("");
/** two or three strokes on the outer cheek */
const cheekStripes = (coat, r, s, n = 3) => [[262, -50, 172, -30, 22], [286, -4, 176, 8, 26], [290, 44, 186, 54, 24], [262, 92, 184, 90, 20]].slice(0, n).map(([a, b, c, d, w]) => fill(lock([a * s, b], [(c + r.range(-10, 12)) * s, d], w * r.range(0.85, 1.15), 7 * s), coat)).join("");

/** the M on a tabby's forehead */
function forehead(color, r, bold) {
  const w = bold ? 1.35 : 1; let o = "";
  for (const s of [-1, 1]) {
    o += soft(lock([26 * s, -200], [20 * s, -92 + r.range(-8, 10)], 26 * w, 0), color, 2);
    o += soft(lock([70 * s, -200], [52 * s, -78 + r.range(-8, 8)], 28 * w, 3 * s), color, 2);
    o += soft(lock([122 * s, -186], [98 * s, -84 + r.range(-8, 6)], 28 * w, 4 * s), color, 2);
    if (bold || r.chance(0.6)) o += soft(lock([176 * s, -150], [150 * s, -74], 26 * w, 5 * s), color, 2);
  }
  return o + (r.chance(0.55) ? soft(lock([0, -200], [0, -120], 18 * w, 0), color, 2) : "");
}

const whiteEdge = { chin: CHIN, muzzle: MUZZLE };
/** White chin, muzzle or blaze below a coat of one colour. Returns the coloured halves. */
function coated(t, coat, r) {
  if (t.white === "none") return `<path d="M-400 -300H400V260H-400Z" fill="${coat.base}"/>`;
  const wide = r.range(0.75, 1.25), blaze = (P) => P.map(([x, y], i) => [i < 5 ? x * wide : x, y]);
  const E = t.white === "blaze" ? blaze(UNDER) : whiteEdge[t.white], shift = t.white === "blaze" ? r.range(-10, 12) : 0;
  return `<path d="M-400 -300H400V260H-400Z" fill="${W.base}"/>` + mask(-1, E, coat, r, { shift, hang: t.white !== "chin" }) + mask(1, E, coat, r, { shift, hang: t.white !== "chin" }) + (t.white === "blaze" ? fill("M-60 -270H60V-106H-60Z", coat.base) : "");
}

const W = COATS.white;
/** result: { face, left/right: ear colours, under: colour behind each eye, chin, chest } */
export const PATTERNS = {
  solid(t, r) {
    const c = COATS[t.coat], pale = t.coat === "white";
    const strands = [-1, 1].map((s) => [[60, -176, 50, -128], [112, -164, 98, -118], [160, -140, 144, -96]].map(([a, b, x, y]) => fill(sliver([a * s, b], [x * s, y + r.range(-8, 12)], 12, 3 * s), pale ? c.deep : c.light, { opacity: pale ? 0.9 : 0.55 })).join("")).join("");
    return plain(t, c, coated(t, c, r) + strands + group([-1, 1].map((s) => cheekStripes(pale ? c.deep : c.light, r, s, 2)).join(""), { opacity: pale ? 0.8 : 0.4 }));
  },
  tabby(t, r) {
    const c = COATS[t.coat], bold = r.chance(0.35);
    let f = coated(t, c, r) + brows(c, r);
    if (t.white === "none") f += fill("M0 60C-60 60 -128 84 -132 130C-136 190 -60 230 0 230C60 230 136 190 132 130C128 84 60 60 0 60Z", c.light, { opacity: 0.85 });
    f += forehead(c.deep, r, bold) + [-1, 1].map((s) => cheekStripes(c.deep, r, s, bold ? 4 : 3)).join("");
    return plain(t, c, f, c.deep);
  },
  tuxedo(t, r) {
    const c = COATS[t.coat], out = plain(t, c, coated(t, c, r));
    return { ...out, chest: W, line: W.line };
  },
  points(t, r) {
    const c = COATS[t.coat], m = r.chance(0.6) ? COATS.chocolate : r.chance(0.5) ? COATS.gray : COATS.cinnamon, top = r.range(-112, -70);
    const half = [[0, top], [-44, top + 4], [-104, -64], [-156, -34], [-166, 14], [-140, 62], [-118, 108], [-108, 158], [-66, 216], [0, 250]];
    // soft steps from the coat to the dark mask, and a few locks where it runs up the forehead
    const step = (k, color) => soft(path([-1, 1].map((s, i) => { const S = curve(side(s, half.map(([x, y]) => [x * k, 30 + (y - 30) * k]))); return i ? S.reverse().map((q) => [...q].reverse()) : S; })), color, 6);
    const up = (k, color, w) => [-1, 0, 1].map((i) => soft(lock([i * 34 * k, lerp(30, top, k) + 34], [i * 40 * k, lerp(30, top, k) - (i ? 12 : 30) * r.range(0.8, 1.2)], w, 3 * i), color, 3)).join("");
    const core = blendOf(m.base, m.light, 0.18), mid = blendOf(c.base, m.base, 0.62), pale = blendOf(c.base, m.base, 0.3);
    const face = fill("M-400 -300H400V260H-400Z", c.base) + step(1.2, pale) + up(1.2, pale, 52) + step(1.04, mid) + up(1.04, mid, 48) + step(0.88, core) + up(0.88, core, 40);
    const ears = { ...m, hair: c.base };
    return { face, left: ears, right: ears, tip: m.deep, dark: [m !== COATS.cinnamon, m !== COATS.cinnamon], muzzle: { ...m, base: core }, chest: c, line: c.line, darkMuzzle: m !== COATS.cinnamon, top: c };
  },
  calico(t, r) {
    const a = COATS[t.coat], b = r.chance(0.8) ? COATS.black : COATS.gray, s = r.chance(0.5) ? 1 : -1; // s: the darker side
    const blend = b === COATS.black ? "#96614A" : b.blend, wide = r.range(0.8, 1.35), E = (P) => P.map(([x, y], i) => [i < 5 ? x * wide : x, y]), shift = r.range(-14, 14);
    const wraps = r.chance(0.6), other = r.next();
    let f = fill("M-400 -300H400V260H-400Z", W.base) + mask(-s, E(wraps ? UNDER : ABOVE), a, r, { shift }) + mask(s, E(r.chance(0.35) ? UNDER : ABOVE), a, r, { shift });
    f += `<path d="M-40 -270H40V-108H-40Z" fill="${a.base}"/>` + brows(a, r, [-s]);
    f += cheekStripes(a.deep, r, -s, r.int(0, 3)) + crown(s, b, r, { gap: r.range(4, 24), blend }) + (r.chance(0.65) ? sideburn(s, { ...b, blend }, r, r.range(20, 90)) : "");
    if (other < 0.55) f += crown(-s, b, r, { gap: r.range(6, 40), low: -146, out: -140, blend });
    const orange = { ...a, hair: W.base }, dark = { ...a, edge: b.base, hair: W.base };
    return { face: f, left: s < 0 ? dark : orange, right: s > 0 ? dark : orange, tip: b.base, dark: [false, false], muzzle: W, chest: W, line: W.line, top: other < 0.55 ? b : a };
  },
  tortie(t, r) {
    const c = COATS[t.coat], o = t.coat === "gray" ? { ...COATS.cream, base: "#E8CDA8" } : COATS.orange, s = r.chance(0.5) ? 1 : -1, blend = t.coat === "gray" ? "#B3A69E" : COATS.black.blend;
    // one ginger side under a dark hood, and a few ginger locks lost on the other side
    const edge = (r.chance(0.5) ? UNDER : ABOVE).map(([x, y], i) => [i < 6 ? x * 0.6 - 6 : x, y]);
    let f = fill("M-400 -300H400V260H-400Z", c.base) + group(mask(s, edge, { ...o, base: blend }, r), { transform: "translate(0 12)" }) + mask(s, edge, o, r) + brows(o, r, [s]) + cheekStripes(blend, r, s, r.int(1, 3));
    f += crown(s, c, r, { gap: r.range(-6, 26), low: r.range(-146, -120), out: r.range(-130, -90), blend });
    f += splash(-70 * s, -128, 74, 84, o, r, 4) + splash(-206 * s, 60, 70, 74, o, r, 4);
    return { face: f, left: { ...(s < 0 ? { ...o, edge: c.base } : c), hair: c.light }, right: { ...(s > 0 ? { ...o, edge: c.base } : c), hair: c.light }, tip: c.deep, dark: [s > 0, s < 0], muzzle: c, chest: c, line: c.line, darkMuzzle: true, top: c };
  },
  patches(t, r) {
    const c = COATS[t.coat], s = r.chance(0.5) ? 1 : -1, both = r.chance(0.62), dark = isDarkBase(c);
    // the patch starts beside the middle of the crown and swings around the eye
    const cap = (deep, start) => (deep ? UNDER : ABOVE).map(([x, y], i) => [i < 6 ? lerp(start, x * 1.25, i / 5) - [0, 14, 20, 14, 5, 0][i] : x, i === 0 ? -150 : y]);
    const shut = ["happy", "closed", "wink"].includes(t.eyes), one = r.chance(0.6) || shut, two = r.chance(0.4) || shut, hue = (k) => { const start = -r.range(both ? 34 : 54, both ? 70 : 96); return mask(k, cap(k === s ? one : two, start), c, r) + fringe(curve(side(k, cap(k === s ? one : two, start).slice(0, 3))), 2, 26, 34, c.base, r); };
    let f = fill("M-400 -300H400V260H-400Z", W.base) + hue(s) + (both ? hue(-s) : "");
    if (!dark && r.chance(0.65)) f += cheekStripes(c.deep, r, s, one ? 3 : 2) + (both ? cheekStripes(c.deep, r, -s, 2) : "");
    const ear = { ...c, hair: W.base }, off = both || r.chance(0.35) ? ear : { ...W, hair: W.base };
    const has = (k) => dark && (k === s || both); // is there dark fur behind this eye?
    return { face: f, left: s < 0 ? ear : off, right: s > 0 ? ear : off, tip: c.deep, dark: [has(-1), has(1)], muzzle: W, chest: W, line: W.line, top: W };
  },
  split(t, r) {
    const c = COATS[t.coat], o = t.coat === "gray" ? COATS.cream : COATS.orange, s = r.chance(0.5) ? 1 : -1;
    const S = curve([[-6 * s, -270], [8 * s, -150], [-7 * s, -90], [6 * s, -30], [-3 * s, 30], [0, 90], [0, 260]]);
    let f = fill("M-400 -300H400V260H-400Z", o.base) + brows(o, r, [-s]) + soft(lock([-70 * s, -200], [-52 * s, -80], 28, -3 * s), o.deep, 2) + soft(lock([-122 * s, -186], [-98 * s, -84], 28, -4 * s), o.deep, 2) + cheekStripes(o.deep, r, -s, 3);
    f += fill(path([S, line([0, 260], [400 * s, 260]), line([400 * s, 260], [400 * s, -300]), line([400 * s, -300], [0, -270])]), c.base);
    const L = { ...o, hair: o.light }, R = { ...c, hair: c.light };
    return { face: f, left: s > 0 ? L : R, right: s > 0 ? R : L, tip: c.deep, dark: s > 0 ? [false, true] : [true, false], muzzle: s > 0 ? o : c, chest: c, line: c.line, halfMuzzle: true, top: c };
  },
};
const blendOf = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, "0")).join("");
const isDarkBase = (c) => c === COATS.black || c === COATS.chocolate;
function plain(t, c, face, tip = c.deep) {
  const white = t.white !== "none", dark = isDarkBase(c), hair = white || t.coat === "white" ? W.base : c.light;
  return { face, left: { ...c, hair }, right: { ...c, hair }, tip, dark: [dark, dark], muzzle: white ? W : t.pattern === "tabby" ? { ...c, base: c.light, deep: c.base } : c, chest: white ? W : c, line: c.line, darkMuzzle: dark && !white, top: c };
}
