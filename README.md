# ShaadiVerse

AI-first wedding technology for Pakistani and South Asian weddings. The first product is a
self-service wedding website builder: couples enter their wedding details, choose or
describe an aesthetic, personalise and preview their site, then publish it with a paid
package.

This repository currently contains **Milestone 1: the website engine and first template**.
Everything runs locally; there is no hosting, payment, paid API or domain configuration.

## Run it locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

- ShaadiVerse home: http://localhost:3000
- Sample wedding website: http://localhost:3000/w/zara-and-rayan

| Script                   | What it does                                           |
| ------------------------ | ------------------------------------------------------ |
| `npm run dev`            | Development server with hot reload                     |
| `npm run build`          | Production build (also validates every sample wedding) |
| `npm run check`          | Type check, lint and formatting check                  |
| `npm run format`         | Format all files with Prettier                         |
| `npm run images:samples` | Regenerate the placeholder photos for the sample sites |

## How the website engine works

Wedding **content** and website **design** never mix. A couple's site is a validated content
document plus the id of a template; the engine joins them at render time.

```
src/
├── content/                  Wedding content: what the couple tells us
│   ├── schema.ts             The content contract (Zod), with TypeScript types
│   ├── samples/              Fictional sample weddings
│   ├── repository.ts         Where content is loaded from (a database later)
│   └── derive.ts             Shared read-only views: events in order, date range…
├── templates/                Designs: how content is presented
│   ├── ids.ts                Every template id content may refer to
│   ├── registry.ts           Template catalogue: name, description, palettes
│   └── jharokha/             The first template (see below)
├── app/
│   ├── page.tsx              ShaadiVerse home (lists sample sites for now)
│   └── w/[slug]/page.tsx     The engine: load content by slug, render its template
├── components/brand/         ShaadiVerse brand mark and "Made with ShaadiVerse"
└── lib/                      Platform utilities (fonts, time-zone-aware dates)
```

- **Content** is plain data matching `weddingSiteSchema`. It is validated on load, so a
  broken sample fails the build with a readable error. This is the shape the onboarding
  flow and AI builder will write.
- **Templates** receive a validated `WeddingSite` and nothing else. They contain no couple-
  specific words or photos.
- **Times** are stored with their UTC offset and always shown in the wedding's time zone,
  so overseas guests see Pakistan time.

### Add a sample wedding

1. Copy `src/content/samples/zara-and-rayan.ts` and edit the content.
2. Add it to the `sources` list in `src/content/repository.ts`.
3. Put its photos in `public/samples/<slug>/`.
4. Visit `/w/<slug>`.

### Add a template

1. Add the id to `src/templates/ids.ts`.
2. Create `src/templates/<id>/` with a component that takes `TemplateProps`.
3. Register it in `src/templates/registry.ts` and import its `theme.css` in
   `src/app/globals.css`.

## Template 1: Jharokha

An evening under the shaadi lights, composed like a shaadi card and symmetric like a Mughal
façade.

- **Signature:** the hero photo seen through a cusped Mughal arch traced in gold (geometry
  in `arch.ts`). On load the arch is drawn, then the photo and names appear. Reduced-
  motion preferences are respected.
- **Colour (Kattha palette):** henna-stain maroon night `#33101A`, gota gold `#D4B06A`,
  rose-water paper `#FBF4F1`, bridal red `#9E1F33`. Palettes swap only `--jh-*`
  variables in `theme.css`.
- **Type:** Bodoni Moda for names and headings, Gulzar Nastaliq for Urdu, Jost for text.
- **Cultural details:** optional Bismillah, bilingual headings, parents' names as on a
  card, scalloped _jhalar_ (shamiana valance) between sections, a faint jaali lattice, and
  the footer's "آپ کی آمد کے منتظر".

## Placeholder imagery

Stock-photo hosts are not reachable from the current development environment, so the sample
site uses procedurally rendered "photographs" made by `scripts/generate-sample-images.mjs`.
Replace them with real, licensed photos by dropping files into `public/samples/<slug>/` and
updating the sample's content file.

## Known limitations

- Unknown wedding addresses show the not-found page with `noindex`, but with HTTP status
  200: with Cache Components the page shell streams before the lookup runs. A true 404
  will come from request-time routing when custom domains are added.

## Milestone 1 progress

- [x] Project foundation: Next.js 16, TypeScript, Tailwind CSS 4
- [x] Content engine: schema, fictional sample wedding, template registry, `/w/[slug]`
- [x] Jharokha: hero with names and photo, countdown, story, ShaadiVerse branding
- [ ] Events programme: dates, times, venues, map links, dress codes
- [ ] RSVP interface
- [ ] Photo gallery
- [ ] Second sample wedding to prove the engine
- [ ] Mobile and accessibility QA
- [ ] Developer documentation pass
