import { expect, test } from "@playwright/test";

const parsePrice = (s: string) => Number(s.replace(/[^0-9.]/g, ""));

test.describe("search & hotel detail", () => {
  test("filters by amenity and sorts by price", async ({ page }) => {
    await page.goto("/search?sort=price-asc");
    const prices = await page.getByTestId("best-price").allInnerTexts();
    const values = prices.map(parsePrice);
    expect(values.length).toBeGreaterThan(1);
    expect([...values].sort((a, b) => a - b)).toEqual(values);

    await page.getByLabel("Spa").check();
    await page.getByTestId("apply-filters").click();
    await expect(page).toHaveURL(/amenities=spa/);
    const count = await page.getByTestId("hotel-card").count();
    expect(count).toBeGreaterThan(0);
  });

  test("shows an empty state for impossible filters", async ({ page }) => {
    await page.goto("/search?maxPrice=1");
    await expect(page.getByText("No hotels match these filters.")).toBeVisible();
  });

  test("hotel page compares providers and charts history", async ({ page }) => {
    await page.goto("/search?city=Singapore");
    await page.getByTestId("hotel-card").first().getByRole("link").nth(1).click();
    await expect(page.getByTestId("hotel-name")).toBeVisible();
    const rows = page.getByTestId("provider-row");
    expect(await rows.count()).toBeGreaterThan(0);
    await expect(rows.first()).toContainText("Best price");
    await expect(
      page.getByTestId("price-history-chart").locator(".recharts-line").first(),
    ).toBeVisible();
  });

  test("unknown hotel returns 404", async ({ page }) => {
    const res = await page.goto("/hotels/does-not-exist");
    expect(res?.status()).toBe(404);
  });
});
