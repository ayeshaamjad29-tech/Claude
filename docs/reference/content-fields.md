# Content field reference

<!-- Generated from src/content/schema.ts and src/rsvp/schema.ts by `npm run docs:content`. Do not edit by hand. -->

Every field a wedding website and its guest list can hold. Field titles and descriptions come from the schemas, so this page, the builder form and the AI builder always agree. For how to write good content, see the [content guide](../content-guide.md).

The same definitions as JSON Schema: [wedding-site.schema.json](wedding-site.schema.json) and [guest-list.schema.json](guest-list.schema.json).

## Rules that span fields

The schemas check these too, and a sample that breaks one fails the build with a readable error.

- Every event `id` is used once only.
- An event's `endsAt`, when given, is after its `startsAt`.
- `countdownEventId` is the `id` of one of the events.
- `design.palette`, when given, is one the chosen template offers.
- Every invitation `code` on a guest list is used once only.
- Every id in an invitation's `eventIds` is an event on that wedding's site.
- A guest's reply answers exactly the events on their invitation, with 1 to `maxGuests` guests for each event they attend.

## Wedding website

Everything a couple tells ShaadiVerse about their wedding. Templates render a site from this alone.

### Wedding website

| Field              | Required | What to enter                                                                                                                                                                                         |
| ------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`               | Yes      | **Site id.** An internal identifier, never shown to guests. _Text._                                                                                                                                   |
| `slug`             | Yes      | **Web address.** The end of the site's address, usually the couple's names: zara-and-rayan gives /w/zara-and-rayan. _Text._                                                                           |
| `status`           | Yes      | **Status.** draft while being edited, preview when it can be shared before payment, published once live. Only published sites can appear in search engines. _One of `draft`, `preview`, `published`._ |
| `timeZone`         |          | **Time zone.** Where the wedding takes place, as an IANA time zone such as Asia/Karachi or Asia/Dubai. Every time on the site is shown in it. _Text; default `"Asia/Karachi"`._                       |
| `city`             | Yes      | **City.** The main wedding city, shown under the names. _Text._                                                                                                                                       |
| `partners`         | Yes      | **The couple.** Both partners, in the order their names should appear. _Exactly 2._ See [Each partner](#each-partner-partners).                                                                       |
| `invitation`       | Yes      | **Invitation.** The opening lines above the names. _Group of fields._ See [Invitation](#invitation-invitation).                                                                                       |
| `hero`             | Yes      | **Hero.** _Group of fields._ See [Hero](#hero-hero).                                                                                                                                                  |
| `countdownEventId` | Yes      | **Count down to.** The id of the event the countdown runs to, usually the Baraat or the Nikkah. _Text._                                                                                               |
| `story`            |          | **Story.** _Group of fields._ See [Story](#story-story).                                                                                                                                              |
| `events`           | Yes      | **Events.** Every function guests may be invited to. Any order: the site sorts them by time. _List of events, at least 1._ See [Each event](#each-event-events).                                      |
| `rsvp`             | Yes      | **RSVP settings.** _Group of fields._ See [RSVP settings](#rsvp-settings-rsvp).                                                                                                                       |
| `gallery`          |          | **Photo gallery.** _Group of fields._ See [Photo gallery](#photo-gallery-gallery).                                                                                                                    |
| `closing`          |          | **Closing.** Words at the foot of the site. _Group of fields._ See [Closing](#closing-closing).                                                                                                       |
| `design`           | Yes      | **Design.** _Group of fields._ See [Design](#design-design).                                                                                                                                          |

### Each partner (`partners[]`)

| Field       | Required | What to enter                                                                                                         |
| ----------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `firstName` | Yes      | **First name.** Shown large at the top of the site: the name family and friends use. _Text._                          |
| `fullName`  | Yes      | **Full name.** Shown with the family line, as on a printed card. _Text._                                              |
| `urduName`  |          | **Name in Urdu.** Written in Urdu script and shown under the names. Appears only when both partners have one. _Text._ |
| `parents`   |          | **Family line.** As on a card, for example: Daughter of Mrs. Nadia & Mr. Imran Siddiqui. _Text._                      |

### Invitation (`invitation`)

The opening lines above the names.

| Field        | Required | What to enter                                                                                                                                                                |
| ------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invocation` |          | **Invocation.** An opening invocation such as the Bismillah. Leave out if the family doesn't use one. _Group of fields._ See [Invocation](#invocation-invitationinvocation). |
| `message`    | Yes      | **Invitation message.** One sentence, for example: With the duas of our families, we invite you to celebrate our wedding. _Text._                                            |

### Invocation (`invitation.invocation`)

An opening invocation such as the Bismillah. Leave out if the family doesn't use one.

| Field         | Required | What to enter                                                                     |
| ------------- | -------- | --------------------------------------------------------------------------------- |
| `text`        | Yes      | **Invocation.** In Urdu or Arabic script, such as بسم اللہ الرحمن الرحیم. _Text._ |
| `translation` | Yes      | **Translation.** Read to screen-reader users after the invocation. _Text._        |

### Hero (`hero`)

| Field   | Required | What to enter                                                                                                                                                            |
| ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `photo` | Yes      | **Main photo.** Shown in the frame at the top of the site. Portrait works best, at least 1600 × 2000 pixels. _Group of fields._ See [Main photo](#main-photo-herophoto). |

### Main photo (`hero.photo`)

Shown in the frame at the top of the site. Portrait works best, at least 1600 × 2000 pixels.

| Field        | Required | What to enter                                                                                                                                                                                                           |
| ------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src`        | Yes      | **Image file.** Where the photo is stored. For now a path under /public, such as /samples/zara-and-rayan/hero.jpg. _Text._                                                                                              |
| `alt`        | Yes      | **Description for screen readers.** What the photo shows, in one sentence, for guests who can't see it. For example: Strings of wedding lights over the Siddiqui family home at night. _Text._                          |
| `width`      | Yes      | **Width in pixels.** The image's real width, so the page can reserve space and doesn't jump as the photo loads. _Whole number._                                                                                         |
| `height`     | Yes      | **Height in pixels.** The image's real height. _Whole number._                                                                                                                                                          |
| `focalPoint` |          | **Focus point.** The part of the photo to keep in view when it is cropped, as percentages from the left and top. Use it to keep faces in frame. _Group of fields._ See [Focus point](#focus-point-herophotofocalpoint). |
| `caption`    |          | **Caption.** A short line shown with the photo in the gallery viewer. _Text._                                                                                                                                           |

### Focus point (`hero.photo.focalPoint`)

The part of the photo to keep in view when it is cropped, as percentages from the left and top. Use it to keep faces in frame.

| Field | Required | What to enter                              |
| ----- | -------- | ------------------------------------------ |
| `x`   | Yes      | **From the left (%).** _Number, 0 to 100._ |
| `y`   | Yes      | **From the top (%).** _Number, 0 to 100._  |

### Story (`story`)

| Field        | Required | What to enter                                                                                                                                          |
| ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`      |          | **Section title.** Leave out to use the template's own, such as Our story. _Text._                                                                     |
| `urduTitle`  |          | **Section title in Urdu.** Leave out to use the template's own. _Text._                                                                                |
| `lede`       | Yes      | **Opening line.** Shown large: one or two sentences that set the scene. _Text._                                                                        |
| `paragraphs` |          | **Paragraphs.** The rest of the story. _List of text; default `[]`._                                                                                   |
| `milestones` |          | **Milestones.** Moments along the way, shown as a timeline. _List of milestones; default `[]`._ See [Each milestone](#each-milestone-storymilestones). |

### Each milestone (`story.milestones[]`)

| Field   | Required | What to enter                                                        |
| ------- | -------- | -------------------------------------------------------------------- |
| `when`  | Yes      | **When.** A year or date, written as it should appear: 2019. _Text._ |
| `title` | Yes      | **Title.** For example: The rishta. _Text._                          |
| `text`  | Yes      | **Text.** A sentence about the moment. _Text._                       |

### Each event (`events[]`)

| Field         | Required | What to enter                                                                                                                                                                                                                                    |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`          | Yes      | **Event id.** A short name for the event, unique on the site, used by the countdown and the guest list. For example: mehndi. _Text._                                                                                                             |
| `kind`        | Yes      | **Kind of event.** Which function this is. Templates use it to give each event its traditional colours. Use other for anything not listed. _One of `dholki`, `mayun`, `mehndi`, `nikkah`, `baraat`, `rukhsati`, `walima`, `reception`, `other`._ |
| `name`        | Yes      | **Event name.** As guests know it, for example: Mehndi, or Nikkah & Rukhsati. _Text._                                                                                                                                                            |
| `urduName`    |          | **Event name in Urdu.** _Text._                                                                                                                                                                                                                  |
| `startsAt`    | Yes      | **Starts.** Date and time with the UTC offset, so the time is never ambiguous: 2027-01-21T19:30:00+05:00 is 7:30 PM in Pakistan. _Date and time with UTC offset._                                                                                |
| `endsAt`      |          | **Ends.** Same format as the start, and after it. May be after midnight. _Date and time with UTC offset._                                                                                                                                        |
| `hostedBy`    |          | **Hosted by.** Written to follow the words Hosted by, for example: the Siddiqui family, or Mrs. Farah & Mr. Tariq Qureshi. _Text._                                                                                                               |
| `description` |          | **Description.** A sentence or two about what happens. _Text._                                                                                                                                                                                   |
| `venue`       | Yes      | **Venue.** _Group of fields._ See [Venue](#venue-eventsvenue).                                                                                                                                                                                   |
| `dressCode`   |          | **Dress code.** _Group of fields._ See [Dress code](#dress-code-eventsdresscode).                                                                                                                                                                |
| `notes`       |          | **Notes.** Short practical lines, for example: Henna artists are on hand from 8 PM. _List of text; default `[]`._                                                                                                                                |

### Venue (`events[].venue`)

| Field         | Required | What to enter                                                                                                                                                                                  |
| ------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`        | Yes      | **Venue name.** For example: Haveli Gulnar, or The Siddiqui residence. _Text._                                                                                                                 |
| `address`     | Yes      | **Street address.** Without the city, which has its own field. _Text._                                                                                                                         |
| `city`        | Yes      | **City.** _Text._                                                                                                                                                                              |
| `coordinates` |          | **Map pin.** Latitude and longitude, so Open in Google Maps points at the exact spot rather than searching for the address. _Group of fields._ See [Map pin](#map-pin-eventsvenuecoordinates). |
| `mapUrl`      |          | **Map link.** A specific map link, such as a pin the venue shared. Used instead of the map pin when both are given. _Web address._                                                             |
| `directions`  |          | **Arrival notes.** Parking, gates and landmarks: anything that helps guests arrive. _Text._                                                                                                    |

### Map pin (`events[].venue.coordinates`)

Latitude and longitude, so Open in Google Maps points at the exact spot rather than searching for the address.

| Field | Required | What to enter                         |
| ----- | -------- | ------------------------------------- |
| `lat` | Yes      | **Latitude.** _Number, -90 to 90._    |
| `lng` | Yes      | **Longitude.** _Number, -180 to 180._ |

### Dress code (`events[].dressCode`)

| Field     | Required | What to enter                                                                                                                                                                                            |
| --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `summary` | Yes      | **Dress code.** One line, for example: Haldi yellows, mehndi greens and marigold. _Text._                                                                                                                |
| `details` |          | **More detail.** For example: Please bring a dupatta for the Nikkah. _Text._                                                                                                                             |
| `palette` |          | **Colour swatches.** Up to six colours, shown as swatches beside the dress code. _List of colour swatches, up to 6; default `[]`._ See [Each colour swatch](#each-colour-swatch-eventsdresscodepalette). |

### Each colour swatch (`events[].dressCode.palette[]`)

| Field  | Required | What to enter                                                                      |
| ------ | -------- | ---------------------------------------------------------------------------------- |
| `name` | Yes      | **Colour name.** A name guests will recognise, such as Haldi or Rani pink. _Text._ |
| `hex`  | Yes      | **Colour.** A six-digit hex colour such as #E7B322. _Text._                        |

### RSVP settings (`rsvp`)

| Field                    | Required | What to enter                                                                                                                                                                                |
| ------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                |          | **Collect RSVPs.** Turn off to hide the RSVP section. _Yes or no; default `true`._                                                                                                           |
| `deadline`               | Yes      | **Reply by.** The last day to reply, as a date: 2027-01-07. _Date, as YYYY-MM-DD._                                                                                                           |
| `maxGuestsPerInvite`     |          | **Usual guest limit.** How many people an invitation covers, the household included, unless the guest list sets a different number for that household. _Whole number, 1 to 20; default `4`._ |
| `askDietaryRequirements` |          | **Ask about dietary needs.** _Yes or no; default `true`._                                                                                                                                    |
| `contact`                |          | **Contact for questions.** Offered to guests who can't find their invitation code. _Group of fields._ See [Contact for questions](#contact-for-questions-rsvpcontact).                       |
| `note`                   |          | **Note.** A line above the form, for example why replies matter. _Text._                                                                                                                     |

### Contact for questions (`rsvp.contact`)

Offered to guests who can't find their invitation code.

| Field      | Required | What to enter                                                                            |
| ---------- | -------- | ---------------------------------------------------------------------------------------- |
| `name`     | Yes      | **Name.** _Text._                                                                        |
| `relation` |          | **Relation.** For example: Zara's sister. _Text._                                        |
| `whatsapp` |          | **WhatsApp number.** International format with no spaces, such as +923001234567. _Text._ |

### Photo gallery (`gallery`)

| Field       | Required | What to enter                                                                                                             |
| ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `title`     |          | **Section title.** Leave out to use the template's own, such as Photos. _Text._                                           |
| `urduTitle` |          | **Section title in Urdu.** Leave out to use the template's own. _Text._                                                   |
| `photos`    |          | **Photos.** In the order they should appear. _List of photos; default `[]`._ See [Each photo](#each-photo-galleryphotos). |

### Each photo (`gallery.photos[]`)

| Field        | Required | What to enter                                                                                                                                                                                                               |
| ------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src`        | Yes      | **Image file.** Where the photo is stored. For now a path under /public, such as /samples/zara-and-rayan/hero.jpg. _Text._                                                                                                  |
| `alt`        | Yes      | **Description for screen readers.** What the photo shows, in one sentence, for guests who can't see it. For example: Strings of wedding lights over the Siddiqui family home at night. _Text._                              |
| `width`      | Yes      | **Width in pixels.** The image's real width, so the page can reserve space and doesn't jump as the photo loads. _Whole number._                                                                                             |
| `height`     | Yes      | **Height in pixels.** The image's real height. _Whole number._                                                                                                                                                              |
| `focalPoint` |          | **Focus point.** The part of the photo to keep in view when it is cropped, as percentages from the left and top. Use it to keep faces in frame. _Group of fields._ See [Focus point](#focus-point-galleryphotosfocalpoint). |
| `caption`    |          | **Caption.** A short line shown with the photo in the gallery viewer. _Text._                                                                                                                                               |

### Focus point (`gallery.photos[].focalPoint`)

The part of the photo to keep in view when it is cropped, as percentages from the left and top. Use it to keep faces in frame.

| Field | Required | What to enter                              |
| ----- | -------- | ------------------------------------------ |
| `x`   | Yes      | **From the left (%).** _Number, 0 to 100._ |
| `y`   | Yes      | **From the top (%).** _Number, 0 to 100._  |

### Closing (`closing`)

Words at the foot of the site.

| Field         | Required | What to enter                                                         |
| ------------- | -------- | --------------------------------------------------------------------- |
| `message`     | Yes      | **Closing message.** For example: Awaiting your arrival. _Text._      |
| `urduMessage` |          | **Closing message in Urdu.** For example: آپ کی آمد کے منتظر. _Text._ |

### Design (`design`)

| Field        | Required | What to enter                                                                          |
| ------------ | -------- | -------------------------------------------------------------------------------------- |
| `templateId` | Yes      | **Template.** The design the site uses. _One of `jharokha`._                           |
| `palette`    |          | **Colour palette.** One of the template's palettes. Leave out for its default. _Text._ |

## Guest list

The private guest list behind a wedding site: one invitation per household. Never sent to the browser as a whole.

### Guest list

| Field         | Required | What to enter                                                                                                   |
| ------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `siteSlug`    | Yes      | **Wedding website.** The web address (slug) of the site this guest list belongs to. _Text._                     |
| `invitations` | Yes      | **Invitations.** One per household. _List of invitations._ See [Each invitation](#each-invitation-invitations). |

### Each invitation (`invitations[]`)

| Field       | Required | What to enter                                                                                                                                                             |
| ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `code`      | Yes      | **Invitation code.** Six characters from ABCDEFGHJKMNPQRSTUVWXYZ23456789, which leaves out look-alikes such as 0 and O, or 1, I and L. Unique within the wedding. _Text._ |
| `household` | Yes      | **Addressed to.** How the household is greeted, for example: Malik family, or Mrs. Shahnaz Butt. _Text._                                                                  |
| `side`      | Yes      | **Side.** Whose guests they are, for the families' own planning. Never shown to guests. _One of `bride`, `groom`, `both`._                                                |
| `maxGuests` |          | **Guest limit.** How many people may come, the household included. Leave out to use the site's usual guest limit. _Whole number, 1 to 20._                                |
| `eventIds`  | Yes      | **Invited to.** The ids of the events this household is invited to. _List of text, at least 1._                                                                           |
