import type { EventKind } from "@/content/schema";

/**
 * Suggestions the builder offers so couples rarely start from a blank field.
 * Plain data, safe to use in the browser. Everything here can be changed by
 * the couple; nothing is applied without them choosing it.
 */

export interface EventPreset {
  /** What the quick-add button and the kind picker call it. */
  label: string;
  name: string;
  urduName: string;
  /** A typical start time, HH:MM. */
  startTime: string;
  dressCode?: {
    summary: string;
    details?: string;
    palette: { name: string; hex: string }[];
  };
}

export const eventPresets: Record<EventKind, EventPreset> = {
  dholki: {
    label: "Dholki",
    name: "Dholki",
    urduName: "ڈھولکی",
    startTime: "20:00",
    dressCode: {
      summary: "Bright and comfortable: something you can sing and dance in",
      palette: [
        { name: "Rani pink", hex: "#D6336C" },
        { name: "Firozi", hex: "#1F8A8A" },
        { name: "Haldi", hex: "#F2C230" },
      ],
    },
  },
  mayun: {
    label: "Mayun",
    name: "Mayun",
    urduName: "مایوں",
    startTime: "19:00",
    dressCode: {
      summary: "Haldi yellows and soft greens",
      palette: [
        { name: "Haldi", hex: "#F2C230" },
        { name: "Genda", hex: "#E8891C" },
        { name: "Pista", hex: "#A8C66C" },
      ],
    },
  },
  mehndi: {
    label: "Mehndi",
    name: "Mehndi",
    urduName: "مہندی",
    startTime: "19:30",
    dressCode: {
      summary: "Haldi yellows, mehndi greens and marigold",
      palette: [
        { name: "Genda", hex: "#E8891C" },
        { name: "Haldi", hex: "#F2C230" },
        { name: "Mehndi", hex: "#5B6B2E" },
        { name: "Rani pink", hex: "#D6336C" },
      ],
    },
  },
  nikkah: {
    label: "Nikkah",
    name: "Nikkah",
    urduName: "نکاح",
    startTime: "15:30",
    dressCode: {
      summary: "Whites, ivories and soft pastels",
      details: "Ladies, please bring a dupatta for the Nikkah.",
      palette: [
        { name: "Ivory", hex: "#F4EEDD" },
        { name: "Pistachio", hex: "#C7D6A7" },
        { name: "Powder pink", hex: "#E9C3C6" },
        { name: "Silver", hex: "#BFC3C8" },
      ],
    },
  },
  baraat: {
    label: "Baraat",
    name: "Baraat",
    urduName: "بارات",
    startTime: "20:00",
    dressCode: {
      summary: "Formal: rich reds, maroons, golds and jewel tones",
      palette: [
        { name: "Lal", hex: "#9E1F33" },
        { name: "Maroon", hex: "#5C1424" },
        { name: "Zari gold", hex: "#C9A456" },
        { name: "Emerald", hex: "#1F5C4A" },
      ],
    },
  },
  rukhsati: {
    label: "Rukhsati",
    name: "Rukhsati",
    urduName: "رخصتی",
    startTime: "21:00",
    dressCode: {
      summary: "Formal: rich reds, golds and jewel tones",
      palette: [
        { name: "Lal", hex: "#9E1F33" },
        { name: "Zari gold", hex: "#C9A456" },
        { name: "Emerald", hex: "#1F5C4A" },
      ],
    },
  },
  walima: {
    label: "Walima",
    name: "Walima",
    urduName: "ولیمہ",
    startTime: "20:00",
    dressCode: {
      summary: "Evening formal in pastels, silvers and champagne",
      palette: [
        { name: "Champagne", hex: "#E8D5B0" },
        { name: "Sage", hex: "#A9B89A" },
        { name: "Dusty blue", hex: "#9DB0C8" },
        { name: "Silver", hex: "#BFC3C8" },
      ],
    },
  },
  reception: {
    label: "Reception",
    name: "Reception",
    urduName: "استقبالیہ",
    startTime: "19:30",
    dressCode: {
      summary: "Evening formal",
      palette: [
        { name: "Navy", hex: "#1E2A4A" },
        { name: "Emerald", hex: "#1F6B4F" },
        { name: "Antique gold", hex: "#C9A55A" },
      ],
    },
  },
  other: { label: "Another event", name: "", urduName: "", startTime: "19:00" },
};

/** The order quick-add buttons appear in: the usual order of a Pakistani wedding. */
export const quickAddKinds: EventKind[] = [
  "dholki",
  "mayun",
  "mehndi",
  "nikkah",
  "baraat",
  "rukhsati",
  "walima",
  "reception",
  "other",
];

export const invitationMessages = [
  "With the duas of our families, we invite you to celebrate our wedding.",
  "Together with our families, we request the pleasure of your company at our wedding.",
  "With Allah's blessings and our parents' duas, we invite you to share in our happiness.",
];

export const closingLines = [
  { message: "Awaiting your arrival", urdu: "آپ کی آمد کے منتظر" },
  { message: "With love, and hoping for your duas", urdu: "طالبِ دعا" },
  {
    message: "Your presence will be our joy",
    urdu: "آپ کی شرکت ہمارے لیے باعثِ مسرت ہوگی",
  },
];

export const BISMILLAH = {
  text: "بسم اللہ الرحمن الرحیم",
  translation: "In the name of Allah, the Most Gracious, the Most Merciful",
};

/** Offered as the couple types a city; any city can be typed. */
export const commonCities = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Hyderabad",
  "Sialkot",
  "Gujranwala",
  "Quetta",
  "Dubai",
  "Abu Dhabi",
  "Riyadh",
  "Jeddah",
  "Doha",
  "London",
  "Birmingham",
  "Manchester",
  "Bradford",
  "Toronto",
  "Mississauga",
  "New York",
  "Houston",
  "Chicago",
  "Dhaka",
  "Delhi",
  "Sydney",
];

/** Where weddings on ShaadiVerse usually happen, by the name families use. */
export const timeZones = [
  { id: "Asia/Karachi", label: "Pakistan" },
  { id: "Asia/Dubai", label: "United Arab Emirates" },
  { id: "Asia/Riyadh", label: "Saudi Arabia" },
  { id: "Asia/Qatar", label: "Qatar" },
  { id: "Europe/London", label: "United Kingdom" },
  { id: "America/Toronto", label: "Canada (Eastern)" },
  { id: "America/Vancouver", label: "Canada (Pacific)" },
  { id: "America/New_York", label: "United States (Eastern)" },
  { id: "America/Chicago", label: "United States (Central)" },
  { id: "America/Los_Angeles", label: "United States (Pacific)" },
  { id: "Asia/Kolkata", label: "India" },
  { id: "Asia/Dhaka", label: "Bangladesh" },
  { id: "Australia/Sydney", label: "Australia (Sydney)" },
];
