import { expect, test, type Page } from "@playwright/test";

/**
 * Generates the README screenshots: `npm run screenshots`.
 * Opt-in only (tagged @screenshots) so normal e2e runs stay fast.
 */
const OUT = "docs/screenshots";

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
}

test.describe("@screenshots", () => {
  test.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

  test("capture", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });

    await page.goto("/");
    await settle(page);
    await page.screenshot({ path: `${OUT}/home.png` });

    await page.goto("/search?city=Tokyo&sort=deal");
    await settle(page);
    await page.screenshot({ path: `${OUT}/search.png` });

    await page.getByTestId("hotel-card").first().getByRole("link").nth(1).click();
    await expect(page.getByTestId("price-history-chart")).toBeVisible();
    await settle(page);
    await page.screenshot({ path: `${OUT}/hotel-detail.png`, fullPage: true });

    await page.goto("/login?callbackUrl=/dashboard");
    await page.getByTestId("demo-login").click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await settle(page);
    await page.screenshot({ path: `${OUT}/dashboard.png`, fullPage: true });

    await page.goto("/watchlist");
    await settle(page);
    await page.screenshot({ path: `${OUT}/watchlist.png` });

    // Dark mode + Chinese locale.
    await page.emulateMedia({ colorScheme: "dark" });
    await page.getByTestId("locale-switcher").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await page.goto("/dashboard");
    await settle(page);
    await page.screenshot({ path: `${OUT}/dashboard-dark-zh.png` });
    await page.goto("/");
    await settle(page);
    await page.screenshot({ path: `${OUT}/home-dark-zh.png` });
  });

  test("mobile", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.goto("/search?city=Shanghai");
    await settle(page);
    await page.screenshot({ path: `${OUT}/mobile-search.png` });
    await context.close();
  });
});
