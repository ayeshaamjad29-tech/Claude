import { templatePaletteIds, type PaletteId, type TemplateId } from "./ids";

/**
 * What each template looks like, in words and colours: plain data, safe to
 * use in the browser (the builder's design picker) and to give an AI
 * builder. The components that render each template are in registry.ts.
 */

export interface PaletteInfo {
  id: string;
  name: string;
  /** One line on the mood, for the picker. */
  description: string;
  /** Main colours, darkest first, for the picker's swatches (from the template's theme.css). */
  swatches: readonly { name: string; hex: string }[];
}

export interface TemplateInfo {
  id: TemplateId;
  /** Customer-facing name, shown when choosing an aesthetic. */
  name: string;
  /** One sentence describing the look, for the template picker and the AI builder. */
  description: string;
  /** Colour variants a couple can choose between. The first is the default. */
  palettes: readonly PaletteInfo[];
}

const jharokhaPalettes = {
  kattha: {
    name: "Kattha maroon",
    description: "Henna-stain maroon and gota gold on rose-water paper, with bridal red.",
    swatches: [
      { name: "Maroon night", hex: "#33101A" },
      { name: "Gota gold", hex: "#D4B06A" },
      { name: "Bridal red", hex: "#9E1F33" },
      { name: "Rose-water paper", hex: "#FBF4F1" },
    ],
  },
  firozi: {
    name: "Firozi turquoise",
    description:
      "The deep teal and turquoise of Multani kashi tiles, with gold, on ivory.",
    swatches: [
      { name: "Deep teal", hex: "#0B3034" },
      { name: "Gota gold", hex: "#D4B06A" },
      { name: "Kashi turquoise", hex: "#0B6E72" },
      { name: "Ivory", hex: "#F5F3EC" },
    ],
  },
} satisfies Record<PaletteId<"jharokha">, Omit<PaletteInfo, "id">>;

export const catalogue = {
  jharokha: {
    id: "jharokha",
    name: "Jharokha",
    description:
      "An evening under the shaadi lights: a Mughal arched frame, maroon and gold, Urdu Nastaliq alongside English.",
    palettes: templatePaletteIds.jharokha.map((id) => ({ id, ...jharokhaPalettes[id] })),
  },
} satisfies Record<TemplateId, TemplateInfo>;

export const catalogueList: readonly TemplateInfo[] = Object.values(catalogue);
