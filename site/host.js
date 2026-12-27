// What depends on where the page lives: saving a file and building links.
export function save(name, blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
const query = (o) => { const s = new URLSearchParams(o).toString(); return s && `?${s}`; };
export const shareUrl = (seed, parts) => `${location.origin}/c/${encodeURIComponent(seed)}${query(parts)}`;
export const apiUrl = (seed, parts, version) => `${location.origin}/api/cat${query({ seed, ...parts, v: version })}`;
/** keeps the address bar on the cat you see, so it can be copied from there too */
export const remember = (seed, parts) => history.replaceState(null, "", shareUrl(seed, parts));
export function arrival() {
  const m = /^\/c\/([^/]+)/.exec(location.pathname);
  return m ? { seed: decodeURIComponent(m[1]), parts: Object.fromEntries(new URLSearchParams(location.search)) } : null;
}
