import { templatePaletteIds, type PaletteId, type TemplateId } from "./ids";
import type { TemplateDefinition } from "./types";
import { JharokhaTemplate } from "./jharokha/JharokhaTemplate";

const jharokhaPaletteNames = {
  kattha: "Kattha maroon",
  firozi: "Firozi turquoise",
} satisfies Record<PaletteId<"jharokha">, string>;

/**
 * The website engine's catalogue of designs. Adding a template means adding
 * its id and palette ids to ids.ts, its folder under src/templates, and an entry here.
 */
export const templates = {
  jharokha: {
    id: "jharokha",
    name: "Jharokha",
    description:
      "An evening under the shaadi lights: a Mughal arched frame, maroon and gold, Urdu Nastaliq alongside English.",
    palettes: templatePaletteIds.jharokha.map((id) => ({
      id,
      name: jharokhaPaletteNames[id],
    })),
    render: JharokhaTemplate,
  },
} satisfies Record<TemplateId, TemplateDefinition>;

export function getTemplate(id: TemplateId): TemplateDefinition {
  return templates[id];
}

export function listTemplates(): TemplateDefinition[] {
  return Object.values(templates);
}
