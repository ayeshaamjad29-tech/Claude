/**
 * Every design template the website engine can render. Content files refer to
 * a template only by one of these ids, never by importing its components.
 */
export const templateIds = ["jharokha"] as const;

export type TemplateId = (typeof templateIds)[number];

/**
 * The colour variants each template offers, by id. The first is the default.
 * Kept beside the template ids so the content schema can validate a couple's
 * choice without importing any template code.
 */
export const templatePaletteIds = {
  jharokha: ["kattha", "firozi"],
} as const satisfies Record<TemplateId, readonly [string, ...string[]]>;

export type PaletteId<T extends TemplateId> = (typeof templatePaletteIds)[T][number];
