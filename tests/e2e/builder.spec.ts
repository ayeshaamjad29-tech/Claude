import type { FrameLocator, Page } from "@playwright/test";
import { axeViolations, expect, test } from "./fixtures";

/*
 * The self-service builder: a couple starts a website, fills in the steps,
 * and watches the preview follow along. Every test starts its own website.
 */

test.use({ reducedMotion: "reduce" });

async function startWebsite(page: Page) {
  await page.goto("/build");
  await page.getByRole("button", { name: "Start your website" }).click();
  await page.waitForURL(/\/build\/[A-Za-z0-9_-]{22}\/couple$/);
  await expect(page.getByRole("heading", { name: "The couple", level: 1 })).toBeVisible();
  return page.url().replace(/\/couple$/, "");
}

/** Waits until the latest change is stored. Typing switches the status to Saving… at once. */
async function saved(page: Page) {
  await expect(page.getByRole("banner").getByText("Saved", { exact: true })).toBeVisible({
    timeout: 10_000,
  });
}

async function fillCouple(page: Page, bride: string, groom: string) {
  await page.getByRole("textbox", { name: "First name" }).first().fill(bride);
  await page.getByRole("textbox", { name: "First name" }).last().fill(groom);
  await saved(page);
}

async function goToStep(page: Page, nav: string, heading: string) {
  await page
    .getByRole("navigation", { name: "Builder steps" })
    .getByRole("link", { name: new RegExp(`^\\d?${nav}`) })
    .click();
  await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
}

/** The side preview on large screens; on phones, the one behind the Preview button. */
async function openPreview(page: Page, isMobile: boolean): Promise<FrameLocator> {
  if (!isMobile)
    return page.frameLocator('iframe[title="Live preview of your wedding website"]');
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("dialog", { name: "Preview" })).toBeVisible();
  return page.frameLocator('iframe[title="Preview of your wedding website"]');
}

test("saves each change and keeps it after a reload", async ({ page }) => {
  await startWebsite(page);
  await fillCouple(page, "Hira", "Usman");
  await page.getByRole("combobox", { name: "City", exact: true }).fill("Islamabad");
  await saved(page);
  await expect(page.getByRole("banner")).toContainText("Hira & Usman");

  await page.reload();
  await expect(page.getByRole("textbox", { name: "First name" }).first()).toHaveValue(
    "Hira",
  );
  await expect(page.getByRole("textbox", { name: "First name" }).last()).toHaveValue(
    "Usman",
  );
  await expect(page.getByRole("combobox", { name: "City", exact: true })).toHaveValue(
    "Islamabad",
  );

  // The start page remembers websites begun on this device.
  await page.goto("/build");
  await page.getByRole("link", { name: /Hira & Usman/ }).click();
  await expect(page.getByRole("heading", { name: "The couple", level: 1 })).toBeVisible();
});

test("the preview follows the form", async ({ page, isMobile }) => {
  await startWebsite(page);
  await fillCouple(page, "Hira", "Usman");

  await goToStep(page, "Events", "Your events");
  await page.getByRole("button", { name: "Mehndi", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "Event name", exact: true }),
  ).toBeFocused();
  await page.getByLabel("Date", { exact: true }).fill("2027-02-04");
  await page.getByLabel("Starts", { exact: true }).fill("19:30");
  await page.getByRole("textbox", { name: "Venue name" }).fill("Margalla Lawns");
  await saved(page);

  const preview = await openPreview(page, isMobile);
  await expect(preview.locator("h1")).toHaveText("Hira & Usman");
  const events = preview.locator('[data-section="events"]');
  await expect(events.getByRole("heading", { name: "Mehndi" })).toBeVisible();
  await expect(events).toContainText("Thursday");
  await expect(events).toContainText("February 2027");
  await expect(events).toContainText("Margalla Lawns");
  // The RSVP is a sample until the site is published.
  await expect(preview.locator('[data-section="rsvp"]')).toContainText(
    "Replies open once your website is published",
  );
  if (isMobile) await page.getByRole("button", { name: "Back to editing" }).click();

  // A change while the preview is open shows without reopening it.
  if (!isMobile) {
    await page.getByRole("textbox", { name: "Venue name" }).fill("Islamabad Club");
    await saved(page);
    await expect(events).toContainText("Islamabad Club");
  }
});

test("lists what is missing and takes you to it", async ({ page }) => {
  await startWebsite(page);
  const missing = page.getByRole("region", { name: "Still to add before you publish" });
  await expect(missing.getByRole("button")).toHaveText([
    "Add the bride's first name",
    "Add the bride's full name",
    "Add the groom's first name",
    "Add the groom's full name",
    "Add the wedding city",
  ]);
  await missing.getByRole("button", { name: "Add the groom's full name" }).click();
  await expect(page.getByRole("textbox", { name: "Full name" }).last()).toBeFocused();

  await goToStep(page, "Events", "Your events");
  await page.getByRole("button", { name: "Add at least one event" }).click();
  await expect(page.getByRole("heading", { name: "Add your first event" })).toBeFocused();

  await page.getByRole("button", { name: "Baraat", exact: true }).click();
  await expect(missing.getByRole("button")).toHaveText([
    "Add a date for Baraat",
    "Add a start time for Baraat",
    "Add the venue for Baraat",
    "Add the venue's address for Baraat",
  ]);
  await page.getByRole("textbox", { name: "Google Maps link" }).fill("maps of the venue");
  await page.getByRole("textbox", { name: "Google Maps link" }).blur();
  await expect(
    page.getByText("Paste the whole link, starting with https://"),
  ).toBeVisible();
  await expect(missing).toContainText("Check the map link for Baraat");
});

test("events: traditional colours, and removing one", async ({ page }) => {
  await startWebsite(page);
  await goToStep(page, "Events", "Your events");
  await page.getByRole("button", { name: "Walima", exact: true }).click();
  await page.getByRole("button", { name: /Use the traditional Walima colours/ }).click();
  await expect(page.getByRole("textbox", { name: "Name of swatch 1" })).not.toHaveValue(
    "",
  );

  // Changing the kind renames an event that still has its suggested name.
  await page.getByRole("combobox", { name: "Kind of event" }).selectOption("reception");
  await expect(
    page.getByRole("textbox", { name: "Event name", exact: true }),
  ).toHaveValue("Reception");

  await page.getByRole("button", { name: "Remove this event" }).click();
  await page.getByRole("button", { name: "Yes, remove it" }).click();
  await expect(page.getByRole("list", { name: "Your events" })).toHaveCount(0);
  await saved(page);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Reception" })).toHaveCount(0);
});

test("the RSVP contact accepts a Pakistani mobile as people write it", async ({
  page,
}) => {
  await startWebsite(page);
  await goToStep(page, "RSVP", "RSVP");
  const whatsapp = page.getByRole("textbox", { name: /WhatsApp number/ });
  await whatsapp.fill("0300 1234567");
  await whatsapp.blur();
  await expect(page.getByText(/Use the country code/)).toHaveCount(0);
  await whatsapp.fill("1234");
  await whatsapp.blur();
  await expect(page.getByText(/Use the country code/)).toBeVisible();
});

test.describe(() => {
  // The browser reports the page's own 404 status as a console error.
  test.use({ expectedErrors: [/status of 404/] });

  test("a builder link that opens nothing", async ({ page }) => {
    await page.goto("/build/AAAAAAAAAAAAAAAAAAAAAA/couple");
    await expect(
      page.getByRole("heading", { name: "This builder link doesn't open a website" }),
    ).toBeVisible();
    const robots = await page
      .locator('meta[name="robots"]')
      .evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content")));
    expect(robots.length).toBeGreaterThan(0);
    for (const content of robots) expect(content).toMatch(/noindex/);
    expect(await axeViolations(page)).toEqual([]);
  });
});

test("every step passes the automated accessibility checks", async ({
  page,
  isMobile,
}) => {
  await page.goto("/build");
  expect(await axeViolations(page), "start page").toEqual([]);

  await startWebsite(page);
  await fillCouple(page, "Hira", "Usman");
  expect(await axeViolations(page), "couple").toEqual([]);

  await goToStep(page, "Events", "Your events");
  await page.getByRole("button", { name: "Mehndi", exact: true }).click();
  await page.getByRole("button", { name: /Use the traditional Mehndi colours/ }).click();
  await page.getByRole("button", { name: "Nikkah", exact: true }).click();
  expect(await axeViolations(page), "events").toEqual([]);

  await goToStep(page, "Words", "Words and story");
  expect(await axeViolations(page), "words").toEqual([]);

  await goToStep(page, "RSVP", "RSVP");
  await page.getByRole("textbox", { name: /WhatsApp number/ }).fill("12");
  await page.getByRole("textbox", { name: /WhatsApp number/ }).blur();
  expect(await axeViolations(page), "rsvp, with an error showing").toEqual([]);

  if (isMobile) {
    await openPreview(page, isMobile);
    expect(await axeViolations(page), "preview dialog").toEqual([]);
  }
});

test.describe("names in the preview", () => {
  test.skip(({ isMobile }) => !isMobile, "Widths are covered in the phone project");

  // Short, wide, long and accented names, side by side and stacked.
  const couples = [
    ["Hira", "Usman"],
    ["Mumtaz", "Wajid"],
    ["Ali", "Wajeeha"],
    ["Zoë", "Mohsin"],
    ["Maimoona", "Muhammad"],
    ["Fatima-Zahra", "Muhammad-Abdullah"],
  ] as const;

  test("never break mid-word or spill out", async ({ page }) => {
    test.setTimeout(90_000);
    const site = await startWebsite(page);
    for (const [bride, groom] of couples) {
      await page.setViewportSize({ width: 412, height: 900 });
      await page.goto(`${site}/couple`);
      await fillCouple(page, bride, groom);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${site}/preview`);
        // The preview streams in: wait for the names before measuring them.
        await expect(page.locator(".jh-name").last()).toHaveText(groom);
        await expect(page.locator(".jh-name").last()).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const names = await page.locator(".jh-name").evaluateAll((elements) =>
          elements.map((element) => ({
            lines: Math.round(
              element.getBoundingClientRect().height /
                parseFloat(getComputedStyle(element).lineHeight),
            ),
            fits: element.scrollWidth <= element.clientWidth + 1,
          })),
        );
        expect.soft(names, `${bride} & ${groom} at ${width}px`).toEqual([
          { lines: 1, fits: true },
          { lines: 1, fits: true },
        ]);
      }
    }
  });
});
