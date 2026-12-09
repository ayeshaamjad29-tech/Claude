import { expect, samples, test } from "./fixtures";

const [zara] = samples;

test("photo viewer: keys, buttons, swipe, close and focus return", async ({ page }) => {
  await page.goto(`/w/${zara.slug}`);
  const photos = page.locator('button[aria-haspopup="dialog"]');
  await expect(photos).toHaveCount(zara.photos);

  const opener = photos.first();
  await opener.click();
  const viewer = page.getByRole("dialog", { name: "Photo viewer" });
  const counter = viewer.locator("p[aria-live]");
  await expect(counter).toHaveText(`1 of ${zara.photos}`);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.style.overflow))
    .toBe("hidden");

  await page.keyboard.press("ArrowRight");
  await expect(counter).toHaveText(`2 of ${zara.photos}`);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(counter).toHaveText(`${zara.photos} of ${zara.photos}`);
  await viewer.getByRole("button", { name: "Next photo" }).click();
  await expect(counter).toHaveText(`1 of ${zara.photos}`);

  // A left swipe across the photo moves to the next one.
  const box = (await viewer.locator("div.relative").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(counter).toHaveText(`2 of ${zara.photos}`);
  await expect(viewer).toContainText("Genda garlands for the Mehndi");

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.style.overflow))
    .toBe("");
  await expect(opener).toBeFocused();
});
