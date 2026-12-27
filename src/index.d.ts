export type Traits = {
  head: "fluffy" | "round" | "wide" | "wedge" | "square";
  ears: "tall" | "round" | "wide" | "small" | "folded" | "lynx";
  fluff: "short" | "medium" | "long";
  tuft: "none" | "small" | "wild";
  pattern: "solid" | "tabby" | "calico" | "tortie" | "tuxedo" | "points" | "patches" | "split";
  coat: "white" | "cream" | "orange" | "cinnamon" | "brown" | "chocolate" | "black" | "gray" | "silver" | "lilac";
  white: "none" | "chin" | "muzzle" | "blaze";
  eyes: "round" | "big" | "almond" | "sleepy" | "grumpy" | "soft" | "happy" | "closed" | "wink";
  eyeColor: "green" | "mint" | "gold" | "amber" | "copper" | "blue" | "aqua" | "hazel" | "odd";
  look: "center" | "left" | "right" | "up" | "down";
  pupils: "wide" | "medium" | "slim";
  nose: "triangle" | "heart" | "button" | "broad";
  noseColor: "pink" | "coral" | "mauve" | "brown" | "black";
  mouth: "smile" | "pout" | "open" | "chat" | "tongue" | "fangs" | "smirk";
  whiskers: "long" | "short" | "curly" | "droopy";
  /** a name from OPTIONS.background, "none", or a hex colour such as "#aabbcc" */
  background: string;
};
export type Settings = Partial<Traits> & {
  /** which drawing to use; pin it, so that a cat never changes */
  version?: 1;
  /** width and height in pixels; without it the picture fills its box */
  size?: number;
  /** corner rounding, 0 (square) to 50 (circle) */
  radius?: number;
  /** "card" is the same cat on a 1200 x 630 picture, for link previews */
  shape?: "square" | "card";
  title?: string;
};
export const LATEST: number;
export const OPTIONS: { [K in keyof Traits]: string[] };
export function cat(seed: string, settings?: Settings): string;
export function traits(seed: string, settings?: Partial<Traits> & { version?: 1 }): Traits;
