import { expect, test } from "@playwright/test";

test.describe("auth, watchlist and dashboard", () => {
  test("protected pages redirect to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("demo login opens the dashboard", async ({ page }) => {
    await page.goto("/login?callbackUrl=/dashboard");
    await page.getByTestId("demo-login").click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId("stat-card")).toHaveCount(4);
    await expect(page.getByTestId("price-index-chart")).toBeVisible();
  });

  test("a new user can register, track a hotel and remove it", async ({ page }) => {
    const email = `e2e-${Date.now()}@staydeal.dev`;
    await page.goto("/login");
    await page.getByRole("button", { name: "Create account" }).click();
    await page.getByLabel("Name").fill("E2E Tester");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("password123");
    await page.getByTestId("register-form").getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto("/search?city=Paris");
    await page.getByTestId("hotel-card").first().getByRole("link").nth(1).click();
    const name = await page.getByTestId("hotel-name").innerText();

    await page.getByTestId("watch-button").click();
    await page.getByTestId("watch-form").getByRole("spinbutton").fill("150");
    await page.getByTestId("save-watch").click();
    await expect(page.getByTestId("watch-button")).toContainText("Tracking");

    await page.goto("/watchlist");
    await expect(page.getByTestId("watch-item")).toHaveCount(1);
    await expect(page.getByTestId("watch-item")).toContainText(name);

    await page.getByTestId("remove-watch").click();
    await expect(page.getByTestId("watch-item")).toHaveCount(0);
  });
});
