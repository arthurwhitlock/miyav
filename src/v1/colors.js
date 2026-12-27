// Fur colours. base: the coat, light: brows and chin, deep: stripes and shade, blend: between this fur and lighter fur.
export const COATS = {
  white: { base: "#FFFCF8", light: "#FFFFFF", deep: "#EEE4E3", blend: "#F4ECEA", line: "#CFBFC1" },
  cream: { base: "#F6DDB9", light: "#FDF0DC", deep: "#E3B98A", blend: "#EFCDA2", line: "#CDA884" },
  orange: { base: "#E89C60", light: "#F3BF8D", deep: "#CC7A47", blend: "#D98B52", line: "#BE7444" },
  cinnamon: { base: "#C48A66", light: "#E0B591", deep: "#A0694A", blend: "#B27A58", line: "#935F43" },
  brown: { base: "#A17E63", light: "#D3B596", deep: "#5E4538", blend: "#7F604C", line: "#6B5041" },
  chocolate: { base: "#6B4A40", light: "#96705F", deep: "#4B322B", blend: "#80594B", line: "#A98675" },
  black: { base: "#35292D", light: "#5A4A4E", deep: "#241B1E", blend: "#96614A", line: "#7F6C70" },
  gray: { base: "#868C9C", light: "#B4B9C6", deep: "#636879", blend: "#747A8B", line: "#5D6273" },
  silver: { base: "#CDCFD8", light: "#EEEFF3", deep: "#7F8493", blend: "#A6AAB7", line: "#9397A5" },
  lilac: { base: "#C3B2BC", light: "#E3D7DD", deep: "#A08D99", blend: "#B2A0AB", line: "#93808C" },
};
export const isDark = (coat) => coat === "black" || coat === "chocolate";

// Eyes: glow at the bottom, body, shade at the top
export const EYES = {
  green: ["#D8D99A", "#B0B46C", "#7E8450"],
  mint: ["#D6F0CF", "#92CBA0", "#558B72"],
  gold: ["#FBE7A1", "#EDBE4F", "#B9822B"],
  amber: ["#FBD08E", "#E39A3B", "#A8621F"],
  copper: ["#F3B98C", "#C9713F", "#8A4425"],
  blue: ["#CDEBFA", "#7DB9E3", "#4377AE"],
  aqua: ["#CFF3EF", "#76C7C6", "#3C8793"],
  hazel: ["#E6D79A", "#A9A25C", "#7A6236"],
};

export const NOSES = {
  pink: ["#F2A6A3", "#FBCFCB"],
  coral: ["#DE8571", "#F3B3A2"],
  mauve: ["#A98692", "#CBB0B9"],
  brown: ["#8A5B4E", "#B08375"],
  black: ["#2B2023", "#6E5A5F"],
};

export const BACKGROUNDS = {
  lavender: "#D9CBE6", sky: "#BFD5E6", lagoon: "#9CCAD1", sage: "#BCD0B4", butter: "#F6DF9F", peach: "#F8C9AC",
  rose: "#F2BFC6", sand: "#E6D6C1", plum: "#6A5685", navy: "#40506F", pine: "#47695F", clay: "#A65F4C",
};
