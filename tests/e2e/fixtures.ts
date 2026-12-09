import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";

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

/**
 * The fictional sample weddings. Replies are saved, so tests that need a
 * household which has never replied use `invite`, which no test replies for;
 * tests that send a reply use `replier`, and must not assume it is fresh.
 */
export const samples = [
  {
    slug: "zara-and-rayan",
    invite: { code: "K7M2QD", household: "Malik family", events: 4, maxGuests: 5 },
    replier: { code: "T9NX3B", household: "Rayan's Toronto friends", maxGuests: 3 },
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
    replier: { code: "M8QZ2C", household: "Ms. Iqra Hussain", maxGuests: 1 },
    photos: 4,
  },
] as const;

/** The send button reads Send changes once a household has replied before. */
export const SEND = /^Send (RSVP|changes)$/;

/** Violations of the WCAG 2.2 A and AA rules that axe can test, one line each. */
export async function axeViolations(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return violations.map(
    (violation) =>
      `${violation.id}: ${violation.help} (${violation.nodes
        .slice(0, 3)
        .map((node) => node.target.join(" "))
        .join(", ")})`,
  );
}
