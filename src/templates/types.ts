import type { ReactNode } from "react";
import type { WeddingSite } from "@/content/schema";
import type { TemplateId } from "./ids";

/**
 * Every template is a component that renders a whole site from content alone.
 *
 * Templates mark their sections with `data-section` ("hero", "story",
 * "events", "gallery", "rsvp", "closing") so the builder's preview can scroll
 * to the part of the site being edited.
 */
export interface TemplateProps {
  site: WeddingSite;
  /**
   * "preview" while the couple builds the site: anything that needs a
   * published site, such as replying to the RSVP, explains itself instead.
   */
  mode?: "live" | "preview";
}

export interface TemplateDefinition {
  id: TemplateId;
  /** Customer-facing name, shown when choosing an aesthetic. */
  name: string;
  /** One sentence describing the look, for the template picker and the AI builder. */
  description: string;
  /** Colour variants a couple can choose between. The first is the default. */
  palettes: readonly { id: string; name: string }[];
  render: (props: TemplateProps) => ReactNode;
}
