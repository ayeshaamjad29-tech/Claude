import type { ReactNode } from "react";
import type { WeddingSite } from "@/content/schema";
import type { TemplateId } from "./ids";

/** Every template is a component that renders a whole site from content alone. */
export interface TemplateProps {
  site: WeddingSite;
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
