/*
 * Advance widths of Bodoni Moda, the hero's display face, in ems (measured
 * in the browser at 100px). The hero uses them to size the couple's names so
 * that every pair fits its line without breaking mid-word: "Usman" is half
 * as wide again as "Hira", so counting letters is not enough.
 */
const measured: [string, number[]][] = [
  [
    "abcdefghijklmnopqrstuvwxyz",
    [
      0.52, 0.6, 0.51, 0.6, 0.53, 0.38, 0.58, 0.58, 0.28, 0.29, 0.59, 0.31, 0.84, 0.58,
      0.55, 0.6, 0.6, 0.42, 0.44, 0.34, 0.58, 0.55, 0.77, 0.56, 0.55, 0.46,
    ],
  ],
  [
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    [
      0.74, 0.63, 0.67, 0.7, 0.58, 0.56, 0.71, 0.74, 0.36, 0.42, 0.68, 0.57, 0.83, 0.73,
      0.72, 0.61, 0.72, 0.7, 0.56, 0.63, 0.7, 0.74, 0.97, 0.73, 0.7, 0.55,
    ],
  ],
  ["-'’. ", [0.36, 0.2, 0.2, 0.2, 0.25]],
];

const widths = new Map(
  measured.flatMap(([chars, ems]) =>
    [...chars].map((char, i) => [char, ems[i]] as const),
  ),
);

/** Anything not in the table (other scripts, symbols) is assumed to be wide. */
const UNKNOWN = 0.85;

/** Width of a name in ems, rounded up, with a little room for kerning and hinting. */
export function nameWidthEm(name: string): number {
  let width = 0;
  // "Zoë" is measured as "Zoe": accents sit above the letter.
  for (const char of name.normalize("NFD").replace(/\p{M}/gu, "")) {
    width += widths.get(char) ?? UNKNOWN;
  }
  return Math.ceil(width * 1.06 * 100) / 100;
}
