// Seeded randomness. The same text always gives the same numbers, on every machine.

/** 53-bit string hash (cyrb53, public domain). Not for security, only for spreading seeds. */
export function hash(text, salt = 0) {
  let a = 0xdeadbeef ^ salt, b = 0x41c6ce57 ^ salt;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 4294967296 * (2097151 & b) + (a >>> 0);
}

/**
 * A stream of random numbers for one named part of the cat.
 * Every part has its own stream, so forcing the ears never changes the whiskers.
 */
export function stream(seed, part) {
  let s = hash(`${part}\u0000${seed}`) >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + (hi - lo) * next(),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    chance: (p) => next() < p,
    /** weights: { name: weight } */
    pick(weights) {
      const names = Object.keys(weights);
      let left = next() * names.reduce((sum, n) => sum + weights[n], 0);
      for (const n of names) if ((left -= weights[n]) < 0) return n;
      return names[names.length - 1];
    },
  };
}
