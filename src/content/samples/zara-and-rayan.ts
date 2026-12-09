import type { WeddingSiteInput } from "../schema";

/**
 * Fictional sample wedding. Every person, venue, address and phone number here
 * is invented; coordinates point at real Lahore neighbourhoods only so the map
 * links open somewhere sensible.
 */
export const zaraAndRayan = {
  id: "sample-zara-and-rayan",
  slug: "zara-and-rayan",
  status: "preview",
  timeZone: "Asia/Karachi",
  city: "Lahore",

  partners: [
    {
      firstName: "Zara",
      fullName: "Zara Siddiqui",
      urduName: "زارا",
      parents: "Daughter of Mrs. Nadia & Mr. Imran Siddiqui",
    },
    {
      firstName: "Rayan",
      fullName: "Rayan Qureshi",
      urduName: "ریان",
      parents: "Son of Mrs. Farah & Mr. Tariq Qureshi",
    },
  ],

  invitation: {
    invocation: {
      text: "بسم اللہ الرحمن الرحیم",
      translation: "In the name of Allah, the Most Gracious, the Most Merciful",
    },
    message: "With the duas of our families, we invite you to celebrate our wedding.",
  },

  hero: {
    photo: {
      src: "/samples/zara-and-rayan/hero.jpg",
      alt: "Strings of wedding lights draped over the Siddiqui family home at night",
      width: 1600,
      height: 2000,
      focalPoint: { x: 50, y: 55 },
    },
  },

  countdownEventId: "baraat",

  story: {
    lede: "We met at a cousin's dholki in Karachi, on opposite teams of a tappay contest that nobody remembers who won.",
    paragraphs: [
      "Rayan forgot the words to every song. Zara knew all of them, and spent the rest of the evening reminding him. He asked for her number so she could send him the lyrics. She sent them, and then a few more messages, and then it was 2 a.m.",
      "Residency took Rayan to Toronto and kept Zara in Lahore designing other people's homes. Ten hours apart, we kept one Sunday call that never got skipped. Our mothers noticed long before we said anything.",
    ],
    milestones: [
      {
        when: "2019",
        title: "The dholki",
        text: "Two teams, one dholak, and a stranger who couldn't keep a tune.",
      },
      {
        when: "2021",
        title: "Ten hours apart",
        text: "Lahore mornings and Toronto nights, joined by a Sunday phone call.",
      },
      {
        when: "2024",
        title: "The rishta",
        text: "Chai, gulab jamun and two families at one table. Both mothers insist it was their idea.",
      },
      {
        when: "2025",
        title: "The mangni",
        text: "A small dinner in Gulberg, and a ring Rayan had been carrying around for four months.",
      },
    ],
  },

  events: [
    {
      id: "mehndi",
      kind: "mehndi",
      name: "Mehndi",
      urduName: "مہندی",
      startsAt: "2027-01-21T19:30:00+05:00",
      endsAt: "2027-01-22T00:30:00+05:00",
      hostedBy: "the Siddiqui family",
      description:
        "Dholak, dancing and henna under the lights. Both families take the floor, and the dance-off is not optional.",
      venue: {
        name: "Haveli Gulnar",
        address: "14-B Main Boulevard, Gulberg III",
        city: "Lahore",
        coordinates: { lat: 31.5104, lng: 74.3446 },
        directions: "Parking at the rear gate on Street 9. Valet from 7 PM.",
      },
      dressCode: {
        summary: "Haldi yellows, mehndi greens and marigold",
        details:
          "Gota, kiran and phulkari are all welcome. Flat shoes for the dance floor.",
        palette: [
          { name: "Genda", hex: "#E8891C" },
          { name: "Haldi", hex: "#F2C230" },
          { name: "Mehndi", hex: "#5B6B2E" },
          { name: "Rani pink", hex: "#D6336C" },
        ],
      },
      notes: ["Henna artists are on hand from 8 PM."],
    },
    {
      id: "nikkah",
      kind: "nikkah",
      name: "Nikkah",
      urduName: "نکاح",
      startsAt: "2027-01-22T15:30:00+05:00",
      endsAt: "2027-01-22T18:00:00+05:00",
      hostedBy: "the Siddiqui family",
      description: "The Nikkah ceremony, followed by hi-tea in the garden.",
      venue: {
        name: "The Siddiqui residence",
        address: "112-C, Phase 5, DHA",
        city: "Lahore",
        coordinates: { lat: 31.4637, lng: 74.4085 },
      },
      dressCode: {
        summary: "Whites, ivories and soft pastels",
        details: "Please bring a dupatta or shawl for the ceremony.",
        palette: [
          { name: "Ivory", hex: "#F4EEDD" },
          { name: "Pistachio", hex: "#C7D6A7" },
          { name: "Powder pink", hex: "#E9C3C6" },
          { name: "Silver", hex: "#BFC3C8" },
        ],
      },
      notes: ["Close family and friends."],
    },
    {
      id: "baraat",
      kind: "baraat",
      name: "Baraat",
      urduName: "بارات",
      startsAt: "2027-01-23T20:00:00+05:00",
      endsAt: "2027-01-24T00:00:00+05:00",
      hostedBy: "the Siddiqui family",
      description:
        "The Baraat arrives to dhol at 8. Dinner follows, and the Rukhsati closes the evening.",
      venue: {
        name: "The Orchard Marquee",
        address: "Raiwind Road, near Thokar Niaz Baig",
        city: "Lahore",
        coordinates: { lat: 31.4495, lng: 74.2569 },
        directions: "Use the main gate; the marquee is signposted from the road.",
      },
      dressCode: {
        summary: "Formal: rich reds, maroons, golds and jewel tones",
        details: "Sherwani or suit for men. Heavy formals welcome.",
        palette: [
          { name: "Lal", hex: "#9E1F33" },
          { name: "Maroon", hex: "#5C1424" },
          { name: "Zari gold", hex: "#C9A456" },
          { name: "Emerald", hex: "#1F5C4A" },
        ],
      },
      notes: ["Rukhsati at around 11:30 PM."],
    },
    {
      id: "walima",
      kind: "walima",
      name: "Walima",
      urduName: "ولیمہ",
      startsAt: "2027-01-24T20:00:00+05:00",
      endsAt: "2027-01-24T23:30:00+05:00",
      hostedBy: "Mrs. Farah & Mr. Tariq Qureshi",
      description: "The Qureshi family welcomes Zara home, with dinner for everyone.",
      venue: {
        name: "Jasmine Hall, Gulmohar Hotel",
        address: "Mall Road",
        city: "Lahore",
        coordinates: { lat: 31.559, lng: 74.324 },
      },
      dressCode: {
        summary: "Evening formal in pastels, silvers and champagne",
        palette: [
          { name: "Champagne", hex: "#E8D5B0" },
          { name: "Sage", hex: "#A9B89A" },
          { name: "Dusty blue", hex: "#9DB0C8" },
          { name: "Silver", hex: "#BFC3C8" },
        ],
      },
      notes: [],
    },
  ],

  rsvp: {
    enabled: true,
    deadline: "2027-01-07",
    maxGuestsPerInvite: 4,
    askDietaryRequirements: true,
    contact: {
      name: "Hina Siddiqui",
      relation: "Zara's sister",
      whatsapp: "+920000000000",
    },
    note: "Please reply for each event you will attend, so we can plan seating and dinner.",
  },

  gallery: {
    photos: [
      {
        src: "/samples/zara-and-rayan/gallery/mehndi.jpg",
        alt: "A henna mandala of petals and dots drawn on the palm of a hand",
        width: 1200,
        height: 1500,
        caption: "Trying out the mehndi design",
      },
      {
        src: "/samples/zara-and-rayan/gallery/marigolds.jpg",
        alt: "Strings of orange and yellow marigolds with red roses, hanging against green leaves",
        width: 1200,
        height: 1800,
        caption: "Genda garlands for the Mehndi",
      },
      {
        src: "/samples/zara-and-rayan/gallery/lahore.jpg",
        alt: "A crescent moon over the domes and minarets of a Mughal mosque at dusk",
        width: 1800,
        height: 1200,
        caption: "Lahore, where it all comes together",
      },
      {
        src: "/samples/zara-and-rayan/gallery/gajra.jpg",
        alt: "Strands of white jasmine buds laid in waves on maroon velvet",
        width: 1200,
        height: 1500,
        caption: "Motia gajras for the Nikkah",
      },
      {
        src: "/samples/zara-and-rayan/gallery/diyas.jpg",
        alt: "Rows of lit clay diyas glowing on stone steps at night",
        width: 1800,
        height: 1200,
        caption: "Diyas along the haveli steps",
      },
      {
        src: "/samples/zara-and-rayan/gallery/petals.jpg",
        alt: "Red rose petals scattered across ivory silk",
        width: 1800,
        height: 1200,
        caption: "Rose petals for the Baraat",
      },
      {
        src: "/samples/zara-and-rayan/gallery/jaali.jpg",
        alt: "Star-shaped patches of sunlight falling through a carved stone screen onto a sandstone wall",
        width: 1400,
        height: 1400,
        caption: "Afternoon light through the jaali",
      },
    ],
  },

  closing: {
    message: "Awaiting your arrival",
    urduMessage: "آپ کی آمد کے منتظر",
  },

  design: {
    templateId: "jharokha",
    palette: "kattha",
  },
} satisfies WeddingSiteInput;
