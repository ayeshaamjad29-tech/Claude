/**
 * Every design template the website engine can render. Content files refer to
 * a template only by one of these ids, never by importing its components.
 */
export const templateIds = ["jharokha"] as const;

export type TemplateId = (typeof templateIds)[number];
