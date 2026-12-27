import { cat, LATEST, OPTIONS, traits } from "./generator/index.js";
import { BACKGROUNDS } from "./generator/v1/colors.js";
import { apiUrl, arrival, remember, save, shareUrl } from "./host.js";
import { LILA_SAYS, NAMES, PARTS, TEXT } from "./words.js";

const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)"), night = matchMedia("(prefers-color-scheme: dark)");
const stored = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const dice = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const newName = () => `${NAMES[dice(NAMES.length)]}-${1000 + dice(9000)}`;
const shown = (seed) => seed.replace(/-\d{4}$/, ""); // the number only makes the name unique

let lang = stored("lang") ?? (navigator.language?.startsWith("tr") ? "tr" : "en");
let seed, parts = {}, tab = "pattern", past = [], skipped = 0;
const t = (key) => TEXT[lang][key], word = (pair) => pair[lang === "tr" ? 1 : 0];

// ---------- the cat on stage ----------
const pose = (extra) => cat(seed, { ...parts, background: "none", ...extra });
function paint(pop) {
  const now = traits(seed, parts), back = BACKGROUNDS[now.background] ?? "#fffcf8";
  $("cat").innerHTML = pose();
  $("cat").style.setProperty("--back", back);
  if (pop) { $("cat").classList.remove("pop"); void $("cat").offsetWidth; $("cat").classList.add("pop"); }
  $("plate").textContent = shown(seed);
  $("back").disabled = !past.length;
  $("reset").hidden = !Object.keys(parts).length;
  $("api").textContent = apiUrl(seed, parts, LATEST);
  pageColor(back);
  drawTabs();
  drawTiles();
  remember(seed, parts);
}
/** the whole page takes the colour behind the cat */
function pageColor(hex) {
  const theme = document.documentElement.dataset.theme, dark = theme ? theme === "dark" : night.matches;
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), mixed = rgb.map((v, i) => Math.round(dark ? v * 0.2 + [20, 15, 18][i] * 0.8 : v));
  const bright = mixed[0] * 0.299 + mixed[1] * 0.587 + mixed[2] * 0.114 > 140;
  document.documentElement.style.setProperty("--page", `rgb(${mixed})`);
  document.documentElement.style.setProperty("--page-ink", bright ? "#35292d" : "#fffaf6");
}
function show(nextSeed, nextParts, pop = true) {
  if (seed && (nextSeed !== seed || JSON.stringify(nextParts) !== JSON.stringify(parts))) past = [...past.slice(-49), { seed, parts }];
  seed = nextSeed; parts = nextParts;
  if (document.activeElement !== $("name")) $("name").value = shown(seed);
  note("fits");
  paint(pop);
}
function note(key, extra = "") { $("note").textContent = `${t(key)}${extra && ` ${extra}`}`; $("note").dataset.t = key; }

// ---------- parts ----------
const CROP = { eyes: [-186, -84, 372, 190], eyeColor: [-186, -84, 372, 190], look: [-186, -84, 372, 190], pupils: [-186, -84, 372, 190], mouth: [-130, 50, 260, 133], nose: [-100, 50, 200, 102], noseColor: [-100, 50, 200, 102] };
const useful = (part) => part !== "white" || ["solid", "tabby", "tuxedo"].includes(traits(seed, parts).pattern);
function drawTabs() {
  if (!useful(tab)) tab = "pattern";
  const names = Object.keys(PARTS).filter(useful), row = $("tabs"), x = row.scrollLeft;
  row.replaceChildren(...names.map((p) => {
    const b = document.createElement("button");
    Object.assign(b, { type: "button", id: `tab-${p}`, textContent: word(PARTS[p]), className: p in parts ? "set" : "" });
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", p === tab);
    b.onclick = () => { tab = p; drawTabs(); drawTiles(); $(`tab-${p}`).focus(); };
    return b;
  }));
  row.scrollLeft = x;
}
function drawTiles() {
  const crop = CROP[tab], now = traits(seed, parts)[tab], rest = { ...parts };
  delete rest[tab];
  const pick = (option) => { show(seed, option ? { ...rest, [tab]: option } : rest, false); $("tiles").querySelector("[aria-pressed=true]")?.focus(); lila("part"); };
  const tile = (option) => {
    const b = document.createElement("button");
    b.type = "button";
    if (option) {
      const eyesOpen = ["eyeColor", "look", "pupils"].includes(tab) && ["happy", "closed"].includes(traits(seed, parts).eyes) ? { eyes: "round" } : {};
      b.innerHTML = cat(seed, { ...rest, ...eyesOpen, [tab]: option });
      if (crop) b.firstChild.setAttribute("viewBox", crop.join(" "));
      b.firstChild.setAttribute("aria-hidden", "true");
      b.append(word(PARTS[tab][2][option]));
      b.setAttribute("aria-pressed", tab in parts ? parts[tab] === option : now === option);
    } else { b.className = "die"; b.textContent = t("random"); b.disabled = !(tab in parts); }
    b.onclick = () => pick(option);
    return b;
  };
  $("tiles").setAttribute("aria-label", word(PARTS[tab]));
  $("tiles").replaceChildren(...OPTIONS[tab].map(tile), tile(null));
}
function drawLitter() {
  $("litter").replaceChildren(...Array.from({ length: 16 }, () => {
    const name = newName(), b = document.createElement("button");
    b.type = "button";
    b.innerHTML = cat(name);
    b.setAttribute("aria-label", shown(name));
    b.onclick = () => { show(name, {}); lila("adopt"); const next = newName(); b.innerHTML = cat(next); b.setAttribute("aria-label", shown(next)); scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); $("cat").focus({ preventScroll: true }); };
    return b;
  }));
}

// ---------- Lila, who watches all this ----------
let mood = {}, says = "hello", line = 0, rest;
function drawLila(extra = {}) {
  $("lila").innerHTML = cat("lila", { background: "none", ...mood, ...extra });
  const svg = $("lila").firstChild;
  svg.setAttribute("viewBox", "-350 -336 700 500");
  svg.removeAttribute("role");
}
const speak = () => { const L = LILA_SAYS[says][lang]; $("bubble").textContent = L[line % L.length]; };
function lila(what) {
  clearTimeout(rest);
  says = what; line = dice(12); mood = LILA_SAYS[what].mood;
  drawLila(); speak();
  $("lila").classList.remove("hop"); void $("lila").offsetWidth; $("lila").classList.add("hop");
  rest = setTimeout(() => { mood = {}; drawLila(); }, 3200);
}
// she follows the pointer with her eyes, and both cats blink now and then
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || Object.keys(mood).some((k) => k !== "look")) return;
  const b = $("lila").getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height * 0.6;
  const look = Math.hypot(dx, dy) < 90 ? "center" : Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
  if (look !== mood.look) { mood = { look }; drawLila(); }
}, { passive: true });
const OPEN = (eyes) => !["happy", "closed", "wink"].includes(eyes);
function blink() {
  if (!calm.matches && !document.hidden) {
    if (OPEN(mood.eyes)) { drawLila({ eyes: "closed" }); setTimeout(() => drawLila(), 130); }
    if (OPEN(traits(seed, parts).eyes) && !petting) setTimeout(() => { $("cat").classList.remove("pop"); $("cat").innerHTML = pose({ eyes: "closed" }); setTimeout(() => { if (!petting) $("cat").innerHTML = pose(); }, 130); }, 700);
  }
  setTimeout(blink, 3500 + dice(3000));
}

// ---------- what people do ----------
let petting;
$("cat").onclick = () => {
  clearTimeout(petting);
  $("cat").classList.remove("pop");
  $("cat").classList.add("purr");
  $("cat").innerHTML = pose({ eyes: "happy" });
  petting = setTimeout(() => { petting = 0; $("cat").classList.remove("purr"); $("cat").innerHTML = pose(); }, 1100);
  lila(seed.toLowerCase() === "lila" ? "lila" : "pet");
};
$("again").onclick = () => { skipped++; $("name").blur(); show(newName(), parts); $("name").value = shown(seed); lila(skipped % 12 === 0 ? "picky" : "again"); };
$("back").onclick = () => { const p = past.pop(); if (!p) return; ({ seed, parts } = p); $("name").value = shown(seed); note("fits"); paint(true); };
$("name").oninput = () => { const v = $("name").value.trim(); if (v && v !== seed) { show(v, parts, false); if (v.toLowerCase() === "lila") lila("lila"); } };
$("reset").onclick = () => { show(seed, {}, false); $("tabs").querySelector("[aria-selected=true]").focus(); };
$("meet").onclick = () => { show("Lila", {}); lila("lila"); scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); };

async function png(size) {
  const image = new Image(size, size);
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cat(seed, { ...parts, size }))}`;
  await image.decode();
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  canvas.getContext("2d").drawImage(image, 0, 0, size, size);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
}
$("png").onclick = async () => {
  const file = `${shown(seed).normalize("NFKD").replace(/[^\w-]+/g, "") || "cat"}.png`;
  try { await save(file, await png(1024)); note("saved"); lila("png"); } catch { note("notSaved"); }
};
async function copy(text, done) { try { await navigator.clipboard.writeText(text); done(); } catch { note("notCopied", text); } }
$("link").onclick = () => copy(shareUrl(seed, parts), () => { note("copied"); lila("link"); });
$("copyapi").onclick = () => copy($("api").textContent, () => lila("link"));

function translate() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = t(el.dataset.t);
  $("lang").textContent = t("lang");
  $("lang").lang = lang === "tr" ? "en" : "tr";
  $("cat").setAttribute("aria-label", t("pet"));
  speak();
}
$("lang").onclick = () => { lang = lang === "tr" ? "en" : "tr"; stored("lang", lang); translate(); drawTabs(); drawTiles(); };
night.addEventListener("change", () => paint(false));
new MutationObserver(() => paint(false)).observe(document.documentElement, { attributeFilter: ["data-theme"] });

// ---------- start ----------
const from = arrival();
let first = { seed: from?.seed.slice(0, 100).trim() || newName(), parts: {} };
if (from) for (const [k, v] of Object.entries(from.parts)) if (OPTIONS[k]?.includes(v)) first.parts[k] = v;
drawLila();
translate();
show(first.seed, first.parts);
drawLitter();
setTimeout(blink, 2500);
