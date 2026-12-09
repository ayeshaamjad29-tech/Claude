import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { celebrationDates, coupleNames } from "@/content/derive";
import { getWeddingSite, listWeddingSites } from "@/content/repository";
import { getTemplate } from "@/templates/registry";

/**
 * The website engine: look up a couple's content by slug, then hand it to the
 * template they chose. This route knows nothing about any particular design.
 */

/*
 * Every published site is fully pre-rendered. A link to an address that isn't
 * pre-rendered waits for the whole page rather than showing a shell first, so
 * a wedding page never flashes a placeholder; that is a deliberate block.
 */
export const instant = false;

export async function generateStaticParams() {
  const sites = await listWeddingSites();
  return sites.map((site) => ({ slug: site.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/w/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const site = await getWeddingSite(slug);
  if (!site) return {};

  const names = coupleNames(site);
  const dates = celebrationDates(site);
  return {
    title: { absolute: `${names} | ${dates}` },
    description: `${site.invitation.message} ${site.city}, ${dates}.`,
    // Only paid, published sites should be discoverable by search engines.
    robots: site.status === "published" ? undefined : { index: false, follow: false },
    openGraph: {
      title: names,
      description: `${site.city}, ${dates}`,
      images: [{ url: site.hero.photo.src, alt: site.hero.photo.alt }],
    },
  };
}

export default async function WeddingSitePage({ params }: PageProps<"/w/[slug]">) {
  const { slug } = await params;
  const site = await getWeddingSite(slug);
  if (!site) notFound();

  const Template = getTemplate(site.design.templateId).render;
  return <Template site={site} />;
}
