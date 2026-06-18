import { test, expect } from "@playwright/test";

test.describe("Sift browse flow", () => {
  test("homepage navigates to browse", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("start-browsing").click();
    await expect(page).toHaveURL(/\/browse/);
    await expect(page.getByTestId("browse-page")).toBeVisible();
  });

  test("example query navigates with search param", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("example-query").first().click();
    await expect(page).toHaveURL(/\/browse\?q=/);
  });

  test("browse loads listings", async ({ page }) => {
    await page.goto("/browse");
    await expect(page.getByTestId("browse-page")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("listing-card").first()).toBeVisible({ timeout: 30_000 });
  });

  test("layout toggle switches to map mode", async ({ page }) => {
    await page.goto("/browse");
    await page.getByTestId("layout-map").click();
    await expect(page.getByTestId("layout-map")).toBeVisible();
  });
});
