# Developer guide

How the ShaadiVerse website engine fits together, the rules that keep it reusable, and
step-by-step recipes for the changes you will make most often. For what each content field
means, see the [content field reference](reference/content-fields.md); for how to write good
content, see the [content guide](content-guide.md).

## The idea in one paragraph

A wedding website is **content** (a validated `WeddingSite` document: names, events,
photos, RSVP settings) plus a **design** (a template id and a palette). The engine looks
up the content by its address, validates it, and hands it to the chosen template, which
renders the whole site from that document alone. Nothing about a particular couple ever
lives in template code, and nothing about presentation lives in content. That separation
is what lets a self-service builder, and later an AI builder, create any number of sites
without code changes.

```
            ┌──────────────────────────┐        ┌─────────────────────────────┐
 /w/[slug]  │ content/repository.ts    │        │ templates/registry.ts        │
 ─────────▶ │ getWeddingSite(slug)     │──────▶ │ getTemplate(design.template) │──▶ HTML
            │ validates with schema.ts │  site  │ render({ site })             │
            └──────────────────────────┘        └─────────────────────────────┘
                                                          │ RSVP form (browser)
            ┌──────────────────────────┐   Server Actions  ▼
            │ rsvp/guest-lists.ts      │ ◀──────── lookupInvitation / sendRsvp
            │ (server only)            │
            └──────────────────────────┘
```

## Where things live

| Path                        | What it is                                                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/schema.ts`     | The content contract (Zod). Also the source of every field's label and help text.                                                 |
| `src/content/repository.ts` | Where content comes from. The only file that changes when content moves to a database.                                            |
| `src/content/derive.ts`     | Read-only views every template needs: events in order, the couple's names, the date range, the countdown event.                   |
| `src/content/samples/`      | Fictional sample weddings.                                                                                                        |
| `src/rsvp/`                 | Guest lists and replies: schema, samples, server-only loading, Server Actions, and `useRsvp`, the RSVP flow without presentation. |
| `src/templates/ids.ts`      | Every template id and its palette ids. Content may only name these.                                                               |
| `src/templates/registry.ts` | The template catalogue: name, description and palettes for the template picker, and the component that renders.                   |
| `src/templates/jharokha/`   | The first template. `theme.css` holds its tokens and palettes; `components/` its sections.                                        |
| `src/app/w/[slug]/page.tsx` | The engine route: load content, set metadata, render the template. Knows nothing about any design.                                |
| `src/app/page.tsx`          | The ShaadiVerse home. During development it lists the samples and their invitation links.                                         |
| `src/lib/`                  | Platform helpers: time-zone-aware date formatting, map links, brand fonts.                                                        |
| `scripts/`                  | Placeholder image generator and the content reference generator.                                                                  |
| `tests/e2e/`                | Browser tests: accessibility, layout, RSVP and gallery (Playwright with axe).                                                     |
| `docs/reference/`           | Generated: the content field reference and JSON Schemas. Never edit by hand.                                                      |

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
4. **Guest data stays on the server.** `src/rsvp/guest-lists.ts` starts with
   `import "server-only"`. The browser only ever receives the one invitation matching a
   code, and the server re-checks every reply against it.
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

## Recipes

### Add a sample wedding

1. Copy `src/content/samples/mahnoor-and-hamza.ts` (the shorter sample) and edit it.
   Your editor checks its shape as you type, thanks to
   `satisfies WeddingSiteInput`.
2. Add it to the `sources` list in `src/content/repository.ts`.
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
2. Add it to `sources` in `src/rsvp/guest-lists.ts`.
3. Codes are six characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` and unique within a
   wedding. Loading fails loudly if a code repeats or an invitation names an unknown
   event.

Each household's personal link is `/w/<slug>?invite=<CODE>`.

### Add a colour palette to Jharokha

1. Add its id to `templatePaletteIds.jharokha` in `src/templates/ids.ts`.
2. Give it a customer-facing name in `jharokhaPaletteNames` in
   `src/templates/registry.ts`. TypeScript fails until every id has a name.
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
5. Register it in `src/templates/registry.ts` with a name and a one-sentence description:
   these appear in the template picker and are given to the AI builder.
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
| Database for content          | Replace the bundled samples in `src/content/repository.ts`; keep the same functions and validation.                                       |
| Saved RSVP replies            | `sendRsvp` in `src/rsvp/actions.ts` (currently logs `[rsvp]` lines), and guest lists in `src/rsvp/guest-lists.ts`.                        |
| Rate limiting                 | Around `lookupInvitation` and `sendRsvp`, keyed by site and client, before launch.                                                        |
| Self-service builder form     | Generate fields from the schema's `title` and `description`, or from `docs/reference/wedding-site.schema.json`; validate with the schema. |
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
