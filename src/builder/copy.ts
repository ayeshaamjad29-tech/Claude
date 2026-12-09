import "server-only";
import { z } from "zod";
import { weddingSiteSchema } from "@/content/schema";

/**
 * Labels and help text for builder fields, taken from the content schema's
 * `.meta({ title, description })` so the builder, the docs and the AI builder
 * describe every field in the same words. Read on the server and handed to the
 * builder as plain text, so the schema itself never ships to the browser.
 */

export interface FieldCopy {
  title?: string;
  description?: string;
}

type Def = {
  type: string;
  shape?: Record<string, z.ZodType>;
  element?: z.ZodType;
  items?: z.ZodType[];
  innerType?: z.ZodType;
  in?: z.ZodType;
};

const defOf = (schema: z.ZodType) =>
  (schema as unknown as { _zod: { def: Def } })._zod.def;

function unwrap(schema: z.ZodType): z.ZodType {
  const def = defOf(schema);
  if (def.innerType) return unwrap(def.innerType);
  if (def.type === "pipe" && def.in) return unwrap(def.in);
  return schema;
}

function metaOf(schema: z.ZodType): FieldCopy | undefined {
  let current: z.ZodType | undefined = schema;
  while (current) {
    const meta = z.globalRegistry.get(current) as FieldCopy | undefined;
    if (meta?.title || meta?.description) return meta;
    current = defOf(current).innerType;
  }
  return undefined;
}

/** The copy for a path such as "partners.0.firstName" or "events.0.venue.mapUrl". */
export function schemaCopy(path: string): FieldCopy {
  let schema: z.ZodType = weddingSiteSchema;
  for (const part of path.split(".")) {
    const def = defOf(unwrap(schema));
    const next =
      def.type === "object"
        ? def.shape?.[part]
        : def.type === "array"
          ? def.element
          : def.type === "tuple"
            ? def.items?.[Number(part)]
            : undefined;
    if (!next) throw new Error(`No content field at "${path}"`);
    schema = next;
  }
  const meta = metaOf(schema);
  return { title: meta?.title, description: meta?.description };
}

/** Every field the builder shows, keyed by its path in the content schema. */
export const builderFieldPaths = [
  "partners.0.firstName",
  "partners.0.fullName",
  "partners.0.urduName",
  "partners.0.parents",
  "city",
  "timeZone",
  "events.0.kind",
  "events.0.name",
  "events.0.urduName",
  "events.0.hostedBy",
  "events.0.description",
  "events.0.venue.name",
  "events.0.venue.address",
  "events.0.venue.city",
  "events.0.venue.mapUrl",
  "events.0.venue.directions",
  "events.0.dressCode.summary",
  "events.0.dressCode.details",
  "events.0.dressCode.palette",
  "events.0.notes",
  "countdownEventId",
  "invitation.invocation",
  "invitation.message",
  "story.lede",
  "story.paragraphs",
  "closing.message",
  "closing.urduMessage",
  "rsvp.enabled",
  "rsvp.deadline",
  "rsvp.maxGuestsPerInvite",
  "rsvp.askDietaryRequirements",
  "rsvp.note",
  "rsvp.contact",
  "rsvp.contact.name",
  "rsvp.contact.relation",
  "rsvp.contact.whatsapp",
  "design.templateId",
  "design.palette",
  "hero.photo",
  "gallery.photos",
] as const;

export type BuilderFieldPath = (typeof builderFieldPaths)[number];
export type BuilderCopy = Record<BuilderFieldPath, FieldCopy>;

export function builderCopy(): BuilderCopy {
  return Object.fromEntries(
    builderFieldPaths.map((path) => [path, schemaCopy(path)]),
  ) as BuilderCopy;
}
