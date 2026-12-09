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
- Sample wedding websites:
  - http://localhost:3000/w/zara-and-rayan: Lahore, four events, Kattha palette
  - http://localhost:3000/w/mahnoor-and-hamza: Karachi, Nikkah and Walima only, no story,
    Firozi palette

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
├── rsvp/                     Guest lists, invitation codes and replies (private)
│   ├── schema.ts             Guest list and reply contracts
│   ├── samples/              Fictional guest lists
│   ├── guest-lists.ts        Where guest lists are loaded from (server only)
│   ├── actions.ts            Server Actions: find an invitation, send a reply
│   └── useRsvp.ts            The RSVP flow without presentation, for any template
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

### RSVP and invitation codes

Each household on the guest list gets a six-character code (no look-alike characters such
as 0/O or 1/I), a guest limit, and the events it is invited to, so a family-only Nikkah
can be left off some invitations.

- Guests reply with their code, or open a personalised link such as
  `/w/zara-and-rayan?invite=K7M2QD` that is ready to share on WhatsApp. The ShaadiVerse
  home page lists the sample links.
- The guest list never reaches the browser. Looking up a code returns only that
  household's invitation, and every reply is checked again on the server against it.
- Replies are not stored yet. Until the database arrives they are printed in the server
  log as `[rsvp] …` lines.

### Add a sample wedding

1. Copy `src/content/samples/zara-and-rayan.ts` and edit the content.
2. Add it to the `sources` list in `src/content/repository.ts`.
3. Put its photos in `public/samples/<slug>/`.
4. Optionally, add a guest list in `src/rsvp/samples/` and register it in
   `src/rsvp/guest-lists.ts`.
5. Visit `/w/<slug>`.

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
- **Palettes:** _Kattha_ (the default): henna-stain maroon night `#33101A`, gota gold
  `#D4B06A`, rose-water paper `#FBF4F1`, bridal red `#9E1F33`. _Firozi_: the deep teal
  and turquoise of Multani kashi tiles, `#0B3034` and `#0B6E72`, on ivory `#F5F3EC`. A
  palette only reassigns the `--jh-*` variables in `theme.css`; its id is listed in
  `src/templates/ids.ts` so content can't name a palette the template doesn't have.
- **Names that fit:** the couple's names are sized from their length and the space
  available, so they never break mid-word. On phones, a long pair stacks vertically.
- **Type:** Bodoni Moda for names and headings, Gulzar Nastaliq for Urdu, Jost for text.
- **Cultural details:** optional Bismillah, bilingual headings, parents' names as on a
  card, scalloped _jhalar_ (shamiana valance) between sections, a faint jaali lattice, and
  the footer's "آپ کی آمد کے منتظر".
- **Event moods:** each event is a full-width band in its traditional colours: henna
  green and marigold for the Mehndi, ivory for the Nikkah, red and gold for the Baraat,
  dusk blue for the Walima. The band is chosen by the event's `kind`, so content never
  carries colours of its own, apart from the dress-code swatches.

## Placeholder imagery

Stock-photo hosts are not reachable from the current development environment, so the sample
site uses procedurally rendered "photographs" made by `scripts/generate-sample-images.mjs`.
Replace them with real, licensed photos by dropping files into `public/samples/<slug>/` and
updating the sample's content file.

## Known limitations

- RSVP replies are validated but not saved (see above).
- Invitation lookups are not rate-limited yet; add this before going live so codes
  cannot be guessed by brute force.
- Unknown wedding addresses show the not-found page with `noindex`, but with HTTP status
  200: with Cache Components the page shell streams before the lookup runs. A true 404
  will come from request-time routing when custom domains are added.

## Milestone 1 progress

- [x] Project foundation: Next.js 16, TypeScript, Tailwind CSS 4
- [x] Content engine: schema, fictional sample wedding, template registry, `/w/[slug]`
- [x] Jharokha: hero with names and photo, countdown, story, ShaadiVerse branding
- [x] Events programme: dates, times, venues, map links, dress codes
- [x] RSVP with family invitation codes and personalised links
- [x] Photo gallery with a full-screen viewer
- [x] Second sample wedding to prove the engine
- [ ] Mobile and accessibility QA
- [ ] Developer documentation pass
