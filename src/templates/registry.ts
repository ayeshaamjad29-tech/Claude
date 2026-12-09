import { catalogue } from "./catalogue";
import type { TemplateId } from "./ids";
import type { TemplateDefinition } from "./types";
import { JharokhaTemplate } from "./jharokha/JharokhaTemplate";

/**
 * The website engine's catalogue of designs. Adding a template means adding
 * its id and palette ids to ids.ts, its folder under src/templates, its
 * description and colours to catalogue.ts, and an entry here.
 */
export const templates = {
  jharokha: { ...catalogue.jharokha, render: JharokhaTemplate },
} satisfies Record<TemplateId, TemplateDefinition>;

export function getTemplate(id: TemplateId): TemplateDefinition {
  return templates[id];
}

export function listTemplates(): TemplateDefinition[] {
  return Object.values(templates);
}
