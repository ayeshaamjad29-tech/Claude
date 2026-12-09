import type { ReactNode } from "react";
import type { WeddingSite } from "@/content/schema";
import type { TemplateInfo } from "./catalogue";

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

/** A template's description (see catalogue.ts) and the component that renders it. */
export interface TemplateDefinition extends TemplateInfo {
  render: (props: TemplateProps) => ReactNode;
}
