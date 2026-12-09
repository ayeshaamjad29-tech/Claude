import sharp from "sharp";
import { goToStep, openPreview, saved, startWebsite } from "./builder-helpers";
import { axeViolations, expect, test } from "./fixtures";

/*
 * The builder's last three steps: design, photos, and sharing a preview with
 * family. Photos are made in the test, including one with a GPS location.
 */

test.use({ reducedMotion: "reduce" });

const LOCATION = {
  IFD3: {
    GPSLatitudeRef: "N",
    GPSLatitude: "31/1 31/1 0/1",
    GPSLongitudeRef: "E",
    GPSLongitude: "74/1 20/1 0/1",
  },
};

/** A plain JPEG; `sideways` stores it the way a phone held on its side does. */
async function photo(
  width: number,
  height: number,
  options: { sideways?: boolean } = {},
) {
  let image = sharp({
    create: { width, height, channels: 3, background: "#7a1427" },
  }).jpeg();
  if (options.sideways) image = image.withMetadata({ orientation: 6 });
  return image.withExif(LOCATION).toBuffer();
}

const file = async (name: string, width: number, height: number) => ({
  name,
  mimeType: "image/jpeg",
  buffer: await photo(width, height),
});

test("design: the colours chosen show in the preview", async ({ page, isMobile }) => {
  await startWebsite(page);
  await goToStep(page, "Design", "Design");
  await expect(page.getByRole("radio", { name: /Kattha maroon/ })).toBeChecked();
  await page.getByText("Firozi turquoise").click();
  await expect(page.getByRole("radio", { name: /Firozi turquoise/ })).toBeChecked();
  await saved(page);
  const preview = await openPreview(page, isMobile);
  await expect(preview.locator(".jharokha").first()).toHaveAttribute(
    "data-palette",
    "firozi",
  );
});

test.describe("photos", () => {
  // The browser logs each refused upload as a failed request.
  test.use({ expectedErrors: [/status of 422/] });

  test("main photo and gallery: add, describe, reorder, swap, remove", async ({
    page,
  }) => {
    await startWebsite(page);
    await goToStep(page, "Photos", "Photos");
    const missing = page.getByRole("region", { name: "Still to add before you publish" });
    await expect(missing).toContainText("Add your main photo");

    await page
      .locator("input[type=file]")
      .first()
      .setInputFiles(await file("hero.jpg", 1600, 2000));
    const describe = page.getByRole("textbox", { name: "Describe the photo" });
    await expect(describe).toHaveCount(1, { timeout: 20_000 });
    await expect(missing).toContainText("Describe your main photo");
    await describe.fill("Henna hands holding marigolds.");
    await expect(missing).toHaveCount(0);

    // The gallery takes several at once, and says which ones it couldn't use.
    await page
      .locator("input[type=file]")
      .last()
      .setInputFiles([
        await file("first.jpg", 1600, 1200),
        await file("second.jpg", 1200, 1600),
        await file("tiny.jpg", 200, 200),
        { name: "notes.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not a photo") },
      ]);
    const gallery = page
      .getByRole("list", { name: "Gallery photos" })
      .locator(":scope > li");
    await expect(gallery).toHaveCount(2, { timeout: 30_000 });
    await expect(page.getByText(/tiny\.jpg: This photo is too small/)).toBeVisible();
    await expect(page.getByText(/notes\.jpg: We couldn't read this photo/)).toBeVisible();
    await expect(missing.getByRole("button")).toHaveText([
      "Describe gallery photo 1",
      "Describe gallery photo 2",
    ]);

    await describe.nth(1).fill("The first photo.");
    await describe.nth(2).fill("The second photo.");
    await gallery
      .first()
      .getByRole("button", { name: /Move later/ })
      .click();
    await expect(describe.nth(1)).toHaveValue("The second photo.");
    await expect(
      gallery.first().getByRole("button", { name: /Move earlier/ }),
    ).toHaveAttribute("aria-disabled", "true");

    // Using a gallery photo as the main one puts the old main photo in its place.
    await gallery.first().getByRole("button", { name: "Use as main photo" }).click();
    await expect(describe.first()).toHaveValue("The second photo.");
    await expect(describe.nth(1)).toHaveValue("Henna hands holding marigolds.");

    await gallery.last().getByRole("button", { name: "Remove" }).click();
    await page.getByRole("button", { name: "Yes, remove it" }).click();
    await expect(gallery).toHaveCount(1);
    await saved(page);

    await page.reload();
    await expect(page.getByRole("heading", { name: "Photos", level: 1 })).toBeVisible();
    await expect(describe).toHaveCount(2);
    await expect(describe.first()).toHaveValue("The second photo.");
    await expect(describe.nth(1)).toHaveValue("Henna hands holding marigolds.");
    expect(await axeViolations(page), "photos step with photos").toEqual([]);
  });
});

test("uploads are made upright and smaller, with location and camera details removed", async ({
  page,
  request,
}) => {
  const site = await startWebsite(page);
  const response = await request.post(`${site}/upload`, {
    multipart: {
      photo: {
        name: "IMG_2041.jpg",
        mimeType: "image/jpeg",
        buffer: await photo(3600, 2400, { sideways: true }),
      },
    },
  });
  expect(response.status()).toBe(201);
  const { photo: uploaded } = await response.json();
  // Stored sideways at 3600 × 2400, so upright it is 2400 tall.
  expect([uploaded.width, uploaded.height]).toEqual([1600, 2400]);
  expect(uploaded.src).not.toContain("IMG_2041");

  const media = await request.get(uploaded.src);
  expect(media.status()).toBe(200);
  expect(media.headers()["cache-control"]).toContain("immutable");
  expect(media.headers()["x-robots-tag"]).toBe("noindex");
  const metadata = await sharp(await media.body()).metadata();
  expect(metadata.exif).toBeUndefined();
  expect(metadata.orientation).toBeUndefined();
  expect([metadata.width, metadata.height]).toEqual([1600, 2400]);

  // Uploads need a real builder link; photos need a real address.
  const stranger = await request.post("/build/AAAAAAAAAAAAAAAAAAAAAA/upload", {
    multipart: {
      photo: { name: "a.jpg", mimeType: "image/jpeg", buffer: await photo(800, 800) },
    },
  });
  expect(stranger.status()).toBe(404);
  expect(
    (await request.get(uploaded.src.replace(/\w{4}\.jpg$/, "0000.jpg"))).status(),
  ).toBe(404);
});

test.describe("sharing", () => {
  // The turned-off link's page reports its 404 status as a console error.
  test.use({ expectedErrors: [/status of 404/] });

  test("a family preview link opens, can be replaced, and can be turned off", async ({
    page,
    context,
  }) => {
    await startWebsite(page);
    await page.getByRole("textbox", { name: "First name" }).first().fill("Hira");
    await page.getByRole("textbox", { name: "First name" }).last().fill("Usman");
    await saved(page);
    await goToStep(page, "Share", "Share and publish");
    expect(await axeViolations(page), "share step").toEqual([]);

    await page.getByRole("button", { name: "Create a preview link" }).click();
    const link = page.getByRole("textbox", { name: "Preview link" });
    await expect(link).toHaveValue(/\/p\/[A-Za-z0-9_-]{22}$/);
    const first = await link.inputValue();
    const whatsapp = await page
      .getByRole("link", { name: /Send on WhatsApp/ })
      .getAttribute("href");
    expect(whatsapp).toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(decodeURIComponent(whatsapp ?? "")).toContain(
      `Hira & Usman's wedding website`,
    );
    expect(decodeURIComponent(whatsapp ?? "")).toContain(first);

    const family = await context.newPage();
    await family.goto(first);
    await expect(family.getByText("A preview for family.")).toBeVisible();
    await expect(family.locator("h1")).toHaveText("Hira & Usman");
    await expect(family.locator('[data-section="rsvp"]')).toContainText(
      "Replies open once your website is published",
    );
    expect(await axeViolations(family), "family preview").toEqual([]);

    // The link is shown again on return.
    await page.reload();
    await expect(link).toHaveValue(first);

    await page.getByRole("button", { name: "Make a new link" }).click();
    await page.getByRole("button", { name: "Yes, make a new link" }).click();
    await expect(link).not.toHaveValue(first);
    await family.reload();
    await expect(
      family.getByRole("heading", { name: "This preview link isn't open" }),
    ).toBeVisible();

    await family.goto(await link.inputValue());
    await expect(family.locator("h1")).toHaveText("Hira & Usman");
    await page.getByRole("button", { name: "Turn off this link" }).click();
    await page.getByRole("button", { name: "Yes, turn it off" }).click();
    await expect(
      page.getByRole("button", { name: "Create a preview link" }),
    ).toBeVisible();
    await family.reload();
    await expect(
      family.getByRole("heading", { name: "This preview link isn't open" }),
    ).toBeVisible();
  });
});

test("design step passes the automated accessibility checks", async ({ page }) => {
  await startWebsite(page);
  await goToStep(page, "Design", "Design");
  expect(await axeViolations(page)).toEqual([]);
});
