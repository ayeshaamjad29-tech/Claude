import { SEND, expect, samples, test } from "./fixtures";

const [zara, mahnoor] = samples;

test.describe("RSVP with invitation codes", () => {
  test("finds an invitation from a code typed loosely, after clear errors", async ({
    page,
  }) => {
    await page.goto(`/w/${zara.slug}`);
    const code = page.getByLabel("Invitation code");
    const find = page.getByRole("button", { name: "Find my invitation" });
    const error = page.locator("#jh-invite-code-error");

    await code.fill("abc");
    await find.click();
    await expect(error).toContainText("six letters and numbers");
    await expect(code).toHaveAttribute("aria-invalid", "true");

    await code.fill("ZZZZZZ");
    await find.click();
    await expect(error).toContainText("couldn't find an invitation");

    await code.fill("k7m 2qd");
    await find.click();
    const greeting = page.getByRole("heading", { name: `Dear ${zara.invite.household}` });
    await expect(greeting).toBeFocused();
    await expect(page.locator("#rsvp fieldset")).toHaveCount(zara.invite.events);
  });

  test("flags unanswered events and moves to the first", async ({ page }) => {
    await page.goto(`/w/${zara.slug}?invite=${zara.invite.code}`);
    await page.getByRole("button", { name: "Send RSVP" }).click();
    await expect(page.getByText(/Choose whether you'll attend/)).toHaveCount(
      zara.invite.events,
    );
    await expect(page.locator("#jh-attend-mehndi-yes")).toBeFocused();
    // Scoped to the form: Next.js has its own alert region for route changes.
    await expect(page.locator("#rsvp [role=alert]")).toContainText("to send your RSVP");
  });

  test("caps guests at the invitation's limit and confirms the reply", async ({
    page,
  }) => {
    const { replier } = zara;
    await page.goto(`/w/${zara.slug}?invite=${replier.code}`);
    await expect(
      page.getByRole("heading", { name: `Dear ${replier.household}` }),
    ).toBeVisible();

    const event = (id: string) => page.locator(`fieldset:has(#jh-attend-${id}-yes)`);
    await event("mehndi").getByText("Attending", { exact: true }).click();
    await expect(event("mehndi").locator("select option")).toHaveCount(replier.maxGuests);
    await event("mehndi").getByLabel("Guests").selectOption("3");
    await event("baraat").getByText("Not attending", { exact: true }).click();
    await event("walima").getByText("Attending", { exact: true }).click();
    await page.getByLabel(/Message for Zara and Rayan/).fill("Mubarak ho!");
    await page.getByRole("button", { name: SEND }).click();

    const confirmation = page.getByRole("status");
    await expect(
      confirmation.getByRole("heading", { name: `Shukriya, ${replier.household}` }),
    ).toBeVisible();
    await expect(confirmation.locator("dl")).toContainText("3 guests");
    await expect(confirmation.locator("dl")).toContainText("Not attending");

    await page.getByRole("button", { name: "Change RSVP" }).click();
    await expect(page.locator("#jh-attend-baraat-no")).toBeChecked();
    await expect(page.getByRole("button", { name: "Send changes" })).toBeVisible();
  });

  test("a reply is saved, and shown again when the household comes back", async ({
    page,
  }, testInfo) => {
    // Each browser replies for its own household, so runs in parallel can't collide.
    const household =
      testInfo.project.name === "phone"
        ? { code: "R4WT8H", name: "Dr. & Mrs. Sohail Qureshi", first: "nikkah" }
        : { code: "B6HJ5P", name: "Mrs. Shahnaz Butt", first: "baraat" };
    const message = `Mubarak! (${testInfo.project.name} ${Date.now()})`;

    await page.goto(`/w/${zara.slug}?invite=${household.code}`);
    await expect(
      page.getByRole("heading", { name: `Dear ${household.name}` }),
    ).toBeVisible();
    for (const option of await page.getByText("Not attending", { exact: true }).all()) {
      await option.click();
    }
    const first = page.locator(`fieldset:has(#jh-attend-${household.first}-yes)`);
    await first.getByText("Attending", { exact: true }).click();
    await first.getByLabel("Guests").selectOption("2");
    await page.getByLabel(/Message for Zara and Rayan/).fill(message);
    await page.getByRole("button", { name: SEND }).click();
    await expect(page.getByRole("heading", { name: /^Shukriya/ })).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("heading", { name: `Dear ${household.name}` }),
    ).toBeVisible();
    await expect(page.getByText(/^You replied on /)).toBeVisible();
    await expect(page.locator(`#jh-attend-${household.first}-yes`)).toBeChecked();
    await expect(first.getByLabel("Guests")).toHaveValue("2");
    await expect(page.getByLabel(/Message for Zara and Rayan/)).toHaveValue(message);

    await page.getByRole("button", { name: "Send changes" }).click();
    await expect(
      page.getByText("Your changes have been sent to Zara and Rayan."),
    ).toBeVisible();
  });

  test("guessing codes is slowed down after ten misses", async ({ page }, testInfo) => {
    // A client address of its own, so the lock can't affect other tests.
    await page.context().setExtraHTTPHeaders({
      "x-forwarded-for": `e2e-${testInfo.project.name}-${Date.now()}`,
    });
    await page.goto(`/w/${mahnoor.slug}`);
    const code = page.getByLabel("Invitation code");
    const find = page.getByRole("button", { name: "Find my invitation" });
    const error = page.locator("#jh-invite-code-error");

    for (const letter of "ABCDEFGHJK") {
      await code.fill(`ZZZZZ${letter}`);
      await find.click();
      await expect(error).toContainText(`couldn't find an invitation`);
      await expect(find).toBeEnabled();
    }
    // Even a real code waits until the lock lifts.
    await code.fill(mahnoor.invite.code);
    await find.click();
    await expect(error).toContainText("Too many codes have been tried");
    await expect(error).toContainText("15 minutes");
  });

  test.describe("on a slow connection", () => {
    // Hold back the page's JavaScript, as a slow mobile network would.
    test.beforeEach(async ({ page }) => {
      await page.route("**/_next/static/chunks/**", async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 2500));
        await route.continue();
      });
    });

    test("a code typed before the page is interactive is kept", async ({ page }) => {
      await page.goto(`/w/${zara.slug}`, { waitUntil: "commit" });
      await page.getByLabel("Invitation code").fill(zara.invite.code);
      await page.waitForLoadState("networkidle");
      await expect(page.getByLabel("Invitation code")).toHaveValue(zara.invite.code);
      await page.getByRole("button", { name: "Find my invitation" }).click();
      await expect(
        page.getByRole("heading", { name: `Dear ${zara.invite.household}` }),
      ).toBeVisible();
    });

    test("submitting before the page is interactive still opens the invitation", async ({
      page,
    }) => {
      await page.goto(`/w/${zara.slug}`, { waitUntil: "commit" });
      await page.getByLabel("Invitation code").fill(zara.invite.code.toLowerCase());
      // A plain DOM click: the browser submits the form itself, without React.
      await page
        .getByRole("button", { name: "Find my invitation" })
        .evaluate((button: HTMLButtonElement) => button.click());
      await page.waitForURL(/\?invite=/);
      await expect(
        page.getByRole("heading", { name: `Dear ${zara.invite.household}` }),
      ).toBeVisible({ timeout: 15_000 });
    });
  });

  test("a personalised link opens only the household's own events", async ({ page }) => {
    await page.goto(`/w/${zara.slug}?invite=B6HJ5P`);
    await expect(
      page.getByRole("heading", { name: "Dear Mrs. Shahnaz Butt" }),
    ).toBeVisible();
    await expect(page.locator("#rsvp fieldset legend")).toHaveText([/Baraat/, /Walima/]);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("codes only work on their own wedding's site", async ({ page }) => {
    await page.goto(`/w/${mahnoor.slug}?invite=${zara.invite.code}`);
    await expect(page.locator("#jh-invite-code-error")).toContainText(
      "couldn't find an invitation",
    );
  });

  test("invitations without a limit use the site's, and optional questions follow the site", async ({
    page,
  }) => {
    await page.goto(`/w/${mahnoor.slug}?invite=${mahnoor.invite.code}`);
    await expect(
      page.getByText(`up to ${mahnoor.invite.maxGuests} guests`),
    ).toBeVisible();
    await page.getByText("Attending", { exact: true }).first().click();
    await expect(page.locator("#rsvp select").first().locator("option")).toHaveCount(
      mahnoor.invite.maxGuests,
    );
    await expect(page.getByLabel(/Dietary/)).toHaveCount(0);
  });

  test("the floating RSVP button appears only between the hero and the RSVP", async ({
    page,
  }) => {
    await page.goto(`/w/${zara.slug}`);
    const floating = page.locator('a[href="#rsvp"]');
    await expect(floating).toHaveCSS("opacity", "0");
    await page.locator("#jh-events").scrollIntoViewIfNeeded();
    await expect(floating).toHaveCSS("opacity", "1");
    await floating.click();
    await expect(floating).toHaveCSS("opacity", "0");
  });
});
