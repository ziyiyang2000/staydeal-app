import { expect, test } from "@playwright/test";

test.describe("landing page", () => {
  test("renders hero, search form and top deals @mobile", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Stop overpaying");
    await expect(page.getByTestId("search-form")).toBeVisible();
    await expect(page.getByTestId("hotel-card")).toHaveCount(6);
  });

  test("searching from the hero navigates to results", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Destination").fill("Tokyo");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/\/search\?city=Tokyo/);
    await expect(page.getByTestId("results-count")).toContainText("Tokyo");
  });

  test("switches language to Chinese and back", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("locale-switcher").click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("订酒店");
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await page.getByTestId("locale-switcher").click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Stop overpaying");
  });

  test("toggles dark mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});
