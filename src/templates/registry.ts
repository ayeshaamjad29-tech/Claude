import type { TemplateId } from "./ids";
import type { TemplateDefinition } from "./types";
import { JharokhaTemplate } from "./jharokha/JharokhaTemplate";

/**
 * The website engine's catalogue of designs. Adding a template means adding
 * its id to ids.ts, its folder under src/templates, and an entry here.
 */
export const templates = {
  jharokha: {
    id: "jharokha",
    name: "Jharokha",
    description:
      "An evening under the shaadi lights: a Mughal arched frame, maroon and gold, Urdu Nastaliq alongside English.",
    palettes: [{ id: "kattha", name: "Kattha maroon" }],
    render: JharokhaTemplate,
  },
} satisfies Record<TemplateId, TemplateDefinition>;

export function getTemplate(id: TemplateId): TemplateDefinition {
  return templates[id];
}

export function listTemplates(): TemplateDefinition[] {
  return Object.values(templates);
}
