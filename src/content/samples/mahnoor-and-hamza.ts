import type { WeddingSiteInput } from "../schema";

/**
 * Fictional sample wedding. Every person, venue, address and phone number here
 * is invented; coordinates point at real Karachi neighbourhoods only so the map
 * links open somewhere sensible.
 *
 * It deliberately differs from Zara & Rayan to exercise the engine: two
 * events instead of four, no Bismillah, no story, no Urdu closing line, no
 * dietary question, and the Firozi palette instead of the default.
 */
export const mahnoorAndHamza = {
  id: "sample-mahnoor-and-hamza",
  slug: "mahnoor-and-hamza",
  status: "preview",
  timeZone: "Asia/Karachi",
  city: "Karachi",

  partners: [
    {
      firstName: "Mahnoor",
      fullName: "Mahnoor Sheikh",
      urduName: "ماہنور",
      parents: "Daughter of Mrs. Rubina & Mr. Asif Sheikh",
    },
    {
      firstName: "Hamza",
      fullName: "Hamza Baig",
      urduName: "حمزہ",
      parents: "Son of Mrs. Saima & Mr. Kamran Baig",
    },
  ],

  invitation: {
    message:
      "With joy, and with our families beside us, we invite you to our Nikkah and Walima.",
  },

  hero: {
    photo: {
      src: "/samples/mahnoor-and-hamza/hero.jpg",
      alt: "Pierced brass lanterns glowing against a deep teal evening sky",
      width: 1600,
      height: 2000,
      focalPoint: { x: 50, y: 45 },
    },
  },

  countdownEventId: "nikkah",

  events: [
    {
      id: "nikkah",
      kind: "nikkah",
      name: "Nikkah & Rukhsati",
      urduName: "نکاح و رخصتی",
      startsAt: "2027-03-19T17:00:00+05:00",
      endsAt: "2027-03-19T22:00:00+05:00",
      hostedBy: "the Sheikh family",
      description:
        "The Nikkah at sunset in the garden, then dinner, and the Rukhsati to close the evening.",
      venue: {
        name: "The Sheikh family lawn",
        address: "27 Khayaban-e-Ittehad, DHA Phase 6",
        city: "Karachi",
        coordinates: { lat: 24.7953, lng: 67.0606 },
        directions: "Guest parking is in the school grounds opposite the house.",
      },
      dressCode: {
        summary: "Whites, ivories and the softest pastels",
        details: "Ladies, please bring a dupatta for the Nikkah.",
        palette: [
          { name: "Ivory", hex: "#F4EEDC" },
          { name: "Mint", hex: "#CFE3D0" },
          { name: "Blush", hex: "#EBCACB" },
          { name: "Pearl grey", hex: "#D3D4D2" },
        ],
      },
      notes: ["The Nikkah begins at 5:30 PM.", "Rukhsati at around 9:30 PM."],
    },
    {
      id: "walima",
      kind: "walima",
      name: "Walima",
      urduName: "ولیمہ",
      startsAt: "2027-03-21T20:30:00+05:00",
      endsAt: "2027-03-21T23:30:00+05:00",
      hostedBy: "Mrs. Saima & Mr. Kamran Baig",
      description: "Dinner by the sea, as the Baig family welcomes Mahnoor home.",
      venue: {
        name: "The Pearl Terrace",
        address: "Beach Avenue, Clifton",
        city: "Karachi",
        coordinates: { lat: 24.7934, lng: 67.0322 },
        directions:
          "Valet at the main entrance. The terrace is on the first floor, with a lift.",
      },
      dressCode: {
        summary: "Evening formal in jewel tones",
        details: "Bring a shawl: it gets breezy by the sea after dark.",
        palette: [
          { name: "Firozi", hex: "#1F8A8A" },
          { name: "Navy", hex: "#1E2A4A" },
          { name: "Emerald", hex: "#1F6B4F" },
          { name: "Antique gold", hex: "#C9A55A" },
        ],
      },
    },
  ],

  rsvp: {
    enabled: true,
    deadline: "2027-03-01",
    maxGuestsPerInvite: 3,
    askDietaryRequirements: false,
    contact: {
      name: "Omar Baig",
      relation: "Hamza's brother",
      whatsapp: "+920000000001",
    },
    note: "Let us know which events you can make, so we can plan dinner.",
  },

  gallery: {
    photos: [
      {
        src: "/samples/mahnoor-and-hamza/gallery/sea.jpg",
        alt: "The sun setting into the Arabian Sea, its light spilling across the water",
        width: 1800,
        height: 1200,
        caption: "Seaview, where Hamza proposed",
      },
      {
        src: "/samples/mahnoor-and-hamza/gallery/tiles.jpg",
        alt: "Blue and white Multani tiles painted with turquoise flowers",
        width: 1200,
        height: 1500,
        caption: "Nani's Multani tiles, which inspired our colours",
      },
      {
        src: "/samples/mahnoor-and-hamza/gallery/motia.jpg",
        alt: "Strands of white jasmine buds laid in waves on teal velvet",
        width: 1200,
        height: 1500,
        caption: "Motia for the Nikkah",
      },
      {
        src: "/samples/mahnoor-and-hamza/gallery/fanoos.jpg",
        alt: "Pierced brass lanterns hanging at different heights, glowing warmly",
        width: 1800,
        height: 1200,
        caption: "Fanoos for the Walima terrace",
      },
    ],
  },

  closing: {
    message: "We can't wait to celebrate with you.",
  },

  design: { templateId: "jharokha", palette: "firozi" },
} satisfies WeddingSiteInput;
