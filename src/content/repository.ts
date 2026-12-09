import { z } from "zod";
import { weddingSiteSchema, type WeddingSite, type WeddingSiteInput } from "./schema";
import { mahnoorAndHamza } from "./samples/mahnoor-and-hamza";
import { zaraAndRayan } from "./samples/zara-and-rayan";

/**
 * Where wedding content comes from.
 *
 * For now this reads the fictional sample files bundled with the app. When
 * customers can create sites, only this module changes: it will read from a
 * database instead, and every page and template keeps working unchanged.
 */
const sources: readonly WeddingSiteInput[] = [zaraAndRayan, mahnoorAndHamza];

function parse(input: WeddingSiteInput): WeddingSite {
  const result = weddingSiteSchema.safeParse(input);
  if (!result.success) {
    throw new Error(
      `Wedding content "${input.slug}" is invalid:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

export async function getWeddingSite(slug: string): Promise<WeddingSite | null> {
  const input = sources.find((site) => site.slug === slug);
  return input ? parse(input) : null;
}

export async function listWeddingSites(): Promise<WeddingSite[]> {
  return sources.map(parse);
}
