import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { SEND, expect, samples, test } from "./fixtures";

/*
 * Automated accessibility checks. They catch roughly a third of WCAG issues
 * (contrast, names, roles, structure); keyboard and screen-reader passes by
 * a person are still needed before launch.
 */

test.use({ reducedMotion: "reduce" });

/** Violations of the WCAG 2.2 A and AA rules that axe can test, one line each. */
async function axeViolations(page: Page) {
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

test("home page", async ({ page }) => {
  await page.goto("/");
  expect(await axeViolations(page)).toEqual([]);
});

test.describe(() => {
  // The browser reports the page's own 404 status as a console error.
  test.use({ expectedErrors: [/status of 404/] });

  test("unknown wedding address", async ({ page }) => {
    // The very first request for an address streams with status 200 (see the
    // README's known limitations); it is never indexed, and repeats are 404.
    const address = `/w/no-such-wedding-${test.info().project.name}`;
    await page.goto(address);
    await expect(
      page.getByRole("heading", { name: /couldn't find that wedding/ }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    expect((await page.request.get(address)).status()).toBe(404);
    expect(await axeViolations(page)).toEqual([]);
  });
});

for (const sample of samples) {
  test.describe(sample.slug, () => {
    const invitationUrl = `/w/${sample.slug}?invite=${sample.invite.code}`;

    test("whole page", async ({ page }) => {
      await page.goto(`/w/${sample.slug}`);
      expect(await axeViolations(page)).toEqual([]);
    });

    test("RSVP form with unanswered events flagged", async ({ page }) => {
      await page.goto(invitationUrl);
      await page.getByRole("button", { name: "Send RSVP" }).click();
      await expect(page.getByText(/Choose whether you'll attend/).first()).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
    });

    test("RSVP confirmation", async ({ page }) => {
      await page.goto(`/w/${sample.slug}?invite=${sample.replier.code}`);
      await expect(page.getByRole("heading", { name: /^Dear / })).toBeVisible();
      for (const option of await page.getByText("Not attending", { exact: true }).all()) {
        await option.click();
      }
      await page.getByRole("button", { name: SEND }).click();
      await expect(page.getByRole("heading", { name: /^Shukriya/ })).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
    });

    test("photo viewer", async ({ page }) => {
      await page.goto(`/w/${sample.slug}`);
      await page.locator('button[aria-haspopup="dialog"]').first().click();
      await expect(page.getByRole("dialog", { name: "Photo viewer" })).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
    });

    test("controls are at least 24 by 24 pixels", async ({ page }) => {
      // WCAG 2.5.8 Target Size (Minimum). Links within a sentence are exempt.
      await page.goto(invitationUrl);
      await expect(page.getByRole("heading", { name: /^Dear / })).toBeVisible();
      const tooSmall = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            "a[href], button, select, textarea, input:not(.sr-only), label:has(> input.sr-only)",
          ),
        ]
          .map((element) => ({ element, box: element.getBoundingClientRect() }))
          .filter(({ element, box }) => {
            if (box.width === 0 && box.height === 0) return false;
            const inSentence =
              element.closest("p") !== null &&
              getComputedStyle(element).display === "inline";
            return !inSentence && (box.width < 24 || box.height < 24);
          })
          .map(
            ({ element, box }) =>
              `${element.tagName.toLowerCase()} "${element.textContent?.trim().slice(0, 40)}" ${Math.round(box.width)}×${Math.round(box.height)}`,
          ),
      );
      expect(tooSmall).toEqual([]);
    });

    test("keyboard focus is always visible", async ({ page }) => {
      await page.goto(invitationUrl);
      await expect(page.getByRole("heading", { name: /^Dear / })).toBeVisible();
      const problems: string[] = [];
      let reached = 0;
      for (let press = 0; press < 150; press++) {
        await page.keyboard.press("Tab");
        const focus = await page.evaluate(() => {
          const active = document.activeElement as HTMLElement | null;
          // Stop at the end of the page, or when focus comes round again.
          if (!active || active === document.body || active.dataset.e2eVisited)
            return null;
          active.dataset.e2eVisited = "true";
          // Visually hidden radios show their focus on the label around them.
          const shown = active.classList.contains("sr-only")
            ? (active.closest("label") ?? active)
            : active;
          const style = getComputedStyle(shown);
          const box = shown.getBoundingClientRect();
          return {
            key:
              active.id || `${active.tagName}:${active.textContent?.trim().slice(0, 40)}`,
            ring:
              (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2) ||
              style.boxShadow !== "none",
            onScreen:
              box.width > 0 &&
              box.height > 0 &&
              box.bottom > 0 &&
              box.top < window.innerHeight &&
              !active.closest("[aria-hidden=true], [inert]"),
          };
        });
        if (!focus) break;
        reached++;
        if (!focus.ring) problems.push(`no focus ring: ${focus.key}`);
        if (!focus.onScreen) problems.push(`focused but not visible: ${focus.key}`);
      }
      expect(reached, "focusable controls reached").toBeGreaterThan(8);
      expect(problems).toEqual([]);
    });
  });
}
