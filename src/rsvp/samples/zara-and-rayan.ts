import type { GuestListInput } from "../schema";

/** Fictional guest list for the sample wedding. Every household here is invented. */
export const zaraAndRayanGuests = {
  siteSlug: "zara-and-rayan",
  invitations: [
    {
      code: "K7M2QD",
      household: "Malik family",
      side: "bride",
      maxGuests: 5,
      eventIds: ["mehndi", "nikkah", "baraat", "walima"],
    },
    {
      code: "R4WT8H",
      household: "Dr. & Mrs. Sohail Qureshi",
      side: "groom",
      maxGuests: 2,
      eventIds: ["nikkah", "baraat", "walima"],
    },
    {
      code: "T9NX3B",
      household: "Rayan's Toronto friends",
      side: "groom",
      maxGuests: 3,
      eventIds: ["mehndi", "baraat", "walima"],
    },
    {
      code: "B6HJ5P",
      household: "Mrs. Shahnaz Butt",
      side: "bride",
      maxGuests: 2,
      eventIds: ["baraat", "walima"],
    },
  ],
} satisfies GuestListInput;
