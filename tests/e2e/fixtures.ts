import { test as base, expect } from "@playwright/test";

/**
 * Every test also fails if the page throws or logs an error to the console,
 * apart from errors a test declares it expects with test.use({ expectedErrors }).
 */
export const test = base.extend<{ expectedErrors: RegExp[]; browserErrors: string[] }>({
  expectedErrors: [[], { option: true }],
  browserErrors: [
    async ({ page, expectedErrors }, use) => {
      const errors: string[] = [];
      const record = (text: string) => {
        if (!expectedErrors.some((pattern) => pattern.test(text))) errors.push(text);
      };
      page.on("pageerror", (error) => record(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") record(message.text());
      });
      await use(errors);
      expect(errors, "errors in the browser console").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** The fictional sample weddings, with one household from each guest list. */
export const samples = [
  {
    slug: "zara-and-rayan",
    invite: { code: "K7M2QD", household: "Malik family", events: 4, maxGuests: 5 },
    photos: 7,
  },
  {
    slug: "mahnoor-and-hamza",
    invite: {
      code: "H3KP7W",
      household: "The Sheikh family of Hyderabad",
      events: 2,
      maxGuests: 3,
    },
    photos: 4,
  },
] as const;
