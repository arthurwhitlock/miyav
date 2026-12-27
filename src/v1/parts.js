// The bones of the face: head outline, ears, eyes, nose, mouth, whiskers, chest.
// Coordinates: 0,0 is between the eyes, the head is about 600 wide. "Right" is screen right.
import { cubics, curve, ellipse, fill, group, line, lock, map, mirror, path, reverse, sliver, soft, stroke, tufts, turn } from "../geometry.js";

// ---------- head ----------
// Right half: crown -> temple | cheek (where the tufts grow) | jaw -> chin
const HEADS = {
  fluffy: { crown: [[0, -183], [66, -180], [140, -160], [196, -122], [228, -70], [250, -24], [262, 22]], cheek: [[262, 22], [276, 86], [262, 140], [216, 180]], jaw: [[216, 180], [140, 208], [60, 218], [0, 219]], ear: [0, 0], eyes: 108 },
  round: { crown: [[0, -192], [78, -186], [154, -156], [212, -100], [242, -30], [246, 24]], cheek: [[246, 24], [242, 82], [220, 134], [184, 170]], jaw: [[184, 170], [130, 200], [66, 216], [0, 219]], ear: [-6, 0], eyes: 106 },
  wide: { crown: [[0, -168], [86, -166], [168, -140], [230, -86], [264, -20], [276, 30]], cheek: [[276, 30], [280, 88], [256, 146], [208, 184]], jaw: [[208, 184], [146, 208], [70, 218], [0, 219]], ear: [10, 14], eyes: 114 },
  wedge: { crown: [[0, -186], [68, -182], [136, -160], [190, -116], [220, -56], [226, 4]], cheek: [[226, 4], [220, 62], [194, 120], [156, 162]], jaw: [[156, 162], [112, 194], [58, 214], [0, 219]], ear: [-6, -2], eyes: 102 },
  square: { crown: [[0, -178], [78, -175], [152, -152], [204, -106], [230, -46], [240, 16]], cheek: [[240, 16], [252, 80], [246, 136], [212, 178]], jaw: [[212, 178], [150, 206], [70, 218], [0, 219]], ear: [-4, 4], eyes: 106 },
};
const FLUFF = { short: [0, 0], medium: [3, 20], long: [3, 34] };

export function headShape(t, r, drawnCheek) {
  const h = HEADS[t.head], P = [...h.crown, ...h.cheek.slice(1), ...h.jaw.slice(1)], all = curve(P);
  const a = h.crown.length - 1, b = a + h.cheek.length - 1, [n, size] = FLUFF[t.fluff];
  const cheek = all.slice(a, b), count = n + (n && r.chance(0.35) ? 1 : 0);
  const furry = drawnCheek ? drawnCheek : count ? tufts(cheek, count, size * r.range(0.9, 1.15), { over: 0.2, sizes: r.chance(0.5) ? [1, 0.85, 0.7, 0.6] : [0.85, 1.05, 0.8, 0.6] }) : cheek;
  const jaw = drawnCheek ? cubics([178, 172], [[132, 204], [64, 216], [0, 216]]) : all.slice(b);
  const right = [...all.slice(0, a), ...furry, ...jaw];
  return {
    ear: h.ear, eyes: h.eyes,
    d: path([right, reverse(mirror(right))]),
    // the outline stops before the chin, so the face melts into the chest
    line: path([reverse(mirror([...all.slice(0, a), ...furry])), [...all.slice(0, a), ...furry]], false),
    top: h.crown,
  };
}

// ---------- ears (right one; the left is mirrored) ----------
const TALL = [
  cubics([62, -140], [[96, -206], [150, -272], [204, -306]], [[222, -317], [240, -310], [243, -288]], [[252, -214], [252, -130], [216, -60]], [[180, -70], [120, -100], [62, -140]]),
  cubics([112, -150], [[134, -204], [170, -252], [207, -278]], [[219, -284], [226, -278], [226, -264]], [[232, -200], [228, -130], [204, -72]], [[180, -80], [140, -110], [112, -150]]),
];
const ROUND = [
  cubics([64, -138], [[86, -204], [122, -262], [174, -276]], [[214, -286], [244, -262], [250, -222]], [[256, -174], [246, -110], [216, -60]], [[180, -70], [120, -100], [64, -138]]),
  cubics([108, -148], [[122, -196], [146, -236], [178, -246]], [[206, -252], [224, -236], [228, -208]], [[232, -170], [224, -112], [204, -72]], [[180, -80], [140, -110], [108, -148]]),
];
const WIDE = [
  cubics([52, -146], [[92, -214], [166, -276], [240, -306]], [[260, -313], [276, -302], [275, -282]], [[276, -204], [262, -112], [222, -46]], [[180, -60], [110, -100], [52, -146]]),
  cubics([106, -154], [[134, -206], [184, -250], [236, -274]], [[250, -279], [256, -272], [255, -258]], [[254, -194], [242, -122], [210, -64]], [[180, -76], [140, -112], [106, -154]]),
];
const SMALL = [
  cubics([88, -140], [[112, -190], [150, -234], [194, -254]], [[212, -262], [228, -254], [231, -234]], [[238, -178], [236, -112], [218, -60]], [[186, -72], [134, -104], [88, -140]]),
  cubics([128, -146], [[144, -182], [168, -212], [197, -228]], [[208, -233], [215, -228], [216, -216]], [[220, -168], [216, -116], [204, -76]], [[184, -84], [152, -112], [128, -146]]),
];
const EARS = { tall: TALL, lynx: TALL, round: ROUND, wide: WIDE, small: SMALL };
const EAR_ROOT = [146, -104];

/** c: { base, edge (patch of other colour), tip, hair, line, inner: gradient url } */
export function ear(side, t, c, tilt, r, shift) {
  const flip = side === "left" ? mirror : (S) => S, rot = turn(tilt, EAR_ROOT), move = ([x, y]) => { const p = rot([x, y]); return [p[0] + shift[0], p[1] + shift[1]]; };
  const place = (S) => flip(map(S, move)), sx = side === "left" ? -1 : 1, at = (p) => { const q = move(p); return [q[0] * sx, q[1]]; };
  if (t.ears === "folded") {
    if (c.edge) c = { ...c, base: c.edge, deep: "#241B1E", light: "#5A4A4E" };
    const back = place(cubics([74, -142], [[96, -196], [140, -222], [182, -214]], [[220, -206], [240, -150], [222, -66]], [[180, -76], [120, -106], [74, -142]]));
    const flap = place(cubics([88, -166], [[122, -214], [176, -226], [212, -194]], [[232, -174], [244, -140], [238, -104]], [[214, -118], [190, -122], [160, -108]], [[132, -96], [128, -100], [118, -112]], [[108, -128], [100, -148], [88, -166]]));
    const front = soft(path([flap]), c.line, 9) + soft(path([flap]), c.base, 2) + fill(sliver(at([118, -178]), at([212, -168]), 12, sx * -10), c.light, { opacity: 0.7 });
    return { behind: soft(path([back]), c.line, 9) + soft(path([back]), c.deep, 2), front };
  }
  const [outer, inner] = EARS[t.ears].map(place);
  let o = soft(path([outer]), c.line, 11) + soft(path([outer]), c.base, 6) + fill(path([inner]), c.inner);
  if (c.edge) { // a second colour runs over the tip and down the inner edge, as on Lila's right ear
    const [up, tip] = EARS[t.ears][0], q = tip[3], back = cubics(q, [[q[0], q[1] + 8], [q[0] + 1, q[1] + 18], [q[0] + 1, q[1] + 26]], [[q[0] - 17, q[1] + 20], [q[0] - 35, q[1] + 26], [q[0] - 49, q[1] + 44]], [[166, -208], [150, -170], [152, -100]], [[120, -90], [90, -110], up[0]]);
    o += soft(path([place([up, tip, ...back])]), c.edge, 6);
  }
  if (c.inside && EARS[t.ears] === TALL) o += fill(path([place(cubics([62, -140], [[82, -180], [104, -214], [130, -244]], [[126, -200], [146, -150], [190, -90]], [[120, -70], [90, -100], [62, -140]]))]), c.inside);
  if (t.ears === "lynx") {
    const root = [206, -296];
    o += [[[-10, 14], [-2, -52], 26, 5], [[6, 16], [18, -44], 22, 5], [[-20, 20], [-22, -34], 20, 3]].map(([a, b, w, bend]) => fill(lock(at([root[0] + a[0], root[1] + a[1]]), at([root[0] + b[0], root[1] + b[1]]), w, bend * sx), c.tip, { stroke: c.line, "stroke-width": 2 })).join("");
  }
  const reach = { short: 0.62, medium: 0.85, long: 1 }[t.fluff];
  const hair = [[[132, -112], [214, -226], 40, 10], [[152, -96], [262, -186], 40, 10], [[170, -76], [282, -132], 36, 8]].slice(0, t.fluff === "short" ? 2 : 3);
  o += hair.map(([a, b, w, bend]) => { const k = reach * r.range(0.92, 1.05), tip = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return fill(lock(at(a), at(tip), w, bend * sx), c.hair, { stroke: c.line, "stroke-width": 2.2, "stroke-linejoin": "round" }); }).join("");
  return { behind: o, front: "" };
}

// ---------- eyes ----------
// Drawn for the left eye: +x is towards the nose. [outline, corner]
const EYE = {
  round: cubics([-55, -5], [[-50, -40], [-20, -56], [8, -54]], [[36, -51], [50, -25], [54, 13]], [[50, 44], [2, 57], [-27, 44]], [[-48, 32], [-57, 15], [-55, -5]]),
  almond: cubics([-60, -18], [[-40, -46], [2, -52], [30, -28]], [[44, -14], [52, 6], [56, 26]], [[36, 44], [-4, 46], [-28, 32]], [[-46, 20], [-54, 2], [-60, -18]]),
  sleepy: cubics([-56, -4], [[-30, -14], [24, -14], [53, 4]], [[54, 38], [16, 54], [-10, 50]], [[-40, 45], [-56, 22], [-56, -4]]),
  grumpy: cubics([-55, -30], [[-24, -26], [26, -14], [55, 8]], [[52, 40], [14, 54], [-12, 49]], [[-42, 42], [-60, 8], [-55, -30]]),
  soft: cubics([-53, 8], [[-44, -20], [-2, -52], [34, -50]], [[52, -36], [57, -4], [51, 18]], [[42, 46], [4, 58], [-24, 46]], [[-44, 36], [-55, 24], [-53, 8]]),
};
EYE.big = map(EYE.round, ([x, y]) => [x * 1.12, y * 1.14]);
const PUPIL = { wide: [33, 36], medium: [25, 33], slim: [12, 36] };
const LOOK = { center: [0, 0], left: [-13, 1], right: [13, 1], up: [0, -10], down: [0, 9] };

export function eye(side, t, c, x, y, ids) {
  const s = side === "left" ? 1 : -1, place = ([px, py]) => [x + px * s, y + py];
  const shape = t.eyes === "wink" ? (side === "left" ? "round" : "happy") : t.eyes;
  if (shape === "happy") return stroke(path([map(cubics([-50, 20], [[-36, -24], [28, -30], [50, 18]]), place)], false), c.ink, 13);
  if (shape === "closed") return stroke(path([map(cubics([-52, 2], [[-28, 32], [24, 34], [50, 12]]), place)], false), c.ink, 12) + stroke(path([map([...line([-46, 14], [-60, 24]), ...line([-30, 23], [-38, 37])], place)], false), c.ink, 8);
  const S = map(EYE[shape], place), d = path([S]), clip = `${ids}eye-${side}`, [lx, ly] = LOOK[t.look];
  const low = shape === "sleepy" || shape === "grumpy" ? 8 : 0, px = x + 2 * s + lx, py = y - 1 + ly + low, [rx, ry] = PUPIL[t.pupils], k = shape === "big" ? 1.14 : 1;
  const corner = path([map(cubics([44, 6], [[56, 16], [68, 34], [52, 38]], [[40, 40], [34, 30], [30, 22]]), ([a, b]) => place([a * k, b * k]))]);
  return `<clipPath id="${clip}"><path d="${d}"/></clipPath>` + soft(d, c.rim, 17) + soft(corner, c.rim, 5) + fill(d, c.iris) +
    group(fill(path([ellipse(px, py, rx * k, ry * k)]), "#211A1D") + fill(path([ellipse(px - 11 * k, py - (low ? 9 : 17) * k, 12 * k, 13 * k)]), "#fff") + fill(path([ellipse(px + 13 * k, py + 16 * k, 5.5 * k, 6 * k)]), "#fff", { opacity: 0.8 }), { "clip-path": `url(#${clip})` }) +
    stroke(d, c.rim, 7);
}

// ---------- nose and mouth ----------
const NOSE = {
  triangle: "M-24 82C-16 75 16 75 24 82C28 91 10 111 0 111C-10 111 -28 91 -24 82Z",
  heart: "M0 84C-6 75 -26 74 -27 87C-27 97 -10 106 0 112C10 106 27 97 27 87C26 74 6 75 0 84Z",
  button: "M-19 85C-14 77 14 77 19 85C22 97 10 110 0 110C-10 110 -22 97 -19 85Z",
  broad: "M-32 84C-20 74 20 74 32 84C35 93 16 104 8 110C4 113 -4 113 -8 110C-16 104 -35 93 -32 84Z",
};
export const nose = (t, [base, shine]) => soft(NOSE[t.nose], base, 4) + fill(t.nose === "heart" ? "M-20 84C-18 79 -10 79 -7 84C-10 89 -18 90 -20 84Z" : "M-13 83C-7 80 5 80 9 82C5 88 -8 89 -13 83Z", shine);

const LIP = "M0 110L0 122M0 122C-5 138 -28 143 -40 129M0 122C5 138 28 143 40 129";
const GRIN = "M0 110L0 124M0 124C-6 138 -34 144 -48 122M0 124C6 138 34 144 48 122";
export function mouth(t, ink) {
  const lip = (d) => stroke(d, ink, 5.5), dark = "#7C444B", tongue = "#EF9C9A", tooth = { stroke: ink, "stroke-width": 2.5, "stroke-linejoin": "round" };
  switch (t.mouth) {
    case "pout": return lip("M0 110L0 124M-32 142C-20 124 20 124 32 142");
    case "smirk": return lip("M0 110L0 124M-22 130C-14 138 -5 134 0 124C6 142 34 144 46 118");
    case "open": return fill("M-30 128C-14 136 14 136 30 128C32 156 18 174 0 174C-18 174 -32 156 -30 128Z", dark) + fill("M-20 160C-14 146 14 146 20 160C14 170 8 172 0 172C-8 172 -14 170 -20 160Z", tongue) + lip(GRIN);
    case "chat": return fill("M0 122C-4 135 -14 140 -23 137C-25 152 -13 163 0 163C13 163 25 152 23 137C14 140 4 135 0 122Z", dark) + fill("M-14 153C-8 146 8 146 14 153C9 160 4 161 0 161C-4 161 -9 160 -14 153Z", tongue) + lip(LIP);
    case "tongue": return fill("M-15 134C-17 128 17 128 15 134C19 156 12 168 0 168C-12 168 -19 156 -15 134Z", tongue, { stroke: "#D98485", "stroke-width": 2.5 }) + stroke("M0 142L0 155", "#D98485", 2.5) + lip(LIP);
    case "fangs": return fill("M-29 137L-24 155L-15 139Z", "#fff", tooth) + fill("M29 137L24 155L15 139Z", "#fff", tooth) + lip(GRIN);
    default: return lip(LIP);
  }
}

// ---------- whiskers ----------
const HAIRS = {
  long: [[[84, 108], [200, 74], [330, 96]], [[90, 122], [214, 112], [340, 156]], [[86, 136], [196, 148], [310, 212]]],
  short: [[[86, 108], [168, 86], [262, 92]], [[92, 122], [176, 116], [274, 140]], [[88, 136], [170, 148], [256, 186]]],
  curly: [[[84, 108], [230, 104], [318, 44]], [[90, 122], [240, 134], [338, 102]], [[86, 136], [220, 172], [320, 168]]],
  droopy: [[[84, 108], [220, 84], [312, 150]], [[90, 122], [214, 116], [306, 200]], [[86, 136], [186, 146], [272, 240]]],
};
const BROWS = [[[100, -70], [120, -140], [188, -168]], [[114, -66], [150, -118], [222, -120]], [[90, -72], [86, -136], [118, -190]]];
const arcs = (A, s, r) => A.map(([a, b, c]) => { const k = r.range(0.92, 1.04), j = r.range(-8, 8); return `M${a[0] * s} ${a[1]}Q${b[0] * s} ${b[1]} ${Math.round((a[0] + (c[0] - a[0]) * k) * s)} ${Math.round(c[1] + j)}`; }).join("");
export function whiskers(t, r) {
  let o = "";
  for (const s of [-1, 1]) { const d = arcs(HAIRS[t.whiskers], s, r); o += stroke(d, "#A8959A", 5, { opacity: 0.5 }) + stroke(d, "#fff", 3); }
  if (t.whiskers !== "short") for (const s of [-1, 1]) o += stroke(arcs(BROWS, s, r), "#fff", 3.2, { opacity: 0.9 });
  return o;
}

// ---------- chest ----------
export function chest(t, c, r) {
  const long = t.fluff === "long", mid = t.fluff === "medium";
  const right = long ? [[140, 196], [214, 226], [286, 272], [318, 340], [326, 520]] : mid ? [[126, 190], [190, 232], [246, 286], [278, 350], [292, 520]] : [[104, 150], [160, 226], [214, 290], [246, 360], [262, 520]];
  const edge = curve(right), side = long ? tufts(edge, 5, 28, { over: 0.16 }) : mid ? tufts(edge, 5, 16, { over: 0.12 }) : edge;
  const d = path([side, reverse(mirror(side))]);
  let marks = "";
  for (const s of [-1, 1]) for (const [a, b, w] of [[[150, 262], [196, 336], 13], [[86, 280], [116, 372], 13], [[210, 330], [236, 392], 11]]) if (long || (mid && w === 13)) marks += fill(sliver([a[0] * s, a[1]], [(b[0] + r.range(-8, 8)) * s, b[1]], w, 7 * s), c.deep, { opacity: 0.75 });
  if (long || mid) marks += fill(sliver([r.range(-6, 6), 300], [0, 384], 13, 2), c.deep, { opacity: 0.75 });
  return { d, body: soft(d, c.line, 8) + fill(d, c.base), marks: marks + fill("M-206 160C-190 236 -96 282 0 282C96 282 190 236 206 160Z", c.deep, { opacity: c.shade }) };
}

// ---------- hair on top of the head ----------
export function topTuft(t, c, r) {
  if (t.tuft === "none") return "";
  const y = HEADS[t.head].crown[0][1] + 14, lean = r.chance(0.5) ? 1 : -1;
  const L = t.tuft === "small" ? [[-12, -20, -40, 26], [12, 16, -36, 26], [0, 0, -54, 30]] : [[-34, -66, -42, 32], [34, 62, -36, 32], [-18, -34, -76, 34], [18, 34, -70, 34], [0, 6, -92, 36]];
  return L.map(([x, dx, dy, w]) => fill(lock([x, y + 6], [(dx + 8) * lean, y + dy * r.range(0.9, 1.1)], w, 5 * lean), c.base, { stroke: c.line, "stroke-width": 2.6, "stroke-linejoin": "round" })).join("") +
    fill(lock([0, y + 34], [6 * lean, y - 10], t.tuft === "small" ? 60 : 96, 0), c.base);
}
