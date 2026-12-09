import type { FrameLocator, Page } from "@playwright/test";
import { expect } from "./fixtures";

/** Steps shared by the builder's tests. Each test starts a website of its own. */

export async function startWebsite(page: Page) {
  await page.goto("/build");
  await page.getByRole("button", { name: "Start your website" }).click();
  await page.waitForURL(/\/build\/[A-Za-z0-9_-]{22}\/couple$/);
  await expect(page.getByRole("heading", { name: "The couple", level: 1 })).toBeVisible();
  return page.url().replace(/\/couple$/, "");
}

/** Waits until the latest change is stored. Typing switches the status to Saving… at once. */
export async function saved(page: Page) {
  await expect(page.getByRole("banner").getByText("Saved", { exact: true })).toBeVisible({
    timeout: 10_000,
  });
}

export async function fillCouple(page: Page, bride: string, groom: string) {
  await page.getByRole("textbox", { name: "First name" }).first().fill(bride);
  await page.getByRole("textbox", { name: "First name" }).last().fill(groom);
  await saved(page);
}

export async function goToStep(page: Page, nav: string, heading: string) {
  await page
    .getByRole("navigation", { name: "Builder steps" })
    .getByRole("link", { name: new RegExp(`^\\d?${nav}`) })
    .click();
  await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
  // The title follows the page a moment later; checks such as axe need both.
  await expect(page).toHaveTitle(new RegExp(heading));
}

/** The side preview on large screens; on phones, the one behind the Preview button. */
export async function openPreview(page: Page, isMobile: boolean): Promise<FrameLocator> {
  if (!isMobile)
    return page.frameLocator('iframe[title="Live preview of your wedding website"]');
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("dialog", { name: "Preview" })).toBeVisible();
  return page.frameLocator('iframe[title="Preview of your wedding website"]');
}
