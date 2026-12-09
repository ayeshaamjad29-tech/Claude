# ShaadiVerse

AI-first wedding technology for Pakistani and South Asian weddings. The first product is a
self-service wedding website builder: couples enter their wedding details, choose or
describe an aesthetic, personalise and preview their site, then publish it with a paid
package.

This repository currently contains **Milestone 1: the website engine and first template**.
Everything runs locally; there is no hosting, payment, paid API or domain configuration.

## Run it locally

Requires Node.js 22.13 or newer (for its built-in SQLite).

```bash
npm install
npm run dev
```

- ShaadiVerse home: http://localhost:3000
- Sample wedding websites:
  - http://localhost:3000/w/zara-and-rayan: Lahore, four events, Kattha palette
  - http://localhost:3000/w/mahnoor-and-hamza: Karachi, Nikkah and Walima only, no story,
    Firozi palette

| Script                   | What it does                                                |
| ------------------------ | ----------------------------------------------------------- |
| `npm run dev`            | Development server with hot reload                          |
| `npm run build`          | Production build (also validates every sample wedding)      |
| `npm run check`          | Types, lint, formatting, and that docs/reference is current |
| `npm run format`         | Format all files with Prettier                              |
| `npm run images:samples` | Regenerate the placeholder photos for the sample sites      |
| `npm run docs:content`   | Regenerate the content field reference and JSON Schemas     |
| `npm run rsvp:replies`   | Summarise replies: `npm run rsvp:replies -- zara-and-rayan` |
| `npm run test:e2e`       | Build, then run the browser tests (see Quality checks)      |

## How the website engine works

Wedding **content** and website **design** never mix. A couple's site is a validated content
document plus the id of a template; the engine joins them at render time.

```
src/
├── content/                  Wedding content: what the couple tells us
│   ├── schema.ts             The content contract (Zod), with TypeScript types
│   ├── samples/              Fictional sample weddings
│   ├── repository.ts         Reads published sites from the database (cached)
│   └── derive.ts             Shared read-only views: events in order, date range…
├── rsvp/                     Guest lists, invitation codes and replies (private)
│   ├── schema.ts             Guest list and reply contracts
│   ├── samples/              Fictional guest lists
│   ├── guest-lists.ts        Guest lists from the database (server only)
│   ├── replies.ts            Saved replies; a household's latest is its answer
│   ├── attempts.ts           Limits how many wrong codes a client can try
│   ├── actions.ts            Server Actions: find an invitation, send a reply
│   └── useRsvp.ts            The RSVP flow without presentation, for any template
├── templates/                Designs: how content is presented
│   ├── ids.ts                Every template id content may refer to
│   ├── registry.ts           Template catalogue: name, description, palettes
│   └── jharokha/             The first template (see below)
├── app/
│   ├── page.tsx              ShaadiVerse home (lists sample sites for now)
│   └── w/[slug]/page.tsx     The engine: load content by slug, render its template
├── db/                       Local SQLite database: connection, migrations, samples
├── components/brand/         ShaadiVerse brand mark and "Made with ShaadiVerse"
└── lib/                      Platform utilities (fonts, time-zone-aware dates)
docs/                         Guides, and the generated content reference
scripts/                      Placeholder images; content reference generator
tests/e2e/                    Browser tests: accessibility, layout, RSVP, gallery
```

- **Content** is plain data matching `weddingSiteSchema`. It is validated on load, so a
  broken sample fails the build with a readable error. This is the shape the onboarding
  flow and AI builder will write.
- **Templates** receive a validated `WeddingSite` and nothing else. They contain no couple-
  specific words or photos.
- **Times** are stored with their UTC offset and always shown in the wedding's time zone,
  so overseas guests see Pakistan time.

- **RSVP** works with per-household invitation codes: each household sees only the events
  it is invited to, up to its guest limit, and the guest list never reaches the browser.
  Replies are saved; a household that comes back sees its answers and can change them.
  After ten codes that match nothing, a device waits 15 minutes, so codes can't be
  guessed. Try the sample links on the home page, such as
  `/w/zara-and-rayan?invite=K7M2QD`, then `npm run rsvp:replies -- zara-and-rayan`.

## Local data

Everything is stored in one SQLite file, `.data/shaadiverse.sqlite`, created on first run
(the folder is ignored by git). The sample weddings and guest lists are copied in from
`src/content/samples` and `src/rsvp/samples` each time the app starts. To start afresh,
stop the server and delete the `.data` folder. Set `SHAADIVERSE_DATA_DIR` to keep the data
somewhere else; the browser tests use `.data/e2e`, so they never touch your own replies.

## Documentation

- [Developer guide](docs/developer-guide.md): architecture, the rules that keep the engine
  reusable, and recipes for adding a sample wedding, a guest list, a palette, a template
  or a content field.
- [Content guide](docs/content-guide.md): how to write a wedding's content well: names,
  dates and offsets, venues, dress codes, photos, guest lists, and a checklist before
  sharing a preview.
- [Content field reference](docs/reference/content-fields.md): every field, generated from
  the schemas, with [JSON Schemas](docs/reference/) for the builder form and AI builder.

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

## Quality checks

`npm run test:e2e` builds and starts the site on port 3100 (or reuses a server already
running there) and checks both sample weddings in Chromium, as a Pixel 7 phone and as a
desktop browser. The first time on a new machine, install the
browser with `npx playwright install chromium`.

- **Accessibility:** automated WCAG 2.2 AA scans (axe) of every page state: the full
  site, the RSVP form with errors, the RSVP confirmation and the photo viewer. Also
  checks that every control is at least 24 × 24 px and that keyboard focus is always
  visible.
- **Mobile layout:** no sideways scrolling from 320 px phones to 1920 px screens, including
  200% and 400% zoom; the couple's names never break mid-word; Urdu renders in Nastaliq.
- **RSVP:** code entry and errors, unanswered events, guest limits, confirmation, saved
  replies shown again on return, the limit on wrong codes, personal links, codes scoped
  to their own wedding, and slow connections (a code typed or sent before the page's
  JavaScript has loaded still works).
- **Gallery:** the viewer's keys, buttons, swipe, closing and focus return.

Checked by hand in Batch 3 and worth repeating before launch: a screen reader pass
(headings, landmarks, Urdu read with `lang="ur"`), Windows high contrast mode, landscape
phones, WCAG text-spacing overrides, and loading on a throttled slow 4G phone (largest
image shown in under 2 s, layout shift 0.01). Automated checks find only part of what
matters; test with real guests' phones and assistive technology before launch.

## Known limitations

- Data lives in a local SQLite file. Hosting will need a hosted database, and the limit
  on wrong codes relies on the host's proxy reporting each visitor's address.
- The first request for a particular unknown wedding address streams with HTTP status 200
  (Cache Components renders it on demand); it shows the not-found page with `noindex`, and
  every later request for it returns 404. Request-time routing, which comes with custom
  domains, can return 404 from the start.
- The Urdu Nastaliq font is about 190 KB. Text appears in a fallback font while it loads.

## Milestone 1 progress

- [x] Project foundation: Next.js 16, TypeScript, Tailwind CSS 4
- [x] Content engine: schema, fictional sample wedding, template registry, `/w/[slug]`
- [x] Jharokha: hero with names and photo, countdown, story, ShaadiVerse branding
- [x] Events programme: dates, times, venues, map links, dress codes
- [x] RSVP with family invitation codes and personalised links
- [x] Photo gallery with a full-screen viewer
- [x] Second sample wedding to prove the engine
- [x] Mobile and accessibility QA, with automated browser tests
- [x] Developer and content guides, with a generated field reference
