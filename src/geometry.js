// Small drawing toolkit. A shape is a list of cubic curves: [start, control1, control2, end].

const num = (v) => { const s = v.toFixed(1); return s === "-0.0" ? "0" : s.replace(/\.0$/, ""); };
const pt = (p) => `${num(p[0])} ${num(p[1])}`;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerpPoints = (A, B, t) => A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]);

/** smooth curve through points (Catmull-Rom) */
export function curve(P) {
  const S = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[0], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? P[P.length - 1];
    S.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
  }
  return S;
}
export const line = (a, b) => [[a, a, b, b]];
/** chain of cubics written the short way: cubics(start, [c1, c2, end], [c1, c2, end], ...) */
export function cubics(start, ...rest) {
  let from = start;
  return rest.map(([a, b, to]) => { const s = [from, a, b, to]; from = to; return s; });
}
export const map = (S, fn) => S.map((s) => s.map(fn));
export const mirror = (S) => map(S, ([x, y]) => [-x, y]);
export const reverse = (S) => [...S].reverse().map((s) => [...s].reverse());
export const turn = (deg, [cx, cy]) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return ([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};

/** SVG path text. Parts are joined with straight lines where they don't meet. */
export function path(parts, close = true) {
  let d = "", last = null;
  for (const s of parts.flat()) {
    if (!last) d += `M${pt(s[0])}`;
    else if (dist(last, s[0]) > 0.05) d += `L${pt(s[0])}`;
    d += s[0] === s[1] && s[2] === s[3] ? `L${pt(s[3])}` : `C${pt(s[1])} ${pt(s[2])} ${pt(s[3])}`;
    last = s[3];
  }
  return d + (close ? "Z" : "");
}

/** Measures a shape, so that things can be placed evenly along it. at(0..1) gives point and direction. */
export function ruler(S, steps = 24) {
  const P = [S[0][0]], L = [0];
  for (const [a, b, c, d] of S) for (let i = 1; i <= steps; i++) {
    const t = i / steps, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    const p = [0, 1].map((k) => w[0] * a[k] + w[1] * b[k] + w[2] * c[k] + w[3] * d[k]);
    L.push(L[L.length - 1] + dist(P[P.length - 1], p));
    P.push(p);
  }
  const length = L[L.length - 1];
  return {
    length,
    at(u) {
      const want = Math.max(0, Math.min(1, u)) * length;
      let i = 1;
      while (i < P.length - 1 && L[i] < want) i++;
      const a = P[i - 1], b = P[i], seg = L[i] - L[i - 1] || 1, k = (want - L[i - 1]) / seg;
      return { p: [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], dir: [(b[0] - a[0]) / seg, (b[1] - a[1]) / seg] };
    },
  };
}

/** Replaces a smooth edge by overlapping tufts of hair that lie in the direction of travel. */
export function tufts(S, n, size, { over = 0.25, belly = 0.55, sizes = [1, 0.75, 1.2, 0.85, 1.1] } = {}) {
  const R = ruler(S), w = Array.from({ length: n }, (_, i) => sizes[i % sizes.length]), sum = w.reduce((a, b) => a + b);
  const out = [];
  let u0 = 0;
  w.forEach((wi) => {
    const u1 = u0 + wi / sum, seg = (u1 - u0) * R.length, k = size * ((wi * n) / sum) ** 0.8;
    const push = (u, o, along) => { const { p, dir } = R.at(u); return [p[0] + dir[1] * o + dir[0] * along, p[1] - dir[0] * o + dir[1] * along]; };
    const a = push(u0, 0, 0), b = push(u1, 0, 0), tip = push(u1, k, seg * over), r = push(u1, k * 0.28, -seg * 0.02);
    out.push([a, push(lerp(u0, u1, 0.42), k * belly * 0.75, -seg * 0.12), push(lerp(u0, u1, 0.85), k * (belly + 0.25), 0), tip]);
    out.push([tip, lerpPoints([tip], [r], 2 / 3)[0], lerpPoints([b], [r], 2 / 3)[0], b]);
    u0 = u1;
  });
  return out;
}

/** One lock of hair from a to its tip b, w wide at the root. */
export function lock(a, b, w, bend = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const m = (t, o) => [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o], p = m(0, w / 2), q = m(0, -w / 2);
  return path([cubics(p, [m(0.35, w * 0.62 + bend * 0.7), m(0.7, w * 0.38 + bend), b], [m(0.7, -w * 0.25 + bend), m(0.35, -w * 0.55 + bend * 0.7), q], [m(-0.12, -w * 0.3), m(-0.12, w * 0.3), p])]);
}
/** Thin stroke of shade, pointed at both ends. */
export function sliver(a, b, w, bend = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const m = (t, o) => [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o];
  return path([cubics(a, [m(0.25, bend + w * 0.7), m(0.65, bend + w * 0.6), b], [m(0.65, bend - w * 0.45), m(0.25, bend - w * 0.45), a])]);
}
export function ellipse(cx, cy, rx, ry) {
  const k = 0.5523, X = (v) => cx + v * rx, Y = (v) => cy + v * ry;
  return cubics([X(-1), Y(0)], [[X(-1), Y(-k)], [X(-k), Y(-1)], [X(0), Y(-1)]], [[X(k), Y(-1)], [X(1), Y(-k)], [X(1), Y(0)]], [[X(1), Y(k)], [X(k), Y(1)], [X(0), Y(1)]], [[X(-k), Y(1)], [X(-1), Y(k)], [X(-1), Y(0)]]);
}

// ---- SVG text ----
const attrs = (o) => Object.entries(o).map(([k, v]) => (v === undefined ? "" : ` ${k}="${v}"`)).join("");
export const fill = (d, color, more = {}) => `<path d="${d}" fill="${color}"${attrs(more)}/>`;
/** filled, with softly rounded corners */
export const soft = (d, color, w = 4) => fill(d, color, { stroke: color, "stroke-width": w, "stroke-linejoin": "round" });
export const stroke = (d, color, w, more = {}) => fill(d, "none", { stroke: color, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...more });
export const group = (content, a = {}) => (content ? `<g${attrs(a)}>${content}</g>` : "");
