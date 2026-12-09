import Link from "next/link";
import { ShaadiVerseMark } from "@/components/brand/ShaadiVerseMark";
import { celebrationDates, coupleNames } from "@/content/derive";
import { listSampleSites } from "@/content/repository";
import type { WeddingSite } from "@/content/schema";
import { invitationPath } from "@/rsvp/codes";
import { getGuestList } from "@/rsvp/guest-lists";
import { getTemplate } from "@/templates/registry";

/**
 * ShaadiVerse home. During development it lists the sample wedding websites;
 * the customer-facing landing page and builder come in later milestones.
 */
/** "Jharokha template, Firozi turquoise" */
function designName(site: WeddingSite) {
  const template = getTemplate(site.design.templateId);
  const palette =
    template.palettes.find((option) => option.id === site.design.palette) ??
    template.palettes[0];
  return `${template.name} template, ${palette.name}`;
}

export default async function Home() {
  const sites = await listSampleSites();
  const guestLists = await Promise.all(sites.map((site) => getGuestList(site.slug)));
  const guestBooks = sites
    .map((site, index) => ({ site, invitations: guestLists[index]?.invitations ?? [] }))
    .filter(({ invitations }) => invitations.length > 0);

  return (
    <main className="min-h-dvh bg-sv-indigo text-sv-pearl">
      <div className="mx-auto max-w-3xl px-6 py-14 sm:py-24">
        <div className="flex items-center gap-3">
          <ShaadiVerseMark className="size-9 text-sv-gold" />
          <span className="font-brand text-3xl leading-none">ShaadiVerse</span>
        </div>

        <h1 className="mt-14 max-w-[20ch] font-brand text-4xl leading-[1.15] sm:text-5xl">
          One wedding website for every function, from Mehndi to Walima.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-sv-pearl/75">
          Add your events, pick a look, and share a single link with every guest, wherever
          they are travelling from.
        </p>
        <Link
          href="/build"
          className="mt-8 inline-flex min-h-12 items-center rounded-full bg-sv-gold px-7 text-lg font-medium text-sv-ink transition-colors hover:bg-[#ecc576]"
        >
          Create your wedding website
        </Link>

        <section aria-labelledby="samples" className="mt-16">
          <h2 id="samples" className="text-base text-sv-pearl/70">
            Sample websites, made with fictional weddings
          </h2>
          <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
            {sites.map((site) => (
              <li key={site.id}>
                <Link
                  href={`/w/${site.slug}`}
                  className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <span className="font-brand text-2xl group-hover:text-sv-gold">
                    {coupleNames(site)}
                  </span>
                  <span className="text-sm text-sv-pearl/70">
                    {site.city}, {celebrationDates(site)}. {designName(site)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {guestBooks.length > 0 ? (
          <section aria-labelledby="invitations" className="mt-14">
            <h2 id="invitations" className="text-base text-sv-pearl/70">
              Reply as a sample guest. Each link opens the RSVP for one household.
            </h2>
            {guestBooks.map(({ site, invitations }) => (
              <div key={site.id} className="mt-6">
                <h3 className="font-brand text-xl">{coupleNames(site)}</h3>
                <ul className="mt-2 divide-y divide-white/10 border-y border-white/10">
                  {invitations.map((invitation) => (
                    <li key={invitation.code}>
                      <Link
                        href={invitationPath(site.slug, invitation.code)}
                        className="group flex items-baseline justify-between gap-6 py-4"
                      >
                        <span className="group-hover:text-sv-gold">
                          {invitation.household}
                        </span>
                        <span className="text-sm text-sv-pearl/70">
                          <span className="sr-only">Code </span>
                          {invitation.code}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ) : null}
      </div>
    </main>
  );
}
