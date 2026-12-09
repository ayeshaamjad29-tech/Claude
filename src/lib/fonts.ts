import { Jost, Rozha_One } from "next/font/google";

/**
 * Platform fonts shared by ShaadiVerse itself and by every wedding template.
 * Template-specific display faces live with their template (see src/templates).
 */

/** Text and interface face. */
export const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

/** ShaadiVerse wordmark face, from the Indian Type Foundry. */
export const rozha = Rozha_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-rozha",
  display: "swap",
});
