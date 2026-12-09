import type { GuestListInput } from "../schema";

/** Fictional guest list for the second sample wedding. Every household here is invented. */
export const mahnoorAndHamzaGuests = {
  siteSlug: "mahnoor-and-hamza",
  invitations: [
    {
      code: "H3KP7W",
      household: "The Sheikh family of Hyderabad",
      side: "bride",
      // No maxGuests: takes the site's limit of 3.
      eventIds: ["nikkah", "walima"],
    },
    {
      code: "M8QZ2C",
      household: "Ms. Iqra Hussain",
      side: "bride",
      maxGuests: 1,
      eventIds: ["nikkah", "walima"],
    },
    {
      code: "V5DR9N",
      household: "Hamza's colleagues",
      side: "groom",
      maxGuests: 2,
      eventIds: ["walima"],
    },
  ],
} satisfies GuestListInput;
