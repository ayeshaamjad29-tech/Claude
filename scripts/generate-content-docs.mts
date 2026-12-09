/**
 * Generates the content reference from the Zod schemas, so the documentation,
 * the future builder form and the AI builder all read one source of truth:
 *
 *   docs/reference/wedding-site.schema.json   JSON Schema of a wedding website
 *   docs/reference/guest-list.schema.json     JSON Schema of a guest list
 *   docs/reference/content-fields.md          Every field, in plain English
 *
 * Usage: npm run docs:content         write the files
 *        npm run docs:content -- --check   fail if they are out of date (part of npm run check)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { format, resolveConfig } from "prettier";
import { z } from "zod";
import { weddingSiteSchema } from "../src/content/schema";
import { guestListSchema } from "../src/rsvp/schema";

interface JsonSchema {
  type?: string;
  title?: string;
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema | false;
  prefixItems?: JsonSchema[];
  enum?: (string | number)[];
  format?: string;
  default?: unknown;
  minimum?: number;
  maximum?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  examples?: unknown[];
}

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "docs/reference");

/** Authors' view of the schema: fields with defaults may be left out. */
const toJsonSchema = (schema: z.ZodType) =>
  z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as JsonSchema;

/** GitHub's heading anchors: lowercase, punctuation dropped, spaces as hyphens. */
const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N} _-]/gu, "")
    .replace(/ /g, "-");

const isObject = (schema: JsonSchema) => schema.type === "object" && !!schema.properties;
const listItem = (schema: JsonSchema) =>
  schema.prefixItems?.[0] ?? (schema.items === false ? undefined : schema.items);
const largest = 1e15;

const plural = (noun: string) => (/(s|x|ch|sh)$/.test(noun) ? `${noun}es` : `${noun}s`);

/** What kind of value a field takes, in words. */
function describeType(schema: JsonSchema): string {
  if (schema.enum)
    return `One of ${schema.enum.map((value) => `\`${value}\``).join(", ")}`;
  switch (schema.type) {
    case "string":
      if (schema.format === "date-time") return "Date and time with UTC offset";
      if (schema.format === "date") return "Date, as YYYY-MM-DD";
      if (schema.format === "uri") return "Web address";
      return schema.maxLength ? `Text, up to ${schema.maxLength} characters` : "Text";
    case "integer":
    case "number": {
      const noun = schema.type === "integer" ? "Whole number" : "Number";
      const hasMax = schema.maximum !== undefined && schema.maximum < largest;
      if (schema.minimum !== undefined && hasMax)
        return `${noun}, ${schema.minimum} to ${schema.maximum}`;
      if (schema.minimum !== undefined) return `${noun}, at least ${schema.minimum}`;
      return noun;
    }
    case "boolean":
      return "Yes or no";
    case "array": {
      if (schema.prefixItems) return `Exactly ${schema.prefixItems.length}`;
      const item = listItem(schema);
      const of =
        item && isObject(item) ? plural((item.title ?? "item").toLowerCase()) : "text";
      const bounds = [
        schema.minItems ? `at least ${schema.minItems}` : "",
        schema.maxItems ? `up to ${schema.maxItems}` : "",
      ].filter(Boolean);
      return `List of ${of}${bounds.length ? `, ${bounds.join(" and ")}` : ""}`;
    }
    case "object":
      return "Group of fields";
    default:
      return "Value";
  }
}

interface Section {
  heading: string;
  path: string;
  schema: JsonSchema;
}

/** Every group of fields, depth first in field order, so a section follows its parent. */
function collectSections(schema: JsonSchema, at: string, title: string): Section[] {
  const sections: Section[] = [{ heading: `${title} (\`${at}\`)`, path: at, schema }];
  for (const [name, field] of Object.entries(schema.properties ?? {})) {
    const fieldPath = at === "" ? name : `${at}.${name}`;
    if (isObject(field)) {
      sections.push(...collectSections(field, fieldPath, field.title ?? name));
    } else if (field.type === "array") {
      const item = listItem(field);
      if (item && isObject(item)) {
        sections.push(
          ...collectSections(
            item,
            `${fieldPath}[]`,
            `Each ${(item.title ?? name).toLowerCase()}`,
          ),
        );
      }
    }
  }
  return sections;
}

const escapeCell = (value: string) => value.replace(/\|/g, "\\|").replace(/\n/g, " ");

function renderSection(section: Section, sections: Section[]): string {
  const { schema } = section;
  const required = new Set(schema.required ?? []);
  const rows = Object.entries(schema.properties ?? {}).map(([name, field]) => {
    const fieldPath = section.path === "" ? name : `${section.path}.${name}`;
    const nested =
      sections.find((other) => other.path === fieldPath) ??
      sections.find((other) => other.path === `${fieldPath}[]`);
    const details = [
      field.title ? `**${field.title}.**` : "",
      field.description ?? "",
      `_${describeType(field)}${field.default !== undefined ? `; default \`${JSON.stringify(field.default)}\`` : ""}._`,
      nested
        ? `See [${nested.heading.replace(/ \(`.*`\)$/, "")}](#${anchor(nested.heading)}).`
        : "",
    ]
      .filter(Boolean)
      .join(" ");
    return `| \`${name}\` | ${required.has(name) ? "Yes" : ""} | ${escapeCell(details)} |`;
  });
  return [
    `### ${section.heading}`,
    "",
    schema.description && section.path !== "" ? `${schema.description}\n` : "",
    "| Field | Required | What to enter |",
    "| --- | --- | --- |",
    ...rows,
    "",
  ].join("\n");
}

function renderDocument(title: string, schema: JsonSchema, rootLabel: string) {
  const sections = collectSections(schema, "", rootLabel).map((section, index) =>
    index === 0 ? { ...section, heading: rootLabel } : section,
  );
  return [
    `## ${title}`,
    "",
    schema.description ?? "",
    "",
    ...sections.map((section) => renderSection(section, sections)),
  ].join("\n");
}

const crossFieldRules = [
  "Every event `id` is used once only.",
  "An event's `endsAt`, when given, is after its `startsAt`.",
  "`countdownEventId` is the `id` of one of the events.",
  "`design.palette`, when given, is one the chosen template offers.",
  "Every invitation `code` on a guest list is used once only.",
  "Every id in an invitation's `eventIds` is an event on that wedding's site.",
  "A guest's reply answers exactly the events on their invitation, with 1 to `maxGuests` guests for each event they attend.",
];

async function generate() {
  const site = toJsonSchema(weddingSiteSchema);
  const guests = toJsonSchema(guestListSchema);

  const markdown = [
    "# Content field reference",
    "",
    "<!-- Generated from src/content/schema.ts and src/rsvp/schema.ts by `npm run docs:content`. Do not edit by hand. -->",
    "",
    "Every field a wedding website and its guest list can hold. Field titles and descriptions come from the schemas, so this page, the builder form and the AI builder always agree. For how to write good content, see the [content guide](../content-guide.md).",
    "",
    "The same definitions as JSON Schema: [wedding-site.schema.json](wedding-site.schema.json) and [guest-list.schema.json](guest-list.schema.json).",
    "",
    "## Rules that span fields",
    "",
    "The schemas check these too, and a sample that breaks one fails the build with a readable error.",
    "",
    ...crossFieldRules.map((rule) => `- ${rule}`),
    "",
    renderDocument("Wedding website", site, "Wedding website"),
    renderDocument("Guest list", guests, "Guest list"),
  ].join("\n");

  const config = (await resolveConfig(path.join(outDir, "x.md"))) ?? {};
  return {
    "wedding-site.schema.json": await format(JSON.stringify(site), {
      ...config,
      parser: "json",
    }),
    "guest-list.schema.json": await format(JSON.stringify(guests), {
      ...config,
      parser: "json",
    }),
    "content-fields.md": await format(markdown, { ...config, parser: "markdown" }),
  };
}

const files = await generate();
const check = process.argv.includes("--check");
const stale: string[] = [];

await mkdir(outDir, { recursive: true });
for (const [name, contents] of Object.entries(files)) {
  const target = path.join(outDir, name);
  if (check) {
    const current = await readFile(target, "utf8").catch(() => "");
    if (current !== contents) stale.push(path.relative(root, target));
  } else {
    await writeFile(target, contents);
    console.log(`✓ ${path.relative(root, target)}`);
  }
}

if (stale.length > 0) {
  console.error(
    `Out of date: ${stale.join(", ")}.\nThe content schemas changed; run npm run docs:content and commit the result.`,
  );
  process.exit(1);
} else if (check) {
  console.log("✓ Content reference is up to date");
}
