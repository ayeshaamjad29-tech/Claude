import { Bodoni_Moda, Gulzar } from "next/font/google";

/** Couture Didone for names and headings; optical sizes keep small text sturdy. */
export const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-bodoni",
  display: "swap",
});

/** Nastaliq calligraphy for Urdu, the script of a traditional shaadi card. */
export const gulzar = Gulzar({
  weight: "400",
  subsets: ["arabic"],
  variable: "--font-gulzar",
  display: "swap",
  // Urdu lines are secondary to the English names; don't let them block first paint.
  preload: false,
});
