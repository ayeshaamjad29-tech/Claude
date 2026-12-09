# Content guide

How to write a wedding website's content so it reads warmly, works for every guest and
passes validation first time. It is written for whoever fills in a couple's details: the
team today, the builder form and couples tomorrow, and the instructions given to the AI
builder. Every field is listed in the [content field reference](reference/content-fields.md);
the two fictional samples in `src/content/samples/` show it all in practice.

## What a site is made of

From the top of the page to the bottom, in Jharokha (other templates show the same content
in their own way):

1. **Invitation:** an optional invocation such as the Bismillah, then one sentence of
   invitation.
2. **The couple:** first names large, the Urdu names below them, then each full name with
   their family line, as on a printed card.
3. **Countdown** to one chosen event, and the city and dates.
4. **Story** (optional): an opening line, a few paragraphs and a timeline of milestones.
5. **Events:** one panel per function, each in its traditional colours, with date, times,
   hosts, venue, map link and dress code.
6. **Photo gallery** (optional).
7. **RSVP:** guests enter the code from their invitation, or open their personal link.
8. **Closing line** (optional), the couple's names and "Made with ShaadiVerse".

Only the invitation message, the couple, one event, the RSVP settings, a main photo and a
design are required. A Nikkah and Walima with no story, like the Mahnoor & Hamza sample, is
a complete site.

## Writing well

- **Warm, short and plain.** Write as the family would speak to a guest. One idea per
  sentence. Guests read this on a phone, often in a hurry, in their second or third
  language.
- **Use the names guests know.** `firstName` is what everyone calls them; `fullName` is
  for the card line. Write events as families say them: "Mehndi", "Nikkah & Rukhsati".
- **Urdu is optional, never half done.** Urdu fields are shown in Nastaliq script. Have a
  family member check the spelling. The Urdu names appear only when both partners have
  one.
- **Family lines follow card convention:** "Daughter of Mrs. Nadia & Mr. Imran Siddiqui".
  `hostedBy` is written to follow the words "Hosted by": "the Siddiqui family", or "Mrs.
  Farah & Mr. Tariq Qureshi".
- **Be specific where it helps guests act:** parking and gates in the venue's arrival
  notes, "Henna artists are on hand from 8 PM" in an event's notes, "Please bring a
  dupatta for the Nikkah" in the dress code.

## Dates and times

- **Always include the UTC offset:** `2027-01-21T19:30:00+05:00` is 7:30 PM in Pakistan.
  The offset makes the time exact for guests flying in from Toronto or Dubai; the site
  always shows it in the wedding's time zone and says so ("All times are Lahore time
  (GMT+5)").
- Common offsets: Pakistan `+05:00` all year, UAE `+04:00`, India `+05:30`. The UK is
  `+00:00` in winter and `+01:00` in summer, so check the date.
- An event that ends after midnight simply ends the next day:
  `"endsAt": "2027-01-22T00:30:00+05:00"`.
- **Check the Islamic calendar.** Families rarely hold weddings during Ramadan or the
  first ten days of Muharram. Ramadan moves about 11 days earlier each year: in 2027 it is
  expected from about 8 February to 9 March.
- The RSVP `deadline` is a plain date. Two to three weeks before the first event gives the
  families time to confirm numbers with caterers.

## Venues and maps

- Put the street address in `address` and the city in `city`; don't repeat the city.
- For an exact **map pin**, right-click the spot in Google Maps and copy the two numbers
  it shows (latitude, longitude). Without a pin, the map link searches for the name and
  address, which is fine for well-known venues.
- If the venue shared its own map link, put it in `mapUrl`; it is used instead of the pin.

## Dress codes

A one-line `summary` ("Haldi yellows, mehndi greens and marigold"), up to six swatches with
names guests recognise ("Genda", "Rani pink", "Zari gold"), and any practical `details`.
Swatches are the only colours content sets; everything else comes from the template.

## Photos

| Photo   | Shape and size                                               | Notes                                                                                         |
| ------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Main    | Portrait, at least 1600 × 2000 px                            | Shown inside the arch. Set a `focalPoint` (percent from left and top) to keep faces in frame. |
| Gallery | Any shape, at least 1200 px on the long side; 4 to 12 photos | A mix of portrait and landscape makes a livelier collage. Order is as listed.                 |

- In the builder's Photos step, `src`, `width` and `height` are filled in by the upload,
  and the focus point is set by tapping the photo. In sample files, give the real `width`
  and `height`, so the page reserves space and doesn't jump while loading.
- Some families prefer not to show the couple before the wedding. Henna hands, the
  venue, a garland or the invitation card make a lovely main photo instead.
- **`alt` is not a caption.** It tells a guest who can't see the photo what is in it ("A
  henna mandala drawn on the palm of a hand"). The `caption` is the line everyone sees
  ("Trying out the mehndi design").
- Only use photos the couple has the right to publish, and that everyone pictured is happy
  to share.

## RSVP and guest lists

The RSVP settings live with the site; the guest list is kept separately and privately.

- **One invitation per household**, addressed as the card would be: "Malik family", "Mrs.
  Shahnaz Butt", "Rayan's Toronto friends".
- **Choose the events per household.** A family-only Nikkah can be left off most
  invitations. Guests only ever see the events on their own invitation.
- **Guest limits** include the household itself. Set the site's usual limit
  (`maxGuestsPerInvite`) and give a household its own `maxGuests` only when it differs.
- **Codes** are six characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, with no 0/O or
  1/I/L to misread. Make them random rather than meaningful, so they can't be guessed.
- **Share personal links** on WhatsApp, for example: "Assalam-o-alaikum! Please let us
  know which events you can join: shaadiverse.example/w/zara-and-rayan?invite=K7M2QD".
  Print the code on paper cards too.
- Add a **contact** with a WhatsApp number in international format (`+923001234567`) for
  guests who can't find their code.

## Before sharing a preview

- [ ] Names, Urdu spellings and family lines checked by both families.
- [ ] Every event's date, start and end time, venue and map link opened and checked.
- [ ] Dates avoid Ramadan and the first ten days of Muharram.
- [ ] The countdown runs to the right event.
- [ ] Every photo has a real `alt` description; faces stay in frame on a phone.
- [ ] Every household on the guest list is invited to the right events, with the right
      limit; a test reply sent with one code.
- [ ] The site read through once on a phone, start to finish.
