import { expect, samples, test } from "./fixtures";

/*
 * Mobile-first layout checks across real device widths, from a small 320px
 * Android phone to a wide desktop monitor. Run once, in the phone project.
 */

test.skip(({ isMobile }) => !isMobile, "Layout widths are covered in the phone project");
test.use({ reducedMotion: "reduce" });

// 640px is a 1280px laptop at 200% zoom; 320px is the same at 400% (WCAG 1.4.10).
const widths = [320, 360, 390, 412, 640, 768, 1024, 1280, 1440, 1920];

for (const sample of samples) {
  test(`${sample.slug}: no sideways scrolling, names on one line`, async ({ page }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/w/${sample.slug}`);
      await page.evaluate(() => document.fonts.ready);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect
        .soft(overflow, `page wider than the screen at ${width}px`)
        .toBeLessThanOrEqual(0);

      // The couple's names must never break mid-word or spill out of their column.
      const names = await page.locator(".jh-name").evaluateAll((elements) =>
        elements.map((element) => ({
          lines: Math.round(
            element.getBoundingClientRect().height /
              parseFloat(getComputedStyle(element).lineHeight),
          ),
          fits: element.scrollWidth <= element.clientWidth + 1,
        })),
      );
      expect.soft(names, `hero names at ${width}px`).toEqual([
        { lines: 1, fits: true },
        { lines: 1, fits: true },
      ]);
    }
  });

  test(`${sample.slug}: Urdu renders in the Nastaliq web font`, async ({ page }) => {
    await page.goto(`/w/${sample.slug}`);
    await page.evaluate(() => document.fonts.ready);
    const fallbacks = await page.evaluate(async () => {
      const urdu = [...document.querySelectorAll<HTMLElement>('[lang="ur"]')];
      const missing: string[] = [];
      for (const element of urdu) {
        const family = getComputedStyle(element).fontFamily.split(",")[0].trim();
        const faces = await document.fonts.load(
          `16px ${family}`,
          element.textContent ?? "",
        );
        if (faces.length === 0) missing.push(`${element.textContent} (${family})`);
      }
      return { count: urdu.length, missing };
    });
    expect(fallbacks.count).toBeGreaterThan(3);
    expect(fallbacks.missing).toEqual([]);
  });
}
