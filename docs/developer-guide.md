# Developer guide

How the ShaadiVerse website engine fits together, the rules that keep it reusable, and
step-by-step recipes for the changes you will make most often. For what each content field
means, see the [content field reference](reference/content-fields.md); for how to write good
content, see the [content guide](content-guide.md).

## The idea in one paragraph

A wedding website is **content** (a validated `WeddingSite` document: names, events,
photos, RSVP settings) plus a **design** (a template id and a palette). The engine looks
up the content by its address in the database, validates it, and hands it to the chosen
template, which
renders the whole site from that document alone. Nothing about a particular couple ever
lives in template code, and nothing about presentation lives in content. That separation
is what lets a self-service builder, and later an AI builder, create any number of sites
without code changes.

```
            ┌──────────────────────────┐        ┌─────────────────────────────┐
 /w/[slug]  │ content/repository.ts    │        │ templates/registry.ts        │
 ─────────▶ │ getWeddingSite(slug)     │──────▶ │ getTemplate(design.template) │──▶ HTML
            │ validates with schema.ts │  site  │ render({ site })             │
            └────────────┬─────────────┘        └─────────────────────────────┘
                         │                                │ RSVP form (browser)
            ┌────────────▼─────────────┐   Server Actions  ▼
            │ db/ (SQLite in .data/)   │ ◀──── rsvp/: lookupInvitation / sendRsvp
            │ sites, invitations,      │       (guest lists, replies, attempt limits;
            │ replies, code attempts   │        server only)
            └──────────────────────────┘
```

## Where things live

| Path                         | What it is                                                                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/schema.ts`      | The content contract (Zod). Also the source of every field's label and help text.                                                             |
| `src/content/repository.ts`  | Reads published sites from the database, cached so wedding pages stay static.                                                                 |
| `src/content/derive.ts`      | Read-only views every template needs: events in order, the couple's names, the date range, the countdown event.                               |
| `src/content/samples/`       | Fictional sample weddings.                                                                                                                    |
| `src/rsvp/`                  | Guest lists and replies: schema, samples, server-only reads and writes, attempt limits, Server Actions, and `useRsvp`.                        |
| `src/db/`                    | The local SQLite database: connection, migrations, and the seeding of sample weddings and guest lists.                                        |
| `src/builder/`               | The self-service builder: the draft contract, progress checks, draft-to-site conversion, photos, preview links, presets and the step screens. |
| `src/templates/ids.ts`       | Every template id and its palette ids. Content may only name these.                                                                           |
| `src/templates/catalogue.ts` | Each template's name, description and palettes with swatches: plain data for the design picker and the AI builder.                            |
| `src/templates/registry.ts`  | The catalogue plus the component that renders each template.                                                                                  |
| `src/templates/jharokha/`    | The first template. `theme.css` holds its tokens and palettes; `components/` its sections.                                                    |
| `src/app/w/[slug]/page.tsx`  | The engine route: load content, set metadata, render the template. Knows nothing about any design.                                            |
| `src/app/page.tsx`           | The ShaadiVerse home. During development it lists the samples and their invitation links.                                                     |
| `src/app/build/`             | Builder routes: the start page, `[key]/(editor)/[step]` for each step, `[key]/preview` for the live preview, and `[key]/upload` for photos.   |
| `src/app/p/[key]/`           | A family preview link: the draft as guests will see it, read-only, with a banner.                                                             |
| `src/app/media/`             | Serves photos uploaded in the builder from `.data/uploads/`.                                                                                  |
| `src/lib/`                   | Platform helpers: time-zone-aware date formatting, map links, brand fonts.                                                                    |
| `scripts/`                   | Placeholder image generator, content reference generator, and the RSVP replies summary.                                                       |
| `tests/e2e/`                 | Browser tests: accessibility, layout, RSVP, gallery and builder (Playwright with axe).                                                        |
| `docs/reference/`            | Generated: the content field reference and JSON Schemas. Never edit by hand.                                                                  |

## Rules that keep the engine reusable

1. **Templates are presentation only.** A template receives a validated `WeddingSite` and
   nothing else. No couple's words, names or photos in template code; anything a couple
   might change is a content field. Derived values (sorted events, date ranges) come from
   `src/content/derive.ts` so every template agrees.
2. **Content carries meaning, not styling.** Events have a `kind` (Mehndi, Baraat…) and the
   template decides what that looks like. The only colours in content are dress-code
   swatches, because they describe clothes, not the page.
3. **Times are unambiguous.** Every time is stored with its UTC offset and shown in the
   wedding's `timeZone` with `Intl` (see `src/lib/datetime.ts`). Never format with the
   server's or the guest's local time zone: a guest in Toronto must still see Lahore time.
4. **Guest data stays on the server.** Everything in `src/db/` and the RSVP data modules
   starts with `import "server-only"`. The browser only ever receives the one invitation
   matching a code (and that household's own earlier reply), the server re-checks every
   reply against it, and codes that match nothing count towards a limit
   (`src/rsvp/attempts.ts`: 10 misses in 15 minutes per wedding and client, with the
   client's address stored only as a hash).
5. **Pages stay static.** Wedding pages are pre-rendered at build time. Anything that
   depends on the visitor (the countdown, the `?invite=` code) is read in the browser
   after hydration. Don't use `useSearchParams` on these pages: it makes React replace the
   server-rendered markup on hydration, which once threw away codes that guests on slow
   connections had already typed.
6. **Accessible by default.** WCAG 2.2 AA is the floor: text contrast of at least 4.5:1 in
   every palette, a visible focus ring on every control, controls at least 24 × 24 px,
   state never shown by colour alone (Windows high contrast mode removes backgrounds),
   `prefers-reduced-motion` respected, and Urdu marked up with `lang="ur" dir="rtl"`.
   `npm run test:e2e` checks much of this automatically.

## The builder

The builder writes the same content the samples are made of, so templates need nothing
special to support it.

```
 /build/[key]/couple …   form (client)  ──700 ms after typing──▶  saveSection(key, section, value)
        │                     │                                        │  validates the section
        │                     │ postMessage "refresh"                  ▼  sites.draft (JSON)
        ▼                     ▼
 /build/[key]/preview   PreviewBridge ─▶ router.refresh() ─▶ previewSite(draft) ─▶ template, mode "preview"
```

- **Drafts are lenient.** `src/builder/draft.ts` accepts half-finished input (empty
  names, an event with no date) so every keystroke can be saved. Each section (couple,
  events, words, rsvp, design) is saved on its own, so two steps never overwrite each
  other. Dates and times are stored as the couple typed them, in the wedding's time zone.
- **Stand-ins for the preview.** `draftToSite` in `to-site.ts` turns a draft into a
  `WeddingSite`, filling gaps with labelled stand-ins ("Venue to be announced") so the
  preview always renders. With `placeholders: false` it adds none, and a complete draft
  must then pass `weddingSiteSchema`: that is the publishing check.
- **What's missing.** `draftIssues` in `progress.ts` lists what each step still needs,
  each with the id of the field to focus. It has no dependencies, so the browser runs it
  as the couple types and the server can run the same check before publishing.
- **Secret links instead of accounts.** A draft is opened by a 128-bit key in the address
  (`/build/<key>/…`); only its SHA-256 hash is stored. Builder pages are `noindex` and
  send no referrer to other sites. Accounts arrive with publishing and payment.
- **Labels come from the schema.** Field labels and help text are read from the content
  schema's `.meta` on the server (`copy.ts`), so the builder, the field reference and a
  future AI builder describe each field the same way.
- **Photos are uploaded first, then added.** `POST /build/<key>/upload` processes a photo
  (`media.ts`: upright, at most 2400 px, JPEG in sRGB, all metadata removed), stores it
  in `.data/uploads/<site>/<photo>.jpg` with a row in `media`, and returns it. The
  browser then adds it to the draft's `photos` section, which autosaves like any other.
  Saving checks every photo against `media` for that site and takes its address and
  size from there, so a draft can never point at another couple's photo. The browser
  shrinks photos before sending them, to spare mobile data. Photos are served by
  `src/app/media` with immutable caching (an address never changes) and `noindex`.
- **Family preview links** open `/p/<key>`: the draft, read-only, with a banner. The key
  is an HMAC of the edit key and a version number (`preview-links.ts`), so the builder
  can always show the current link while the database stores only its hash. Making a
  new link raises the version, which retires the old one; turning it off clears the
  hash.
- **The preview is the real template**, rendered at 390 px in an iframe with
  `mode="preview"`: the RSVP section shows an explanation instead of a working form.
  Sections carry `data-section` attributes so the preview scrolls to the part of the
  site each step edits.

## Recipes

### Add a sample wedding

1. Copy `src/content/samples/mahnoor-and-hamza.ts` (the shorter sample) and edit it.
   Your editor checks its shape as you type, thanks to
   `satisfies WeddingSiteInput`.
2. Add it to `sampleSites` in `src/db/seed.ts`. Samples are copied into the database
   when the app starts, and again whenever a sample file changes during `npm run dev`.
3. Put its photos in `public/samples/<slug>/`, or generate placeholders by adding scenes to
   `scripts/generate-sample-images.mjs` and running `npm run images:samples`.
4. Optionally add a guest list (below).
5. Run `npm run dev` and open `/w/<slug>`. `npm run build` fails with a readable message if
   anything is invalid.
6. Add the sample to `samples` in `tests/e2e/fixtures.ts` so the browser tests cover it.

### Add a guest list

1. Create `src/rsvp/samples/<slug>.ts` exporting a `GuestListInput`: the site's slug and one
   invitation per household (code, how they are addressed, side, optional guest limit,
   the ids of the events they are invited to).
2. Add it to `sampleGuestLists` in `src/db/seed.ts`.
3. Codes are six characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` and unique within a
   wedding. Loading fails loudly if a code repeats or an invitation names an unknown
   event.

Each household's personal link is `/w/<slug>?invite=<CODE>`.

### Add a colour palette to Jharokha

1. Add its id to `templatePaletteIds.jharokha` in `src/templates/ids.ts`.
2. Describe it in `jharokhaPalettes` in `src/templates/catalogue.ts`: a customer-facing
   name, one line on its mood, and its main colours for the builder's swatches.
   TypeScript fails until every id is described. The design step lists it at once.
3. In `src/templates/jharokha/theme.css`, add a
   `.jharokha[data-palette="<id>"] { … }` block that reassigns the `--jh-*` variables.
4. Check contrast for the same pairs as the existing palettes (text on night, muted text
   on night and night-raised, gold on night, ink and muted ink on paper, gold-ink on paper,
   error on paper, white on accent and accent-hover). Every pair must reach 4.5:1.
5. Use it in a sample (`design.palette`) and run `npm run test:e2e`: the axe scans check
   contrast on every section.

### Add a template

1. Add the id and its palette ids to `src/templates/ids.ts`.
2. Create `src/templates/<id>/` with a component that takes `TemplateProps` and renders the
   whole site: hero, story, events, gallery, RSVP, footer with
   `<MadeWithShaadiVerse />`. Sections whose content is optional (`story`, `gallery`,
   `closing`, `invitation.invocation`) must render well when it is missing.
3. Keep design tokens in the template's own `theme.css`, scoped to its root class, and
   import it in `src/app/globals.css`. Load fonts with `next/font` in the template folder
   and apply their variables on the template's root element, so other templates don't
   download them.
4. For the RSVP, call `useRsvp({ siteSlug, initialCode })` from `src/rsvp/useRsvp.ts`. It
   handles code lookup, answers, validation and sending; the template supplies only the
   markup. Read `initialCode` from the address after hydration, as Jharokha's `RsvpForm`
   does.
5. Describe it in `src/templates/catalogue.ts` (name, one-sentence description, palettes
   with swatches) and register its component in `src/templates/registry.ts`. The
   description appears in the builder's design step and is given to the AI builder.
   Mark its sections with `data-section` so the builder's preview can scroll to them,
   and honour `mode="preview"` for anything that needs a published site.
6. Point a sample at it and extend `tests/e2e/layout.spec.ts`, whose name checks use
   Jharokha's `.jh-name` class.

### Add or change a content field

1. Add it to `src/content/schema.ts` with `.meta({ title, description })`: a short label
   and one or two sentences of help, written for the person filling it in.
2. Run `npm run docs:content` to regenerate the field reference and JSON Schemas, and
   commit them. `npm run check` fails until you do.
3. Update the samples and every template that should show it.
4. Once real customers' content is stored, a change that makes an optional field required,
   or renames one, also needs a migration for existing sites.

## Where future work plugs in

| Future piece                  | Where it connects                                                                                                                         |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Hosted database               | Replace `src/db/` and the SQL in the repositories (`src/content/repository.ts`, `src/rsvp/*.ts`); keep their functions and validation.    |
| Couple's guest dashboard      | `getGuestList` and `currentReplies` in `src/rsvp/`; until then, `npm run rsvp:replies -- <slug>`.                                         |
| Hosting behind a proxy        | `clientKey` in `src/rsvp/attempts.ts` trusts the last `X-Forwarded-For` entry; make sure the host's proxy sets it.                        |
| Builder: design and photos    | New sections in `src/builder/draft.ts` (`design` exists; `photos` is planned), steps in `steps.ts` and `StepForm.tsx`, and `draftToSite`. |
| Publishing                    | Run `draftToSite(draft, { placeholders: false })` and `weddingSiteSchema`, then write `sites.published` and a slug.                       |
| AI builder                    | Give the model the JSON Schema and the registry's template descriptions; validate its output with `weddingSiteSchema`.                    |
| Paid publishing               | The `status` field: `preview` is shareable but not indexed; `published` is live and indexable.                                            |
| Custom domains and a true 404 | Request-time routing (Next.js `proxy.ts`) that maps a domain or address to a slug before rendering.                                       |

## Next.js 16 in this project

This is a newer Next.js than most tutorials describe; read the guides in
`node_modules/next/dist/docs/` before relying on memory (see `AGENTS.md`). Things that
matter here:

- **Cache Components** is on (`cacheComponents` in `next.config.ts`). Wedding pages are
  pre-rendered from `generateStaticParams`; `dynamicParams` is not available, which is
  why the very first request for an unknown address streams with status 200.
- **Route types** such as `PageProps<"/w/[slug]">` are generated by `next typegen`, which
  `npm run typecheck` runs first.
- `params` is a `Promise`; await it.
- **Database reads and caching.** `node:sqlite` is synchronous, so Next.js can't tell a
  query from a constant. Reads that should be part of a static page use `'use cache'`
  with `cacheTag` (see `src/content/repository.ts`); after changing that data, call
  `updateTag` from the Server Action. Reads that must be fresh on every request call
  `await io()` from `next/cache` first and sit inside `<Suspense>`.
- Node prints `ExperimentalWarning: SQLite is an experimental feature` once per process.
  It is expected: the API is stable enough for local development, and production will
  use a hosted database.
- `next/image` uses `preload` and `fetchPriority="high"` for the hero instead of the
  deprecated `priority`.
- Server Actions called from event handlers run inside `startTransition`, and React runs
  them one at a time.

## Checks to run

| Command                | What it does                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| `npm run check`        | Types, lint, formatting, and whether the generated content reference is up to date. Fast; run often. |
| `npm run build`        | Production build; validates every sample wedding and guest list.                                     |
| `npm run test:e2e`     | Builds, starts on port 3100 and runs the browser tests as a phone and a desktop.                     |
| `npm run docs:content` | Regenerates `docs/reference/` from the schemas.                                                      |
| `npm run rsvp:replies` | Summarises a wedding's replies from the local database: `npm run rsvp:replies -- zara-and-rayan`.    |
